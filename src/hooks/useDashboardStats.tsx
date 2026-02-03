import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export interface DashboardStats {
  casesSubmitted: number;
  quizzesCompleted: number;
  unreadMessages: number;
}

export interface RecentActivityItem {
  id: string;
  type: "case" | "quiz" | "message";
  title: string;
  status: string;
  time: string;
  createdAt: string;
}

export function useDashboardStats() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["dashboard-stats", user?.id],
    queryFn: async (): Promise<DashboardStats> => {
      if (!user?.id) {
        return { casesSubmitted: 0, quizzesCompleted: 0, unreadMessages: 0 };
      }

      const [
        { count: caseCount, error: caseError },
        { count: quizCount, error: quizError },
        { count: messageCount, error: messageError },
      ] = await Promise.all([
        supabase
          .from("cases")
          .select("*", { count: "exact", head: true })
          .eq("submitted_by", user.id),
        supabase
          .from("quiz_attempts")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)
          .not("completed_at", "is", null),
        supabase
          .from("messages")
          .select("*", { count: "exact", head: true })
          .eq("receiver_id", user.id)
          .is("read_at", null),
      ]);

      if (caseError) throw caseError;
      if (quizError) throw quizError;
      if (messageError) throw messageError;

      return {
        casesSubmitted: caseCount ?? 0,
        quizzesCompleted: quizCount ?? 0,
        unreadMessages: messageCount ?? 0,
      };
    },
    enabled: !!user?.id,
  });
}

export function useRecentActivity(limit = 6) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["recent-activity", user?.id, limit],
    queryFn: async (): Promise<RecentActivityItem[]> => {
      if (!user?.id) return [];

      const [
        { data: cases, error: casesError },
        { data: quizAttempts, error: quizError },
        { data: messages, error: messageError },
      ] = await Promise.all([
        supabase
          .from("cases")
          .select("id,title,status,created_at,updated_at")
          .eq("submitted_by", user.id)
          .order("created_at", { ascending: false })
          .limit(limit),
        supabase
          .from("quiz_attempts")
          .select("id,created_at,completed_at,score,total_questions")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(limit),
        supabase
          .from("messages")
          .select("id,content,created_at,sender_id,receiver_id")
          .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .order("created_at", { ascending: false })
          .limit(limit),
      ]);

      if (casesError) throw casesError;
      if (quizError) throw quizError;
      if (messageError) throw messageError;

      const caseItems: RecentActivityItem[] = (cases ?? []).map((caseItem) => {
        const createdAt = caseItem.updated_at ?? caseItem.created_at;
        return {
          id: caseItem.id,
          type: "case",
          title: caseItem.title,
          status: caseItem.status,
          createdAt,
          time: formatDistanceToNow(new Date(createdAt), { addSuffix: true }),
        };
      });

      const quizItems: RecentActivityItem[] = (quizAttempts ?? []).map((attempt) => {
        const createdAt = attempt.completed_at ?? attempt.created_at;
        const scoreLabel =
          attempt.score !== null && attempt.total_questions
            ? ` (${attempt.score}/${attempt.total_questions})`
            : "";
        return {
          id: attempt.id,
          type: "quiz",
          title: `Quiz attempt${scoreLabel}`,
          status: "completed",
          createdAt,
          time: formatDistanceToNow(new Date(createdAt), { addSuffix: true }),
        };
      });

      const messageItems: RecentActivityItem[] = (messages ?? []).map((message) => {
        const snippet =
          message.content.length > 60
            ? `${message.content.slice(0, 57)}...`
            : message.content;
        return {
          id: message.id,
          type: "message",
          title: `Message: ${snippet}`,
          status: "message",
          createdAt: message.created_at,
          time: formatDistanceToNow(new Date(message.created_at), { addSuffix: true }),
        };
      });

      return [...caseItems, ...quizItems, ...messageItems]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, limit);
    },
    enabled: !!user?.id,
  });
}
