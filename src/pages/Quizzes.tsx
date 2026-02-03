import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { QuizCard } from "@/components/quiz/QuizCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search, BookOpen, GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useQuizWithQuestionCount, useQuizAttempts } from "@/hooks/useQuizzes";

export default function Quizzes() {
  const { canCreateQuizzes, user } = useAuth();
  const { data: quizzes, isLoading } = useQuizWithQuestionCount();
  const { data: attempts } = useQuizAttempts();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredQuizzes = quizzes?.filter((quiz) =>
    quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    quiz.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const publishedQuizzes = filteredQuizzes?.filter((q) => q.is_published);
  const myQuizzes = filteredQuizzes?.filter((q) => q.created_by === user?.id);
  const attemptedQuizIds = new Set(attempts?.map((a) => a.quiz_id));

  const getLastAttempt = (quizId: string) => {
    return attempts?.find((a) => a.quiz_id === quizId);
  };

  return (
    <AppLayout title="Quiz Center" description="Test your radiology knowledge">
      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4 sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search quizzes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-11 sm:h-10"
            />
          </div>
          {canCreateQuizzes && (
            <Button asChild className="w-full sm:w-auto min-h-[44px] touch-manipulation">
              <Link to="/quizzes/create">
                <Plus className="h-4 w-4 mr-2" />
                Create Quiz
              </Link>
            </Button>
          )}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="available" className="space-y-4">
          <TabsList className="w-full sm:w-auto grid grid-cols-2 sm:flex">
            <TabsTrigger value="available" className="gap-1.5 sm:gap-2 text-xs sm:text-sm min-h-[40px]">
              <BookOpen className="h-4 w-4" />
              <span className="hidden xs:inline">Available</span>
              <span className="xs:hidden">Quizzes</span>
            </TabsTrigger>
            {canCreateQuizzes && (
              <TabsTrigger value="my-quizzes" className="gap-1.5 sm:gap-2 text-xs sm:text-sm min-h-[40px]">
                <GraduationCap className="h-4 w-4" />
                <span className="hidden xs:inline">My Quizzes</span>
                <span className="xs:hidden">My</span>
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="available" className="space-y-4">
            {isLoading ? (
              <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-48 sm:h-40" />
                ))}
              </div>
            ) : publishedQuizzes && publishedQuizzes.length > 0 ? (
              <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {publishedQuizzes.map((quiz) => {
                  const lastAttempt = getLastAttempt(quiz.id);
                  return (
                    <QuizCard
                      key={quiz.id}
                      id={quiz.id}
                      title={quiz.title}
                      description={quiz.description}
                      questionCount={quiz.questionCount}
                      isPublished={quiz.is_published}
                      createdBy={quiz.created_by}
                      hasAttempted={attemptedQuizIds.has(quiz.id)}
                      lastScore={lastAttempt?.score}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 sm:py-12 text-muted-foreground">
                <BookOpen className="h-10 sm:h-12 w-10 sm:w-12 mx-auto mb-3 sm:mb-4 opacity-50" />
                <p className="text-sm sm:text-base">No quizzes available yet.</p>
                {canCreateQuizzes && (
                  <Button asChild className="mt-4 min-h-[44px] touch-manipulation">
                    <Link to="/quizzes/create">Create the first quiz</Link>
                  </Button>
                )}
              </div>
            )}
          </TabsContent>

          {canCreateQuizzes && (
            <TabsContent value="my-quizzes" className="space-y-4">
              {isLoading ? (
                <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-48 sm:h-40" />
                  ))}
                </div>
              ) : myQuizzes && myQuizzes.length > 0 ? (
                <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                  {myQuizzes.map((quiz) => (
                    <QuizCard
                      key={quiz.id}
                      id={quiz.id}
                      title={quiz.title}
                      description={quiz.description}
                      questionCount={quiz.questionCount}
                      isPublished={quiz.is_published}
                      createdBy={quiz.created_by}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 sm:py-12 text-muted-foreground">
                  <GraduationCap className="h-10 sm:h-12 w-10 sm:w-12 mx-auto mb-3 sm:mb-4 opacity-50" />
                  <p className="text-sm sm:text-base">You haven't created any quizzes yet.</p>
                  <Button asChild className="mt-4 min-h-[44px] touch-manipulation">
                    <Link to="/quizzes/create">Create your first quiz</Link>
                  </Button>
                </div>
              )}
            </TabsContent>
          )}
        </Tabs>
      </div>
    </AppLayout>
  );
}
