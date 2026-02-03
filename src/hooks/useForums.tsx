import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export interface ThreadAuthor {
  display_name: string | null;
  avatar_url: string | null;
}

export interface Thread {
  id: string;
  title: string;
  description: string | null;
  created_by: string | null;
  case_id: string | null;
  is_pinned: boolean;
  is_locked: boolean;
  created_at: string;
  updated_at: string;
  author: ThreadAuthor | null;
  posts: { count: number }[];
}

export interface Post {
  id: string;
  thread_id: string;
  user_id: string | null;
  content: string;
  created_at: string;
  updated_at: string;
  author: ThreadAuthor | null;
}

export interface Case {
  id: string;
  title: string;
}

// Fetch all threads with post count and author info
export function useThreads(searchQuery?: string) {
  return useQuery({
    queryKey: ["threads", searchQuery],
    queryFn: async () => {
      let query = supabase
        .from("discussion_threads")
        .select(`
          *,
          posts:discussion_posts(count)
        `)
        .order("is_pinned", { ascending: false })
        .order("updated_at", { ascending: false });

      if (searchQuery) {
        query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%`);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Fetch author profiles separately
      const threadsWithAuthors = await Promise.all(
        (data || []).map(async (thread) => {
          let author: ThreadAuthor | null = null;
          if (thread.created_by) {
            const { data: profileData } = await supabase
              .from("profiles")
              .select("display_name, avatar_url")
              .eq("user_id", thread.created_by)
              .single();
            author = profileData;
          }
          return { ...thread, author } as Thread;
        })
      );

      return threadsWithAuthors;
    },
  });
}

// Fetch single thread with author profile
export function useThread(threadId: string | undefined) {
  return useQuery({
    queryKey: ["thread", threadId],
    queryFn: async () => {
      if (!threadId) return null;

      const { data, error } = await supabase
        .from("discussion_threads")
        .select("*")
        .eq("id", threadId)
        .single();

      if (error) throw error;

      // Fetch author profile separately
      let author: ThreadAuthor | null = null;
      if (data.created_by) {
        const { data: profileData } = await supabase
          .from("profiles")
          .select("display_name, avatar_url")
          .eq("user_id", data.created_by)
          .single();
        author = profileData;
      }

      return { ...data, author } as Omit<Thread, "posts">;
    },
    enabled: !!threadId,
  });
}

// Fetch all posts for a thread with author profiles
export function useThreadPosts(threadId: string | undefined) {
  const queryClient = useQueryClient();

  // Real-time subscription for new posts
  useEffect(() => {
    if (!threadId) return;

    const channel = supabase
      .channel(`forum-thread-${threadId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "discussion_posts",
          filter: `thread_id=eq.${threadId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["thread-posts", threadId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [threadId, queryClient]);

  return useQuery({
    queryKey: ["thread-posts", threadId],
    queryFn: async () => {
      if (!threadId) return [];

      const { data, error } = await supabase
        .from("discussion_posts")
        .select("*")
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Fetch author profiles separately
      const postsWithAuthors = await Promise.all(
        (data || []).map(async (post) => {
          let author: ThreadAuthor | null = null;
          if (post.user_id) {
            const { data: profileData } = await supabase
              .from("profiles")
              .select("display_name, avatar_url")
              .eq("user_id", post.user_id)
              .single();
            author = profileData;
          }
          return { ...post, author } as Post;
        })
      );

      return postsWithAuthors;
    },
    enabled: !!threadId,
  });
}

// Fetch approved cases for case linking
export function useCases() {
  return useQuery({
    queryKey: ["cases-for-forum"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("cases")
        .select("id, title")
        .eq("status", "approved")
        .order("title");

      if (error) throw error;
      return data as Case[];
    },
  });
}

// Check if current user can moderate
export function useCanModerate() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["can-moderate", user?.id],
    queryFn: async () => {
      if (!user?.id) return false;

      const { data, error } = await supabase.rpc("can_moderate", {
        _user_id: user.id,
      });

      if (error) return false;
      return data as boolean;
    },
    enabled: !!user?.id,
  });
}

// Create new thread
export function useCreateThread() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      title,
      description,
      case_id,
    }: {
      title: string;
      description?: string;
      case_id?: string;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("discussion_threads")
        .insert({
          title,
          description,
          case_id: case_id || null,
          created_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      toast({ title: "Thread created successfully" });
    },
    onError: (error) => {
      toast({
        title: "Failed to create thread",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Update thread (for editing or pin/lock by moderators)
export function useUpdateThread() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      id,
      ...updates
    }: {
      id: string;
      title?: string;
      description?: string;
      is_pinned?: boolean;
      is_locked?: boolean;
    }) => {
      const { data, error } = await supabase
        .from("discussion_threads")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      queryClient.invalidateQueries({ queryKey: ["thread", data.id] });
      toast({ title: "Thread updated" });
    },
    onError: (error) => {
      toast({
        title: "Failed to update thread",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Delete thread (moderators only)
export function useDeleteThread() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (threadId: string) => {
      const { error } = await supabase
        .from("discussion_threads")
        .delete()
        .eq("id", threadId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      toast({ title: "Thread deleted" });
    },
    onError: (error) => {
      toast({
        title: "Failed to delete thread",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Create post (reply to thread)
export function useCreatePost() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      thread_id,
      content,
    }: {
      thread_id: string;
      content: string;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("discussion_posts")
        .insert({
          thread_id,
          content,
          user_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      // Update thread's updated_at
      await supabase
        .from("discussion_threads")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", thread_id);

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["thread-posts", data.thread_id] });
      queryClient.invalidateQueries({ queryKey: ["threads"] });
    },
    onError: (error) => {
      toast({
        title: "Failed to post reply",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Update post
export function useUpdatePost() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      id,
      content,
      thread_id,
    }: {
      id: string;
      content: string;
      thread_id: string;
    }) => {
      const { data, error } = await supabase
        .from("discussion_posts")
        .update({ content })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return { ...data, thread_id };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["thread-posts", data.thread_id] });
      toast({ title: "Reply updated" });
    },
    onError: (error) => {
      toast({
        title: "Failed to update reply",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// Delete post
export function useDeletePost() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      id,
      thread_id,
    }: {
      id: string;
      thread_id: string;
    }) => {
      const { error } = await supabase
        .from("discussion_posts")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return { thread_id };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["thread-posts", data.thread_id] });
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      toast({ title: "Reply deleted" });
    },
    onError: (error) => {
      toast({
        title: "Failed to delete reply",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
