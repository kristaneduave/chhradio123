import { format, isToday, isYesterday } from "date-fns";
import { cn } from "@/lib/utils";
import { ReactionPicker, ReactionDisplay } from "./ReactionPicker";
import { Check, CheckCheck } from "lucide-react";
import type { ReactionCount } from "@/hooks/useMessageReactions";

interface MessageBubbleProps {
  content: string;
  timestamp: string;
  isSent: boolean;
  showTimestamp?: boolean;
  reactions?: ReactionCount[];
  onReact?: (emoji: string) => void;
  messageId?: string;
  isRead?: boolean;
}

export function MessageBubble({ 
  content, 
  timestamp, 
  isSent, 
  showTimestamp = true,
  reactions = [],
  onReact,
  isRead = false,
}: MessageBubbleProps) {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    if (isToday(date)) {
      return format(date, "h:mm a");
    }
    if (isYesterday(date)) {
      return `Yesterday ${format(date, "h:mm a")}`;
    }
    return format(date, "MMM d, h:mm a");
  };

  return (
    <div
      className={cn(
        "flex flex-col max-w-[80%] sm:max-w-[70%] group",
        isSent ? "items-end self-end" : "items-start self-start"
      )}
    >
      <div className={cn("flex items-center gap-1", isSent ? "flex-row-reverse" : "flex-row")}>
        <div
          className={cn(
            "px-4 py-2.5 rounded-2xl break-words",
            isSent
              ? "bg-primary text-primary-foreground rounded-br-md"
              : "bg-muted text-foreground rounded-bl-md"
          )}
        >
          <p className="text-sm whitespace-pre-wrap">{content}</p>
        </div>
        {onReact && (
          <ReactionPicker onSelect={onReact} />
        )}
      </div>
      
      {/* Reactions Display */}
      {reactions.length > 0 && onReact && (
        <ReactionDisplay 
          reactions={reactions} 
          onToggle={onReact}
        />
      )}
      
      {/* Timestamp and Read Receipt */}
      {showTimestamp && (
        <div className="flex items-center gap-1 mt-1 px-1">
          <span className="text-xs text-muted-foreground">
            {formatTime(timestamp)}
          </span>
          {/* Read receipt - only show for sent messages */}
          {isSent && (
            isRead ? (
              <CheckCheck className="h-3.5 w-3.5 text-primary" />
            ) : (
              <Check className="h-3.5 w-3.5 text-muted-foreground" />
            )
          )}
        </div>
      )}
    </div>
  );
}
