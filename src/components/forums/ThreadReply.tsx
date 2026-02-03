import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import type { Post } from "@/hooks/useForums";

interface ThreadReplyProps {
  post: Post;
  isOwn: boolean;
  canModerate: boolean;
  onUpdate: (id: string, content: string) => void;
  onDelete: (id: string) => void;
}

export function ThreadReply({
  post,
  isOwn,
  canModerate,
  onUpdate,
  onDelete,
}: ThreadReplyProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);

  const authorName = post.author?.display_name || "Unknown";
  const authorInitial = authorName.charAt(0).toUpperCase();
  const canEdit = isOwn;
  const canDelete = isOwn || canModerate;

  const handleSave = () => {
    if (editContent.trim()) {
      onUpdate(post.id, editContent.trim());
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditContent(post.content);
    setIsEditing(false);
  };

  return (
    <div className="flex gap-3 p-4 rounded-lg border bg-card">
      <Avatar className="h-10 w-10 shrink-0">
        <AvatarImage src={post.author?.avatar_url || undefined} />
        <AvatarFallback>{authorInitial}</AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium text-foreground">{authorName}</span>
            <span className="text-muted-foreground">
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </span>
            {post.updated_at !== post.created_at && (
              <span className="text-muted-foreground text-xs">(edited)</span>
            )}
          </div>

          {(canEdit || canDelete) && !isEditing && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {canEdit && (
                  <DropdownMenuItem onClick={() => setIsEditing(true)}>
                    <Pencil className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                )}
                {canDelete && (
                  <DropdownMenuItem
                    onClick={() => onDelete(post.id)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {isEditing ? (
          <div className="mt-2 space-y-2">
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="min-h-[80px]"
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave}>
                Save
              </Button>
              <Button size="sm" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-foreground whitespace-pre-wrap break-words">
            {post.content}
          </p>
        )}
      </div>
    </div>
  );
}
