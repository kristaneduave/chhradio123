import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface ResidentProfile {
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
}

export interface QuizAttemptStats {
  user_id: string;
  quiz_id: string;
  quiz_title: string;
  score: number | null;
  total_questions: number | null;
  completed_at: string | null;
  created_at: string;
}

export interface ResidentStats {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  total_attempts: number;
  completed_quizzes: number;
  average_score: number;
  last_activity: string | null;
}

export interface QuizStats {
  quiz_id: string;
  quiz_title: string;
  total_attempts: number;
  completion_rate: number;
  average_score: number;
}

export interface OverallStats {
  total_residents: number;
  active_residents: number;
  total_quiz_attempts: number;
  average_completion_rate: number;
  average_score: number;
}

// Check if current user can view progress (Faculty/TO only)
export function useCanViewProgress() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["can-view-progress", user?.id],
    queryFn: async () => {
      if (!user?.id) return false;

      const { data, error } = await supabase.rpc("can_access_all_cases", {
        _user_id: user.id,
      });

      if (error) return false;
      return data as boolean;
    },
    enabled: !!user?.id,
  });
}

// Fetch all residents
export function useResidents() {
  return useQuery({
    queryKey: ["residents"],
    queryFn: async () => {
      // Get all users with resident role
      const { data: roles, error: rolesError } = await supabase
        .from("user_roles")
        .select("user_id")
        .eq("role", "resident");

      if (rolesError) throw rolesError;

      if (!roles || roles.length === 0) return [];

      const userIds = roles.map((r) => r.user_id);

      // Get profiles for these users
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("user_id, display_name, avatar_url")
        .in("user_id", userIds);

      if (profilesError) throw profilesError;

      return (profiles || []) as ResidentProfile[];
    },
  });
}

// Fetch all quiz attempts with quiz info
export function useAllQuizAttempts() {
  return useQuery({
    queryKey: ["all-quiz-attempts"],
    queryFn: async () => {
      const { data: attempts, error: attemptsError } = await supabase
        .from("quiz_attempts")
        .select("*")
        .order("created_at", { ascending: false });

      if (attemptsError) throw attemptsError;

      // Fetch quiz titles
      const quizIds = [...new Set((attempts || []).map((a) => a.quiz_id))];
      
      if (quizIds.length === 0) return [];

      const { data: quizzes, error: quizzesError } = await supabase
        .from("quizzes")
        .select("id, title")
        .in("id", quizIds);

      if (quizzesError) throw quizzesError;

      const quizMap = new Map(quizzes?.map((q) => [q.id, q.title]) || []);

      return (attempts || []).map((attempt) => ({
        user_id: attempt.user_id,
        quiz_id: attempt.quiz_id,
        quiz_title: quizMap.get(attempt.quiz_id) || "Unknown Quiz",
        score: attempt.score,
        total_questions: attempt.total_questions,
        completed_at: attempt.completed_at,
        created_at: attempt.created_at,
      })) as QuizAttemptStats[];
    },
  });
}

// Compute resident stats from attempts
export function useResidentStats() {
  const { data: residents } = useResidents();
  const { data: attempts } = useAllQuizAttempts();

  return useQuery({
    queryKey: ["resident-stats", residents?.length, attempts?.length],
    queryFn: async () => {
      if (!residents || !attempts) return [];

      const residentStats: ResidentStats[] = residents.map((resident) => {
        const userAttempts = attempts.filter((a) => a.user_id === resident.user_id);
        const completedAttempts = userAttempts.filter((a) => a.completed_at !== null);
        
        const scores = completedAttempts
          .filter((a) => a.score !== null && a.total_questions !== null && a.total_questions > 0)
          .map((a) => (a.score! / a.total_questions!) * 100);

        const avgScore = scores.length > 0
          ? scores.reduce((sum, s) => sum + s, 0) / scores.length
          : 0;

        const lastActivity = userAttempts.length > 0
          ? userAttempts.sort((a, b) => 
              new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
            )[0].created_at
          : null;

        return {
          user_id: resident.user_id,
          display_name: resident.display_name || "Unknown",
          avatar_url: resident.avatar_url,
          total_attempts: userAttempts.length,
          completed_quizzes: completedAttempts.length,
          average_score: Math.round(avgScore),
          last_activity: lastActivity,
        };
      });

      return residentStats.sort((a, b) => b.total_attempts - a.total_attempts);
    },
    enabled: !!residents && !!attempts,
  });
}

// Compute quiz stats
export function useQuizStats() {
  const { data: attempts } = useAllQuizAttempts();

  return useQuery({
    queryKey: ["quiz-stats", attempts?.length],
    queryFn: async () => {
      if (!attempts) return [];

      // Group by quiz
      const quizGroups = new Map<string, QuizAttemptStats[]>();
      attempts.forEach((attempt) => {
        const existing = quizGroups.get(attempt.quiz_id) || [];
        quizGroups.set(attempt.quiz_id, [...existing, attempt]);
      });

      const stats: QuizStats[] = [];
      quizGroups.forEach((quizAttempts, quizId) => {
        const completedAttempts = quizAttempts.filter((a) => a.completed_at !== null);
        const scores = completedAttempts
          .filter((a) => a.score !== null && a.total_questions !== null && a.total_questions > 0)
          .map((a) => (a.score! / a.total_questions!) * 100);

        stats.push({
          quiz_id: quizId,
          quiz_title: quizAttempts[0].quiz_title,
          total_attempts: quizAttempts.length,
          completion_rate: quizAttempts.length > 0
            ? Math.round((completedAttempts.length / quizAttempts.length) * 100)
            : 0,
          average_score: scores.length > 0
            ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
            : 0,
        });
      });

      return stats.sort((a, b) => b.total_attempts - a.total_attempts);
    },
    enabled: !!attempts,
  });
}

// Compute overall stats
export function useOverallStats() {
  const { data: residents } = useResidents();
  const { data: attempts } = useAllQuizAttempts();

  return useQuery({
    queryKey: ["overall-stats", residents?.length, attempts?.length],
    queryFn: async (): Promise<OverallStats> => {
      if (!residents || !attempts) {
        return {
          total_residents: 0,
          active_residents: 0,
          total_quiz_attempts: 0,
          average_completion_rate: 0,
          average_score: 0,
        };
      }

      const activeResidentIds = new Set(attempts.map((a) => a.user_id));
      const completedAttempts = attempts.filter((a) => a.completed_at !== null);
      
      const scores = completedAttempts
        .filter((a) => a.score !== null && a.total_questions !== null && a.total_questions > 0)
        .map((a) => (a.score! / a.total_questions!) * 100);

      return {
        total_residents: residents.length,
        active_residents: activeResidentIds.size,
        total_quiz_attempts: attempts.length,
        average_completion_rate: attempts.length > 0
          ? Math.round((completedAttempts.length / attempts.length) * 100)
          : 0,
        average_score: scores.length > 0
          ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
          : 0,
      };
    },
    enabled: !!residents && !!attempts,
  });
}
