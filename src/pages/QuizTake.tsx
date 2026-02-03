import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { QuizQuestion } from "@/components/quiz/QuizQuestion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, ArrowRight, CheckCircle2, Trophy, RotateCcw } from "lucide-react";
import { useQuiz, useQuizQuestions, useQuizAttempts, useSubmitQuizAttempt } from "@/hooks/useQuizzes";

export default function QuizTake() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: quiz, isLoading: quizLoading } = useQuiz(id!);
  const { data: questions, isLoading: questionsLoading } = useQuizQuestions(id!);
  const { data: attempts } = useQuizAttempts(id);
  const submitAttempt = useSubmitQuizAttempt();

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [currentAttempt, setCurrentAttempt] = useState<{
    score: number;
    answers: Record<string, string>;
  } | null>(null);

  const isLoading = quizLoading || questionsLoading;

  // Check if there's a previous attempt to review
  useEffect(() => {
    if (attempts && attempts.length > 0) {
      const lastAttempt = attempts[0];
      if (lastAttempt.completed_at) {
        setCurrentAttempt({
          score: lastAttempt.score || 0,
          answers: lastAttempt.answers as Record<string, string>,
        });
        setAnswers(lastAttempt.answers as Record<string, string>);
        setShowResults(true);
      }
    }
  }, [attempts]);

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = async () => {
    if (!questions) return;

    const result = await submitAttempt.mutateAsync({
      quizId: id!,
      answers,
      questions,
    });

    setCurrentAttempt({
      score: result.score || 0,
      answers,
    });
    setShowResults(true);
    setShowSubmitDialog(false);
  };

  const handleRetake = () => {
    setAnswers({});
    setShowResults(false);
    setCurrentAttempt(null);
  };

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questions?.length || 0;
  const progress = totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0;

  if (isLoading) {
    return (
      <AppLayout title="Loading Quiz...">
        <div className="space-y-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </AppLayout>
    );
  }

  if (!quiz || !questions) {
    return (
      <AppLayout title="Quiz Not Found">
        <div className="text-center py-12">
          <p className="text-muted-foreground">This quiz could not be found.</p>
          <Button onClick={() => navigate("/quizzes")} className="mt-4">
            Back to Quizzes
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={quiz.title} description={quiz.description || undefined}>
      <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
        {/* Progress Header */}
        <Card className="sticky top-0 z-10 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
          <CardContent className="p-4 sm:pt-6 sm:p-6">
            {showResults && currentAttempt ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 sm:gap-4">
                  <Trophy className="h-6 w-6 sm:h-8 sm:w-8 text-primary shrink-0" />
                  <div>
                    <p className="text-base sm:text-lg font-semibold">Quiz Completed!</p>
                    <p className="text-sm text-muted-foreground">
                      You scored {currentAttempt.score}% ({Math.round((currentAttempt.score / 100) * totalQuestions)}/{totalQuestions} correct)
                    </p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button variant="outline" onClick={handleRetake} className="min-h-[44px] touch-manipulation">
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Retake Quiz
                  </Button>
                  <Button onClick={() => navigate("/quizzes")} className="min-h-[44px] touch-manipulation">
                    Back to Quizzes
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-medium">
                    {answeredCount} of {totalQuestions} answered
                  </span>
                </div>
                <Progress value={progress} className="h-2 sm:h-2" />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Questions */}
        <div className="space-y-6">
          {questions.map((question, index) => (
            <QuizQuestion
              key={question.id}
              questionNumber={index + 1}
              questionText={question.question_text}
              questionType={question.question_type}
              options={question.options}
              imageUrl={question.image_url}
              selectedAnswer={answers[question.id]}
              correctAnswer={showResults ? question.correct_answer : undefined}
              explanation={showResults ? question.explanation : undefined}
              showResults={showResults}
              onAnswerChange={(answer) => handleAnswerChange(question.id, answer)}
            />
          ))}
        </div>

        {/* Submit Button */}
        {!showResults && (
          <Card className="sticky bottom-0 sm:relative z-10 bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 mb-safe sm:mb-0">
            <CardContent className="p-4 sm:pt-6 sm:p-6">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground text-center sm:text-left">
                  {answeredCount === totalQuestions
                    ? "All questions answered. Ready to submit!"
                    : `${totalQuestions - answeredCount} question${totalQuestions - answeredCount !== 1 ? "s" : ""} remaining`}
                </p>
                <Button
                  onClick={() => setShowSubmitDialog(true)}
                  disabled={answeredCount === 0}
                  className="min-h-[48px] sm:min-h-[44px] touch-manipulation w-full sm:w-auto"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Submit Quiz
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Submit Confirmation Dialog */}
        <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Submit Quiz?</AlertDialogTitle>
              <AlertDialogDescription>
                {answeredCount < totalQuestions ? (
                  <>
                    You have answered {answeredCount} out of {totalQuestions} questions.
                    Unanswered questions will be marked as incorrect.
                  </>
                ) : (
                  <>
                    You have answered all {totalQuestions} questions.
                    Are you ready to submit?
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Review Answers</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleSubmit}
                disabled={submitAttempt.isPending}
              >
                {submitAttempt.isPending ? "Submitting..." : "Submit Quiz"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AppLayout>
  );
}
