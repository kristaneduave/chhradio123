import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface Quiz {
  id: string;
  title: string;
  description: string | null;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  question_text: string;
  question_type: "mcq" | "image_diagnosis" | "free_text";
  options: string[];
  correct_answer: string;
  explanation: string | null;
  image_url: string | null;
  display_order: number;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  user_id: string;
  answers: Record<string, string>;
  score: number | null;
  total_questions: number | null;
  completed_at: string | null;
  created_at: string;
}

export function useQuizzes() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["quizzes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quizzes")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Quiz[];
    },
    enabled: !!user,
  });
}

export function useQuiz(quizId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["quiz", quizId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quizzes")
        .select("*")
        .eq("id", quizId)
        .single();

      if (error) throw error;
      return data as Quiz;
    },
    enabled: !!user && !!quizId,
  });
}

export function useQuizQuestions(quizId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["quiz-questions", quizId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("quiz_questions")
        .select("*")
        .eq("quiz_id", quizId)
        .order("display_order", { ascending: true });

      if (error) throw error;
      return data.map(q => ({
        ...q,
        options: Array.isArray(q.options) ? q.options : [],
      })) as QuizQuestion[];
    },
    enabled: !!user && !!quizId,
  });
}

export function useQuizAttempts(quizId?: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["quiz-attempts", quizId, user?.id],
    queryFn: async () => {
      let query = supabase
        .from("quiz_attempts")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });

      if (quizId) {
        query = query.eq("quiz_id", quizId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as QuizAttempt[];
    },
    enabled: !!user,
  });
}

export function useQuizWithQuestionCount() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["quizzes-with-count"],
    queryFn: async () => {
      // Get all quizzes
      const { data: quizzes, error: quizzesError } = await supabase
        .from("quizzes")
        .select("*")
        .order("created_at", { ascending: false });

      if (quizzesError) throw quizzesError;

      // Get question counts for each quiz
      const quizzesWithCount = await Promise.all(
        quizzes.map(async (quiz) => {
          const { count } = await supabase
            .from("quiz_questions")
            .select("*", { count: "exact", head: true })
            .eq("quiz_id", quiz.id);

          return {
            ...quiz,
            questionCount: count || 0,
          };
        })
      );

      return quizzesWithCount;
    },
    enabled: !!user,
  });
}

export function useCreateQuiz() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: { title: string; description?: string }) => {
      const { data: quiz, error } = await supabase
        .from("quizzes")
        .insert({
          title: data.title,
          description: data.description || null,
          is_published: false,
        })
        .select()
        .single();

      if (error) throw error;
      return quiz;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      queryClient.invalidateQueries({ queryKey: ["quizzes-with-count"] });
      toast({
        title: "Quiz created",
        description: "Your quiz has been created successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create quiz. Please try again.",
        variant: "destructive",
      });
      console.error("Create quiz error:", error);
    },
  });
}

export function useUpdateQuiz() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({
      id,
      ...data
    }: {
      id: string;
      title?: string;
      description?: string;
      is_published?: boolean;
    }) => {
      const { data: quiz, error } = await supabase
        .from("quizzes")
        .update(data)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return quiz;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["quizzes"] });
      queryClient.invalidateQueries({ queryKey: ["quizzes-with-count"] });
      queryClient.invalidateQueries({ queryKey: ["quiz", data.id] });
      toast({
        title: "Quiz updated",
        description: "Your quiz has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update quiz. Please try again.",
        variant: "destructive",
      });
      console.error("Update quiz error:", error);
    },
  });
}

export function useAddQuizQuestion() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: {
      quiz_id: string;
      question_text: string;
      question_type: "mcq" | "image_diagnosis" | "free_text";
      options: string[];
      correct_answer: string;
      explanation?: string;
      image_url?: string;
      display_order: number;
    }) => {
      const { data: question, error } = await supabase
        .from("quiz_questions")
        .insert({
          quiz_id: data.quiz_id,
          question_text: data.question_text,
          question_type: data.question_type,
          options: data.options,
          correct_answer: data.correct_answer,
          explanation: data.explanation || null,
          image_url: data.image_url || null,
          display_order: data.display_order,
        })
        .select()
        .single();

      if (error) throw error;
      return question;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["quiz-questions", data.quiz_id] });
      queryClient.invalidateQueries({ queryKey: ["quizzes-with-count"] });
      toast({
        title: "Question added",
        description: "The question has been added to the quiz.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add question. Please try again.",
        variant: "destructive",
      });
      console.error("Add question error:", error);
    },
  });
}

export function useDeleteQuizQuestion() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, quizId }: { id: string; quizId: string }) => {
      const { error } = await supabase
        .from("quiz_questions")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return { id, quizId };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["quiz-questions", data.quizId] });
      queryClient.invalidateQueries({ queryKey: ["quizzes-with-count"] });
      toast({
        title: "Question deleted",
        description: "The question has been removed from the quiz.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete question. Please try again.",
        variant: "destructive",
      });
      console.error("Delete question error:", error);
    },
  });
}

export function useSubmitQuizAttempt() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      quizId,
      answers,
      questions,
    }: {
      quizId: string;
      answers: Record<string, string>;
      questions: QuizQuestion[];
    }) => {
      // Calculate score with case-insensitive comparison for free_text
      let correctCount = 0;
      questions.forEach((q) => {
        const userAnswer = answers[q.id]?.trim().toLowerCase() || "";
        const correctAnswer = q.correct_answer.trim().toLowerCase();
        if (userAnswer === correctAnswer) {
          correctCount++;
        }
      });

      const score = Math.round((correctCount / questions.length) * 100);

      const { data: attempt, error } = await supabase
        .from("quiz_attempts")
        .insert({
          quiz_id: quizId,
          user_id: user!.id,
          answers: answers,
          score: score,
          total_questions: questions.length,
          completed_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return attempt;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["quiz-attempts"] });
      toast({
        title: "Quiz submitted",
        description: `You scored ${data.score}%`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to submit quiz. Please try again.",
        variant: "destructive",
      });
      console.error("Submit quiz error:", error);
    },
  });
}
