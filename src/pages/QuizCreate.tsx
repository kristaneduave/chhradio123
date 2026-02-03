import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { QuizQuestionForm } from "@/components/quiz/QuizQuestionForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
import { ArrowLeft, Plus, Trash2, GripVertical, Save, Eye, Send } from "lucide-react";
import { useCreateQuiz, useAddQuizQuestion, useQuiz, useQuizQuestions, useUpdateQuiz, useDeleteQuizQuestion } from "@/hooks/useQuizzes";
import { useAuth } from "@/hooks/useAuth";
import { Navigate } from "react-router-dom";

interface LocalQuestion {
  id?: string;
  question_text: string;
  question_type: "mcq" | "image_diagnosis";
  options: string[];
  correct_answer: string;
  explanation?: string;
  image_url?: string;
}

export default function QuizCreate() {
  const navigate = useNavigate();
  const { canCreateQuizzes } = useAuth();
  const createQuiz = useCreateQuiz();
  const addQuestion = useAddQuizQuestion();
  const updateQuiz = useUpdateQuiz();

  const [step, setStep] = useState<"details" | "questions">("details");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [quizId, setQuizId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<LocalQuestion[]>([]);
  const [showPublishDialog, setShowPublishDialog] = useState(false);

  // Redirect if user can't create quizzes
  if (!canCreateQuizzes) {
    return <Navigate to="/quizzes" replace />;
  }

  const handleCreateQuiz = async () => {
    if (!title.trim()) return;

    const quiz = await createQuiz.mutateAsync({
      title: title.trim(),
      description: description.trim() || undefined,
    });

    setQuizId(quiz.id);
    setStep("questions");
  };

  const handleAddQuestion = async (data: LocalQuestion) => {
    if (!quizId) return;

    await addQuestion.mutateAsync({
      quiz_id: quizId,
      question_text: data.question_text,
      question_type: data.question_type,
      options: data.options,
      correct_answer: data.correct_answer,
      explanation: data.explanation,
      image_url: data.image_url,
      display_order: questions.length,
    });

    setQuestions([...questions, { ...data, id: crypto.randomUUID() }]);
  };

  const handlePublish = async () => {
    if (!quizId) return;

    await updateQuiz.mutateAsync({
      id: quizId,
      is_published: true,
    });

    navigate("/quizzes");
  };

  const handleSaveDraft = () => {
    navigate("/quizzes");
  };

  return (
    <AppLayout
      title={step === "details" ? "Create New Quiz" : "Add Questions"}
      description={step === "details" ? "Set up your quiz details" : title}
    >
      <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => {
            if (step === "questions") {
              setStep("details");
            } else {
              navigate("/quizzes");
            }
          }}
          className="min-h-[44px] touch-manipulation -ml-2"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {step === "questions" ? "Back to Details" : "Back to Quizzes"}
        </Button>

        {step === "details" ? (
          /* Step 1: Quiz Details */
          <Card>
            <CardHeader className="p-4 sm:p-6">
              <CardTitle className="text-base sm:text-lg">Quiz Details</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Enter the basic information for your quiz
              </CardDescription>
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

              <div className="flex justify-end pt-4">
                <Button
                  onClick={handleCreateQuiz}
                  disabled={!title.trim() || createQuiz.isPending}
                  className="w-full sm:w-auto min-h-[44px] touch-manipulation"
                >
                  {createQuiz.isPending ? "Creating..." : "Continue to Questions"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          /* Step 2: Add Questions */
          <div className="space-y-4 sm:space-y-6">
            {/* Questions List */}
            {questions.length > 0 && (
              <Card>
                <CardHeader className="p-4 sm:p-6">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base sm:text-lg">
                      Questions ({questions.length})
                    </CardTitle>
                    <Badge variant="secondary">Draft</Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
                  <div className="space-y-2 sm:space-y-3">
                    {questions.map((q, index) => (
                      <div
                        key={q.id || index}
                        className="flex items-start gap-2 sm:gap-3 p-3 rounded-lg border bg-muted/30"
                      >
                        <Badge variant="outline" className="shrink-0 mt-0.5 text-xs">
                          Q{index + 1}
                        </Badge>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm line-clamp-2">
                            {q.question_text}
                          </p>
                          <div className="flex gap-2 mt-1">
                            <Badge variant="secondary" className="text-xs">
                              {q.question_type === "mcq" ? "MCQ" : "Image"}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {q.options.length} options
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Add Question Form */}
            <QuizQuestionForm
              onSubmit={handleAddQuestion}
              isSubmitting={addQuestion.isPending}
            />

            {/* Action Buttons */}
            <Card>
              <CardContent className="p-4 sm:pt-6 sm:p-6">
                <div className="flex flex-col gap-3">
                  <Button variant="outline" onClick={handleSaveDraft} className="w-full sm:w-auto min-h-[44px] touch-manipulation">
                    <Save className="h-4 w-4 mr-2" />
                    Save as Draft
                  </Button>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      variant="outline"
                      onClick={() => navigate(`/quizzes/${quizId}`)}
                      disabled={questions.length === 0}
                      className="w-full sm:w-auto min-h-[44px] touch-manipulation"
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </Button>
                    <Button
                      onClick={() => setShowPublishDialog(true)}
                      disabled={questions.length === 0}
                      className="w-full sm:w-auto min-h-[44px] touch-manipulation"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Publish Quiz
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Publish Confirmation Dialog */}
        <AlertDialog open={showPublishDialog} onOpenChange={setShowPublishDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Publish Quiz?</AlertDialogTitle>
              <AlertDialogDescription>
                This will make the quiz available to all users. You can still edit
                the quiz after publishing.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handlePublish}
                disabled={updateQuiz.isPending}
              >
                {updateQuiz.isPending ? "Publishing..." : "Publish"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </AppLayout>
  );
}
