import { useParams, useNavigate, Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  Pin,
  Lock,
  Unlock,
  Trash2,
  FolderOpen,
  MoreVertical,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AppLayout } from "@/components/layout/AppLayout";
import { ThreadReply } from "@/components/forums/ThreadReply";
import { ReplyInput } from "@/components/forums/ReplyInput";
import {
  useThread,
  useThreadPosts,
  useCanModerate,
  useCreatePost,
  useUpdatePost,
  useDeletePost,
  useUpdateThread,
  useDeleteThread,
} from "@/hooks/useForums";
import { useAuth } from "@/hooks/useAuth";

export default function ForumThread() {
  const { threadId } = useParams<{ threadId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: thread, isLoading: threadLoading } = useThread(threadId);
  const { data: posts, isLoading: postsLoading } = useThreadPosts(threadId);
  const { data: canModerate } = useCanModerate();

  const createPost = useCreatePost();
  const updatePost = useUpdatePost();
  const deletePost = useDeletePost();
  const updateThread = useUpdateThread();
  const deleteThread = useDeleteThread();

  const isOwner = user?.id === thread?.created_by;
  const showModeratorControls = canModerate || isOwner;

  const handleReply = (content: string) => {
    if (threadId) {
      createPost.mutate({ thread_id: threadId, content });
    }
  };

  const handleUpdatePost = (postId: string, content: string) => {
    if (threadId) {
      updatePost.mutate({ id: postId, content, thread_id: threadId });
    }
  };

  const handleDeletePost = (postId: string) => {
    if (threadId) {
      deletePost.mutate({ id: postId, thread_id: threadId });
    }
  };

  const handleTogglePin = () => {
    if (thread) {
      updateThread.mutate({ id: thread.id, is_pinned: !thread.is_pinned });
    }
  };

  const handleToggleLock = () => {
    if (thread) {
      updateThread.mutate({ id: thread.id, is_locked: !thread.is_locked });
    }
  };

  const handleDeleteThread = () => {
    if (thread) {
      deleteThread.mutate(thread.id, {
        onSuccess: () => navigate("/forums"),
      });
    }
  };

  if (threadLoading) {
    return (
      <AppLayout>
        <div className="container max-w-3xl mx-auto py-6 px-4">
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-32 w-full mb-4" />
          <Skeleton className="h-24 w-full" />
        </div>
      </AppLayout>
    );
  }

  if (!thread) {
    return (
      <AppLayout>
        <div className="container max-w-3xl mx-auto py-6 px-4 text-center">
          <h1 className="text-2xl font-bold mb-4">Thread not found</h1>
          <Button asChild>
            <Link to="/forums">Back to Forums</Link>
          </Button>
        </div>
      </AppLayout>
    );
  }

  const authorName = thread.author?.display_name || "Unknown";
  const authorInitial = authorName.charAt(0).toUpperCase();

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-4rem)] sm:h-auto">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-background border-b">
          <div className="container max-w-3xl mx-auto px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Button variant="ghost" size="icon" asChild className="shrink-0">
                  <Link to="/forums">
                    <ArrowLeft className="h-5 w-5" />
                  </Link>
                </Button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg font-semibold text-foreground truncate">
                      {thread.title}
                    </h1>
                    {thread.is_pinned && (
                      <Pin className="h-4 w-4 text-primary shrink-0" />
                    )}
                    {thread.is_locked && (
                      <Lock className="h-4 w-4 text-muted-foreground shrink-0" />
                    )}
                  </div>
                </div>
              </div>

              {showModeratorControls && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="shrink-0">
                      <MoreVertical className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {canModerate && (
                      <>
                        <DropdownMenuItem onClick={handleTogglePin}>
                          <Pin className="h-4 w-4 mr-2" />
                          {thread.is_pinned ? "Unpin" : "Pin"} Thread
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={handleToggleLock}>
                          {thread.is_locked ? (
                            <>
                              <Unlock className="h-4 w-4 mr-2" />
                              Unlock Thread
                            </>
                          ) : (
                            <>
                              <Lock className="h-4 w-4 mr-2" />
                              Lock Thread
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <DropdownMenuItem
                          onSelect={(e) => e.preventDefault()}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete Thread
                        </DropdownMenuItem>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this thread?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete the thread and all its
                            replies. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleDeleteThread}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pb-24 sm:pb-6">
          <div className="container max-w-3xl mx-auto px-4 py-4">
            {/* Thread Info */}
            <div className="flex items-center gap-3 mb-4">
              <Avatar className="h-10 w-10">
                <AvatarImage src={thread.author?.avatar_url || undefined} />
                <AvatarFallback>{authorInitial}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-foreground">{authorName}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(thread.created_at), {
                    addSuffix: true,
                  })}
                </p>
              </div>
            </div>

            {thread.case_id && (
              <Badge variant="secondary" className="mb-4">
                <FolderOpen className="h-3 w-3 mr-1" />
                Linked to Case
              </Badge>
            )}

            {thread.description && (
              <div className="p-4 rounded-lg border bg-card mb-6">
                <p className="text-foreground whitespace-pre-wrap">
                  {thread.description}
                </p>
              </div>
            )}

            {/* Replies Section */}
            <div className="space-y-4">
              <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Replies ({posts?.length || 0})
              </h2>

              {postsLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : posts?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No replies yet. Be the first to respond!
                </div>
              ) : (
                <div className="space-y-3">
                  {posts?.map((post) => (
                    <ThreadReply
                      key={post.id}
                      post={post}
                      isOwn={user?.id === post.user_id}
                      canModerate={canModerate || false}
                      onUpdate={handleUpdatePost}
                      onDelete={handleDeletePost}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Reply Input */}
        {user && (
          <div className="sticky bottom-0 sm:relative border-t bg-background">
            <div className="container max-w-3xl mx-auto">
              <ReplyInput
                onSubmit={handleReply}
                isSubmitting={createPost.isPending}
                disabled={thread.is_locked}
              />
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
