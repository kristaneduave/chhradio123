import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, Upload, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface QuizQuestionFormProps {
  onSubmit: (data: {
    question_text: string;
    question_type: "mcq" | "image_diagnosis" | "free_text";
    options: string[];
    correct_answer: string;
    explanation?: string;
    image_url?: string;
  }) => void;
  isSubmitting?: boolean;
  onCancel?: () => void;
}

export function QuizQuestionForm({
  onSubmit,
  isSubmitting,
  onCancel,
}: QuizQuestionFormProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [questionText, setQuestionText] = useState("");
  const [questionType, setQuestionType] = useState<"mcq" | "image_diagnosis" | "free_text">("mcq");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [explanation, setExplanation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const handleAddOption = () => {
    if (options.length < 6) {
      setOptions([...options, ""]);
    }
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
      if (correctAnswer === options[index]) {
        setCorrectAnswer("");
      }
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    // If this was the correct answer, update it
    if (correctAnswer === options[index]) {
      setCorrectAnswer(value);
    }
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `questions/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("quiz-images")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: publicUrl } = supabase.storage
        .from("quiz-images")
        .getPublicUrl(filePath);

      setImageUrl(publicUrl.publicUrl);
      toast({
        title: "Image uploaded",
        description: "Your image has been uploaded successfully.",
      });
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // For free_text, we need correct answer but no options
    if (questionType === "free_text") {
      if (!correctAnswer.trim()) {
        toast({
          title: "Missing correct answer",
          description: "Please enter the correct answer for this question.",
          variant: "destructive",
        });
        return;
      }

      onSubmit({
        question_text: questionText,
        question_type: questionType,
        options: [], // No options for free text
        correct_answer: correctAnswer,
        explanation: explanation || undefined,
        image_url: imageUrl || undefined,
      });
    } else {
      // MCQ or image_diagnosis - validate options
      const validOptions = options.filter((o) => o.trim() !== "");
      if (validOptions.length < 2) {
        toast({
          title: "Not enough options",
          description: "Please add at least 2 answer options.",
          variant: "destructive",
        });
        return;
      }

      onSubmit({
        question_text: questionText,
        question_type: questionType,
        options: validOptions,
        correct_answer: correctAnswer,
        explanation: explanation || undefined,
        image_url: imageUrl || undefined,
      });
    }

    // Reset form
    setQuestionText("");
    setQuestionType("mcq");
    setOptions(["", "", "", ""]);
    setCorrectAnswer("");
    setExplanation("");
    setImageUrl("");
  };

  // Validation logic
  const isValid = (() => {
    if (!questionText.trim()) return false;
    if (!correctAnswer.trim()) return false;
    
    if (questionType === "free_text") {
      return true; // No options needed
    } else {
      return options.filter((o) => o.trim() !== "").length >= 2;
    }
  })();

  const showOptionsSection = questionType !== "free_text";
  const showImageSection = questionType === "image_diagnosis" || questionType === "free_text";

  return (
    <Card>
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="text-base sm:text-lg">Add New Question</CardTitle>
      </CardHeader>
      <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Question Type */}
          <div className="space-y-2">
            <Label>Question Type</Label>
            <Select
              value={questionType}
              onValueChange={(v) => {
                setQuestionType(v as "mcq" | "image_diagnosis" | "free_text");
                // Reset correct answer when switching types
                if (v === "free_text") {
                  setCorrectAnswer("");
                }
              }}
            >
              <SelectTrigger className="h-12 sm:h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mcq">Multiple Choice</SelectItem>
                <SelectItem value="image_diagnosis">Image Diagnosis</SelectItem>
                <SelectItem value="free_text">Free Text Answer</SelectItem>
              </SelectContent>
            </Select>
            {questionType === "free_text" && (
              <p className="text-xs text-muted-foreground">
                Users will type their answer in a text field. Answers are compared case-insensitively.
              </p>
            )}
          </div>

          {/* Question Text */}
          <div className="space-y-2">
            <Label>Question</Label>
            <Textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Enter your question..."
              rows={3}
            />
          </div>

          {/* Image Upload (for image_diagnosis and free_text) */}
          {showImageSection && (
            <div className="space-y-2">
              <Label>Image {questionType === "free_text" ? "(Optional)" : ""}</Label>
              <div className="flex gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  className="flex-1 min-h-[48px] sm:min-h-[44px] touch-manipulation"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Image
                    </>
                  )}
                </Button>
              </div>
              {imageUrl && (
                <div className="mt-2 rounded-lg overflow-hidden border max-w-full sm:max-w-xs relative">
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-40 object-contain bg-muted"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2 min-h-[36px] min-w-[36px] touch-manipulation"
                    onClick={() => setImageUrl("")}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Answer Options (for MCQ and image_diagnosis) */}
          {showOptionsSection && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Answer Options</Label>
                {options.length < 6 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddOption}
                    className="min-h-[36px] touch-manipulation"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                )}
              </div>

              <RadioGroup value={correctAnswer} onValueChange={setCorrectAnswer} className="space-y-2">
                {options.map((option, index) => (
                  <div key={index} className="flex items-center gap-2 sm:gap-3">
                    <RadioGroupItem
                      value={option}
                      id={`option-${index}`}
                      disabled={option.trim() === ""}
                      className="h-5 w-5"
                    />
                    <Input
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      className="flex-1 h-12 sm:h-10"
                    />
                    {options.length > 2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveOption(index)}
                        className="min-h-[44px] min-w-[44px] touch-manipulation"
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    )}
                  </div>
                ))}
              </RadioGroup>
              <p className="text-xs text-muted-foreground">
                Select the radio button next to the correct answer
              </p>
            </div>
          )}

          {/* Correct Answer (for free_text only) */}
          {questionType === "free_text" && (
            <div className="space-y-2">
              <Label>Correct Answer</Label>
              <Input
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value)}
                placeholder="Enter the correct answer..."
                className="h-12 sm:h-10"
              />
              <p className="text-xs text-muted-foreground">
                Answers will be compared case-insensitively (e.g., "Pneumonia" matches "pneumonia")
              </p>
            </div>
          )}

          {/* Explanation */}
          <div className="space-y-2">
            <Label>Explanation (Optional)</Label>
            <Textarea
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Explain why this is the correct answer..."
              rows={2}
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2 justify-end pt-4">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} className="w-full sm:w-auto min-h-[44px] touch-manipulation">
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={!isValid || isSubmitting || isUploading} className="w-full sm:w-auto min-h-[44px] touch-manipulation">
              {isSubmitting ? "Adding..." : "Add Question"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
