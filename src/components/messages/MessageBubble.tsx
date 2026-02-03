import { format, isToday, isYesterday } from "date-fns";
import { cn } from "@/lib/utils";

interface MessageBubbleProps {
  content: string;
  timestamp: string;
  isSent: boolean;
  showTimestamp?: boolean;
}

export function MessageBubble({ content, timestamp, isSent, showTimestamp = true }: MessageBubbleProps) {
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
        "flex flex-col max-w-[80%] sm:max-w-[70%]",
        isSent ? "items-end self-end" : "items-start self-start"
      )}
    >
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
      {showTimestamp && (
        <span className="text-xs text-muted-foreground mt-1 px-1">
          {formatTime(timestamp)}
        </span>
      )}
    </div>
  );
}
