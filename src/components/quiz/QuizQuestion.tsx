import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CheckCircle2, XCircle, Image as ImageIcon, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuizQuestionProps {
  questionNumber: number;
  questionText: string;
  questionType: "mcq" | "image_diagnosis" | "free_text";
  options: string[];
  imageUrl?: string | null;
  selectedAnswer?: string;
  correctAnswer?: string;
  explanation?: string | null;
  showResults?: boolean;
  onAnswerChange?: (answer: string) => void;
}

export function QuizQuestion({
  questionNumber,
  questionText,
  questionType,
  options,
  imageUrl,
  selectedAnswer,
  correctAnswer,
  explanation,
  showResults = false,
  onAnswerChange,
}: QuizQuestionProps) {
  const isCorrect = showResults && selectedAnswer === correctAnswer;
  const isIncorrect = showResults && selectedAnswer && selectedAnswer !== correctAnswer;

  return (
    <Card className={cn(
      "transition-colors",
      showResults && isCorrect && "border-green-500/50 bg-green-50/50 dark:bg-green-950/20",
      showResults && isIncorrect && "border-red-500/50 bg-red-50/50 dark:bg-red-950/20"
    )}>
      <CardHeader className="pb-3 p-4 sm:p-6 sm:pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
            <Badge variant="outline" className="shrink-0 text-xs">
              Q{questionNumber}
            </Badge>
            <div className="space-y-2 min-w-0">
              <CardTitle className="text-sm sm:text-base font-medium leading-relaxed">
                {questionText}
              </CardTitle>
              <div className="flex flex-wrap gap-1.5">
                {questionType === "image_diagnosis" && (
                  <Badge variant="secondary" className="text-xs">
                    <ImageIcon className="h-3 w-3 mr-1" />
                    Image
                  </Badge>
                )}
                {questionType === "free_text" && (
                  <Badge variant="secondary" className="text-xs">
                    <FileText className="h-3 w-3 mr-1" />
                    Free Text
                  </Badge>
                )}
              </div>
            </div>
          </div>
          {showResults && (
            <div className="shrink-0">
              {isCorrect ? (
                <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
              ) : isIncorrect ? (
                <XCircle className="h-5 w-5 sm:h-6 sm:w-6 text-red-600" />
              ) : null}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4 p-4 pt-0 sm:p-6 sm:pt-0">
        {imageUrl && (
          <div className="rounded-lg overflow-hidden border bg-muted/50">
            <img
              src={imageUrl}
              alt="Question image"
              className="w-full max-h-80 object-contain"
            />
          </div>
        )}

        {/* Free Text Answer Input */}
        {questionType === "free_text" ? (
          <div className="space-y-3">
            {showResults ? (
              <div className="space-y-3">
                <div className={cn(
                  "rounded-lg border p-3",
                  selectedAnswer?.trim().toLowerCase() === correctAnswer?.trim().toLowerCase()
                    ? "border-green-500 bg-green-50 dark:bg-green-950/30"
                    : "border-red-500 bg-red-50 dark:bg-red-950/30"
                )}>
                  <p className="text-sm text-muted-foreground mb-1">Your answer:</p>
                  <p className="font-medium">{selectedAnswer || "(No answer provided)"}</p>
                </div>
                <div className="rounded-lg border border-green-500 bg-green-50 dark:bg-green-950/30 p-3">
                  <p className="text-sm text-muted-foreground mb-1">Correct answer:</p>
                  <p className="font-medium">{correctAnswer}</p>
                </div>
              </div>
            ) : (
              <Input
                placeholder="Type your answer..."
                value={selectedAnswer || ""}
                onChange={(e) => onAnswerChange?.(e.target.value)}
                className="text-base h-12 sm:h-10"
              />
            )}
          </div>
        ) : (
          /* Multiple Choice / Image Diagnosis Radio Group */
          <RadioGroup
            value={selectedAnswer}
            onValueChange={onAnswerChange}
            disabled={showResults}
            className="space-y-2"
          >
            {options.map((option, index) => {
              const optionLetter = String.fromCharCode(65 + index);
              const isThisCorrect = showResults && option === correctAnswer;
              const isThisSelected = option === selectedAnswer;
              const isThisWrong = showResults && isThisSelected && option !== correctAnswer;

              return (
                <div
                  key={index}
                  className={cn(
                    "flex items-center space-x-3 rounded-lg border p-3 sm:p-3 transition-colors touch-manipulation min-h-[52px]",
                    !showResults && "hover:bg-muted/50 active:bg-muted cursor-pointer",
                    isThisCorrect && "border-green-500 bg-green-50 dark:bg-green-950/30",
                    isThisWrong && "border-red-500 bg-red-50 dark:bg-red-950/30",
                    !showResults && isThisSelected && "border-primary bg-primary/5"
                  )}
                >
                  <RadioGroupItem value={option} id={`q${questionNumber}-${index}`} className="h-5 w-5" />
                  <Label
                    htmlFor={`q${questionNumber}-${index}`}
                    className={cn(
                      "flex-1 cursor-pointer font-normal",
                      showResults && "cursor-default"
                    )}
                  >
                    <span className="font-medium mr-2">{optionLetter}.</span>
                    {option}
                  </Label>
                  {isThisCorrect && (
                    <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                  )}
                  {isThisWrong && (
                    <XCircle className="h-5 w-5 text-red-600 shrink-0" />
                  )}
                </div>
              );
            })}
          </RadioGroup>
        )}

        {showResults && explanation && (
          <div className="mt-4 rounded-lg bg-muted/50 p-3 sm:p-4 border-l-4 border-primary">
            <p className="text-xs sm:text-sm font-medium mb-1">Explanation:</p>
            <p className="text-xs sm:text-sm text-muted-foreground">{explanation}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
