import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { Pin, Lock, MessageSquare, FolderOpen } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Thread } from "@/hooks/useForums";

interface ThreadCardProps {
  thread: Thread;
}

export function ThreadCard({ thread }: ThreadCardProps) {
  const replyCount = thread.posts?.[0]?.count ?? 0;
  const authorName = thread.author?.display_name || "Unknown";
  const authorInitial = authorName.charAt(0).toUpperCase();

  return (
    <Link
      to={`/forums/${thread.id}`}
      className={cn(
        "flex items-start gap-3 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors",
        "min-h-[64px] touch-manipulation"
      )}
    >
      {thread.is_pinned ? (
        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary shrink-0">
          <Pin className="h-5 w-5" />
        </div>
      ) : (
        <Avatar className="h-10 w-10 shrink-0">
          <AvatarImage src={thread.author?.avatar_url || undefined} />
          <AvatarFallback>{authorInitial}</AvatarFallback>
        </Avatar>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-medium text-foreground truncate">
            {thread.title}
          </h3>
          {thread.is_locked && (
            <Lock className="h-4 w-4 text-muted-foreground shrink-0" />
          )}
          {thread.case_id && (
            <Badge variant="secondary" className="text-xs shrink-0">
              <FolderOpen className="h-3 w-3 mr-1" />
              Case
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
          <span className="truncate">{authorName}</span>
          <span className="flex items-center gap-1 shrink-0">
            <MessageSquare className="h-3.5 w-3.5" />
            {replyCount}
          </span>
          <span className="shrink-0">
            {formatDistanceToNow(new Date(thread.updated_at), { addSuffix: true })}
          </span>
        </div>
      </div>
    </Link>
  );
}
