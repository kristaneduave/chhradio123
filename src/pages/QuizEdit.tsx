import { useState } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { QuizQuestionForm } from "@/components/quiz/QuizQuestionForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import { ArrowLeft, Trash2, Save, Eye, Send, CheckCircle } from "lucide-react";
import { useQuiz, useQuizQuestions, useUpdateQuiz, useAddQuizQuestion, useDeleteQuizQuestion } from "@/hooks/useQuizzes";
import { useAuth } from "@/hooks/useAuth";

export default function QuizEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { canCreateQuizzes, user } = useAuth();
  const { data: quiz, isLoading: quizLoading } = useQuiz(id!);
  const { data: questions, isLoading: questionsLoading } = useQuizQuestions(id!);
  const updateQuiz = useUpdateQuiz();
  const addQuestion = useAddQuizQuestion();
  const deleteQuestion = useDeleteQuizQuestion();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [titleInitialized, setTitleInitialized] = useState(false);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<string | null>(null);

  // Initialize form with quiz data
  if (quiz && !titleInitialized) {
    setTitle(quiz.title);
    setDescription(quiz.description || "");
    setTitleInitialized(true);
  }

  const isLoading = quizLoading || questionsLoading;

  // Redirect if user can't create quizzes
  if (!canCreateQuizzes) {
    return <Navigate to="/quizzes" replace />;
  }

  if (isLoading) {
    return (
      <AppLayout title="Loading...">
        <div className="max-w-3xl mx-auto space-y-6">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-64" />
          <Skeleton className="h-48" />
        </div>
      </AppLayout>
    );
  }

  if (!quiz) {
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

  const isOwner = user?.id === quiz.created_by;

  const handleSaveDetails = async () => {
    await updateQuiz.mutateAsync({
      id: id!,
      title: title.trim(),
      description: description.trim() || undefined,
    });
  };

  const handleAddQuestion = async (data: {
    question_text: string;
    question_type: "mcq" | "image_diagnosis";
    options: string[];
    correct_answer: string;
    explanation?: string;
    image_url?: string;
  }) => {
    await addQuestion.mutateAsync({
      quiz_id: id!,
      question_text: data.question_text,
      question_type: data.question_type,
      options: data.options,
      correct_answer: data.correct_answer,
      explanation: data.explanation,
      image_url: data.image_url,
      display_order: questions?.length || 0,
    });
  };

  const handleDeleteQuestion = async () => {
    if (!questionToDelete) return;

    await deleteQuestion.mutateAsync({
      id: questionToDelete,
      quizId: id!,
    });

    setQuestionToDelete(null);
  };

  const handlePublish = async () => {
    await updateQuiz.mutateAsync({
      id: id!,
      is_published: true,
    });
    setShowPublishDialog(false);
  };

  const handleUnpublish = async () => {
    await updateQuiz.mutateAsync({
      id: id!,
      is_published: false,
    });
  };

  return (
    <AppLayout title="Edit Quiz" description={quiz.title}>
      <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => navigate("/quizzes")} className="min-h-[44px] touch-manipulation -ml-2">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Quizzes
        </Button>

        {/* Quiz Details */}
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base sm:text-lg">Quiz Details</CardTitle>
              <Badge variant={quiz.is_published ? "default" : "secondary"}>
                {quiz.is_published ? "Published" : "Draft"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 p-4 pt-0 sm:p-6 sm:pt-0">
            <div className="space-y-2">
              <Label htmlFor="title">Quiz Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Chest X-Ray Fundamentals"
                className="h-12 sm:h-10"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of what this quiz covers..."
                rows={3}
              />
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleSaveDetails}
                disabled={!title.trim() || updateQuiz.isPending}
                className="w-full sm:w-auto min-h-[44px] touch-manipulation"
              >
                <Save className="h-4 w-4 mr-2" />
                {updateQuiz.isPending ? "Saving..." : "Save Details"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Questions List */}
        <Card>
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-base sm:text-lg">
              Questions ({questions?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
            {questions && questions.length > 0 ? (
              <div className="space-y-2 sm:space-y-3">
                {questions.map((q, index) => (
                  <div
                    key={q.id}
                    className="flex items-start gap-2 sm:gap-3 p-3 rounded-lg border bg-muted/30"
                  >
                    <Badge variant="outline" className="shrink-0 mt-0.5 text-xs">
                      Q{index + 1}
                    </Badge>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm line-clamp-2">{q.question_text}</p>
                      <div className="flex gap-2 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {q.question_type === "mcq" ? "MCQ" : "Image"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {q.options.length} options
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setQuestionToDelete(q.id)}
                      className="min-h-[44px] min-w-[44px] touch-manipulation"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-6 text-sm">
                No questions added yet. Add your first question below.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Add Question Form */}
        <QuizQuestionForm
          onSubmit={handleAddQuestion}
          isSubmitting={addQuestion.isPending}
        />

        {/* Action Buttons */}
        <Card>
          <CardContent className="p-4 sm:pt-6 sm:p-6">
            <div className="flex flex-col gap-3">
              <div>
                {quiz.is_published ? (
                  <Button variant="outline" onClick={handleUnpublish} className="w-full sm:w-auto min-h-[44px] touch-manipulation">
                    Unpublish
                  </Button>
                ) : null}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button
                  variant="outline"
                  onClick={() => navigate(`/quizzes/${id}`)}
                  className="w-full sm:w-auto min-h-[44px] touch-manipulation"
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                {!quiz.is_published && (
                  <Button
                    onClick={() => setShowPublishDialog(true)}
                    disabled={!questions || questions.length === 0}
                    className="w-full sm:w-auto min-h-[44px] touch-manipulation"
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Publish Quiz
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Delete Question Dialog */}
        <AlertDialog
          open={!!questionToDelete}
          onOpenChange={() => setQuestionToDelete(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Question?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. The question will be permanently removed from the quiz.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteQuestion}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Publish Confirmation Dialog */}
        <AlertDialog open={showPublishDialog} onOpenChange={setShowPublishDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Publish Quiz?</AlertDialogTitle>
              <AlertDialogDescription>
                This will make the quiz available to all users. You can still edit the quiz after publishing.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handlePublish}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Publish
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AppLayout>
  );
}
