import { useEffect, useState } from "react";
import { Search, Plus, MessageSquare } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AppLayout } from "@/components/layout/AppLayout";
import { ThreadCard } from "@/components/forums/ThreadCard";
import { CreateThreadDialog } from "@/components/forums/CreateThreadDialog";
import { useThreads } from "@/hooks/useForums";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Forums() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(location.pathname === "/forums/new");
  
  const {
    data: threads,
    isLoading,
    isError,
    error,
    refetch,
  } = useThreads(searchQuery);

  const pinnedThreads = threads?.filter((t) => t.is_pinned) || [];
  const regularThreads = threads?.filter((t) => !t.is_pinned) || [];

  useEffect(() => {
    if (location.pathname === "/forums/new") {
      setDialogOpen(true);
    }
  }, [location.pathname]);

  const handleDialogChange = (open: boolean) => {
    setDialogOpen(open);
    if (!open && location.pathname === "/forums/new") {
      navigate("/forums", { replace: true });
    }
  };

  return (
    <AppLayout
      title="Forums"
      description="Discuss cases, share insights, and collaborate"
      headerActions={
        <Button asChild>
          <Link to="/forums/new">
            <Plus className="h-4 w-4 mr-2" />
            New Thread
          </Link>
        </Button>
      }
    >
      <div className="container max-w-3xl mx-auto py-6 px-4 pb-24 sm:pb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Forums</h1>
            <p className="text-sm text-muted-foreground">
              Discuss cases, share insights, and collaborate
            </p>
          </div>
          <Button asChild>
            <Link to="/forums/new" aria-label="Create a new thread">
              <Plus className="h-4 w-4 mr-2" />
              New Thread
            </Link>
          </Button>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search threads..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-center">
            <h3 className="text-lg font-medium text-foreground mb-2">
              Unable to load forum threads
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {error instanceof Error
                ? error.message
                : "Please try again in a moment. If this keeps happening, check your forum permissions."}
            </p>
            <Button variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          </div>
        ) : threads?.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              No discussions yet
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery
                ? "No threads match your search."
                : "Start the conversation by creating the first thread."}
            </p>
            {!searchQuery && (
              <Button onClick={() => navigate("/forums/new")}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Thread
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {pinnedThreads.length > 0 && (
              <section>
                <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
                  📌 Pinned
                </h2>
                <div className="space-y-2">
                  {pinnedThreads.map((thread) => (
                    <ThreadCard key={thread.id} thread={thread} />
                  ))}
                </div>
              </section>
            )}

            {regularThreads.length > 0 && (
              <section>
                {pinnedThreads.length > 0 && (
                  <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
                    All Threads
                  </h2>
                )}
                <div className="space-y-2">
                  {regularThreads.map((thread) => (
                    <ThreadCard key={thread.id} thread={thread} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      <CreateThreadDialog open={dialogOpen} onOpenChange={handleDialogChange} />
    </AppLayout>
  );
}
