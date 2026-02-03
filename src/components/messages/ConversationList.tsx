import { Link } from "react-router-dom";
import { format, isToday, isYesterday } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare } from "lucide-react";
import type { Conversation } from "@/hooks/useMessages";

interface ConversationListProps {
  conversations: Conversation[];
  isLoading: boolean;
}

function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatTimestamp(dateString: string): string {
  const date = new Date(dateString);
  if (isToday(date)) {
    return format(date, "h:mm a");
  }
  if (isYesterday(date)) {
    return "Yesterday";
  }
  return format(date, "MMM d");
}

function truncateMessage(content: string, maxLength = 50): string {
  if (content.length <= maxLength) return content;
  return content.substring(0, maxLength).trim() + "...";
}

export function ConversationList({ conversations, isLoading }: ConversationListProps) {
  if (isLoading) {
    return (
      <div className="divide-y">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 p-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <div className="p-4 rounded-full bg-muted mb-4">
          <MessageSquare className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="font-medium text-lg mb-1">No conversations yet</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          Start a conversation by clicking the "New Message" button above.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y">
      {conversations.map((conv) => (
        <Link
          key={conv.partnerId}
          to={`/messages/${conv.partnerId}`}
          className="flex items-center gap-3 p-4 hover:bg-accent/50 active:bg-accent transition-colors touch-manipulation"
        >
          <Avatar className="h-12 w-12 shrink-0">
            <AvatarImage src={conv.partnerProfile?.avatar_url || undefined} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {getInitials(conv.partnerProfile?.display_name)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className={`font-medium truncate ${conv.unreadCount > 0 ? "text-foreground" : ""}`}>
                {conv.partnerProfile?.display_name || "Unknown User"}
              </span>
              <span className="text-xs text-muted-foreground shrink-0">
                {formatTimestamp(conv.lastMessage.created_at)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 mt-0.5">
              <p className={`text-sm truncate ${conv.unreadCount > 0 ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                {truncateMessage(conv.lastMessage.content)}
              </p>
              {conv.unreadCount > 0 && (
                <Badge variant="default" className="shrink-0 h-5 min-w-[20px] px-1.5 text-xs">
                  {conv.unreadCount > 99 ? "99+" : conv.unreadCount}
                </Badge>
              )}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
