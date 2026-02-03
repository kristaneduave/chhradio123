import { useState } from "react";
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
import { Plus, Trash2, Image as ImageIcon } from "lucide-react";

interface QuizQuestionFormProps {
  onSubmit: (data: {
    question_text: string;
    question_type: "mcq" | "image_diagnosis";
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
  const [questionText, setQuestionText] = useState("");
  const [questionType, setQuestionType] = useState<"mcq" | "image_diagnosis">("mcq");
  const [options, setOptions] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [explanation, setExplanation] = useState("");
  const [imageUrl, setImageUrl] = useState("");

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validOptions = options.filter((o) => o.trim() !== "");
    if (validOptions.length < 2) {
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

    // Reset form
    setQuestionText("");
    setQuestionType("mcq");
    setOptions(["", "", "", ""]);
    setCorrectAnswer("");
    setExplanation("");
    setImageUrl("");
  };

  const isValid =
    questionText.trim() !== "" &&
    options.filter((o) => o.trim() !== "").length >= 2 &&
    correctAnswer !== "";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Add New Question</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Question Type */}
          <div className="space-y-2">
            <Label>Question Type</Label>
            <Select
              value={questionType}
              onValueChange={(v) => setQuestionType(v as "mcq" | "image_diagnosis")}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mcq">Multiple Choice</SelectItem>
                <SelectItem value="image_diagnosis">Image Diagnosis</SelectItem>
              </SelectContent>
            </Select>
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

          {/* Image URL (for image diagnosis) */}
          {questionType === "image_diagnosis" && (
            <div className="space-y-2">
              <Label>Image URL</Label>
              <div className="flex gap-2">
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              {imageUrl && (
                <div className="mt-2 rounded-lg overflow-hidden border max-w-xs">
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-40 object-contain bg-muted"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Answer Options */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Answer Options</Label>
              {options.length < 6 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddOption}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Option
                </Button>
              )}
            </div>

            <RadioGroup value={correctAnswer} onValueChange={setCorrectAnswer}>
              {options.map((option, index) => (
                <div key={index} className="flex items-center gap-3">
                  <RadioGroupItem
                    value={option}
                    id={`option-${index}`}
                    disabled={option.trim() === ""}
                  />
                  <Input
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${String.fromCharCode(65 + index)}`}
                    className="flex-1"
                  />
                  {options.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveOption(index)}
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
          <div className="flex gap-2 justify-end pt-4">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={!isValid || isSubmitting}>
              {isSubmitting ? "Adding..." : "Add Question"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
