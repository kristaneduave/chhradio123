import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ReplyInputProps {
  onSubmit: (content: string) => void;
  isSubmitting: boolean;
  disabled?: boolean;
}

export function ReplyInput({ onSubmit, isSubmitting, disabled }: ReplyInputProps) {
  const [content, setContent] = useState("");

  const handleSubmit = () => {
    if (content.trim()) {
      onSubmit(content.trim());
      setContent("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  if (disabled) {
    return (
      <div className="p-4 border-t bg-muted/50 text-center text-muted-foreground">
        This thread is locked and no longer accepting replies.
      </div>
    );
  }

  return (
    <div className="p-4 border-t bg-background">
      <div className="flex gap-2">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Write a reply..."
          className="min-h-[80px] resize-none"
          disabled={isSubmitting}
        />
        <Button
          onClick={handleSubmit}
          disabled={!content.trim() || isSubmitting}
          size="icon"
          className="shrink-0 self-end h-10 w-10"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mt-2">
        Press ⌘+Enter to send
      </p>
    </div>
  );
}
