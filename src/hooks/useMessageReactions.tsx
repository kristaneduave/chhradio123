import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface MessageReaction {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
  created_at: string;
}

export interface ReactionCount {
  emoji: string;
  count: number;
  hasReacted: boolean;
}

export const AVAILABLE_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

export function useMessageReactions(messageIds: string[]) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["message-reactions", messageIds],
    queryFn: async (): Promise<Record<string, ReactionCount[]>> => {
      if (!messageIds.length) return {};

      const { data, error } = await supabase
        .from("message_reactions")
        .select("*")
        .in("message_id", messageIds);

      if (error) throw error;

      // Group reactions by message and count
      const reactionsByMessage: Record<string, ReactionCount[]> = {};

      messageIds.forEach((id) => {
        reactionsByMessage[id] = [];
      });

      if (data) {
        const messageReactions = data as MessageReaction[];
        
        messageReactions.forEach((reaction) => {
          if (!reactionsByMessage[reaction.message_id]) {
            reactionsByMessage[reaction.message_id] = [];
          }
        });

        // Count reactions per emoji per message
        const countMap: Record<string, Record<string, { count: number; hasReacted: boolean }>> = {};

        messageReactions.forEach((reaction) => {
          if (!countMap[reaction.message_id]) {
            countMap[reaction.message_id] = {};
          }
          if (!countMap[reaction.message_id][reaction.emoji]) {
            countMap[reaction.message_id][reaction.emoji] = { count: 0, hasReacted: false };
          }
          countMap[reaction.message_id][reaction.emoji].count++;
          if (reaction.user_id === user?.id) {
            countMap[reaction.message_id][reaction.emoji].hasReacted = true;
          }
        });

        // Convert to array format
        Object.entries(countMap).forEach(([messageId, emojis]) => {
          reactionsByMessage[messageId] = Object.entries(emojis).map(([emoji, data]) => ({
            emoji,
            count: data.count,
            hasReacted: data.hasReacted,
          }));
        });
      }

      return reactionsByMessage;
    },
    enabled: messageIds.length > 0 && !!user?.id,
  });

  // Real-time subscription for reaction changes
  useEffect(() => {
    if (!messageIds.length || !user?.id) return;

    const channel = supabase
      .channel("reactions-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "message_reactions",
        },
        (payload) => {
          const reaction = (payload.new || payload.old) as MessageReaction;
          if (messageIds.includes(reaction.message_id)) {
            queryClient.invalidateQueries({ queryKey: ["message-reactions", messageIds] });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [messageIds, user?.id, queryClient]);

  return query;
}

export function useToggleReaction() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ messageId, emoji }: { messageId: string; emoji: string }) => {
      if (!user?.id) throw new Error("Not authenticated");

      // Check if reaction already exists
      const { data: existing } = await supabase
        .from("message_reactions")
        .select("id")
        .eq("message_id", messageId)
        .eq("user_id", user.id)
        .eq("emoji", emoji)
        .single();

      if (existing) {
        // Remove reaction
        const { error } = await supabase
          .from("message_reactions")
          .delete()
          .eq("id", existing.id);
        if (error) throw error;
        return { action: "removed" as const };
      } else {
        // Add reaction
        const { error } = await supabase
          .from("message_reactions")
          .insert({
            message_id: messageId,
            user_id: user.id,
            emoji,
          });
        if (error) throw error;
        return { action: "added" as const };
      }
    },
    onSuccess: () => {
      // Invalidate all reaction queries
      queryClient.invalidateQueries({ queryKey: ["message-reactions"] });
    },
  });
}
