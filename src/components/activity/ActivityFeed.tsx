import { useMemo } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, MessagesSquare, Bell, Inbox } from "lucide-react";
import { useConversations } from "@/hooks/useMessages";
import { useThreads } from "@/hooks/useForums";
import { useNotifications } from "@/hooks/useNotifications";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const typeConfig = {
  messages: {
    label: "Messages",
    icon: MessageSquare,
  },
  forums: {
    label: "Forums",
    icon: MessagesSquare,
  },
  alerts: {
    label: "Alerts",
    icon: Bell,
  },
} as const;

type ActivityKind = keyof typeof typeConfig;

type ActivityItem = {
  id: string;
  type: ActivityKind;
  title: string;
  description: string;
  timestamp: string;
  href: string;
  unread?: boolean;
  meta?: string;
};

const formatTimestamp = (value: string) => new Date(value).toLocaleString();

export function ActivityFeed() {
  const { data: conversations, isLoading: messagesLoading } = useConversations();
  const {
    data: threads,
    isLoading: forumsLoading,
    isError: forumsError,
    error: forumsErrorValue,
    refetch: refetchForums,
  } = useThreads();
  const { data: notifications, isLoading: alertsLoading } = useNotifications();

  const activityData = useMemo(() => {
    const messageItems: ActivityItem[] = (conversations ?? []).map((conversation) => ({
      id: `message-${conversation.partnerId}`,
      type: "messages",
      title: conversation.partnerProfile?.display_name ?? "Conversation",
      description: conversation.lastMessage?.content ?? "New message activity.",
      timestamp: conversation.lastMessage.created_at,
      href: `/messages/${conversation.partnerId}`,
      unread: conversation.unreadCount > 0,
      meta: conversation.unreadCount > 0 ? `${conversation.unreadCount} unread` : undefined,
    }));

    const forumItems: ActivityItem[] = (threads ?? []).map((thread) => ({
      id: `forum-${thread.id}`,
      type: "forums",
      title: thread.title,
      description: thread.description ?? "New discussion thread.",
      timestamp: thread.updated_at ?? thread.created_at,
      href: `/forums/${thread.id}`,
      meta: thread.posts?.[0]?.count ? `${thread.posts[0].count} replies` : "No replies yet",
    }));

    const alertItems: ActivityItem[] = (notifications ?? []).map((notification) => ({
      id: `alert-${notification.id}`,
      type: "alerts",
      title: notification.title,
      description: notification.message,
      timestamp: notification.created_at,
      href: notification.link ?? "/notifications",
      unread: !notification.is_read,
      meta: notification.notification_type,
    }));

    const allItems = [...messageItems, ...forumItems, ...alertItems].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return {
      allItems,
      counts: {
        all: allItems.length,
        messages: messageItems.length,
        forums: forumItems.length,
        alerts: alertItems.length,
      },
      itemsByType: {
        messages: messageItems,
        forums: forumItems,
        alerts: alertItems,
      },
    };
  }, [conversations, threads, notifications]);

  const isLoading = messagesLoading || forumsLoading || alertsLoading;

  const renderItems = (
    items: ActivityItem[],
    options?: { error?: unknown; onRetry?: () => void }
  ) => {
    if (isLoading && items.length === 0) {
      return (
        <div className="space-y-3">
          {[...Array(3)].map((_, index) => (
            <Skeleton key={index} className="h-24 w-full" />
          ))}
        </div>
      );
    }

    if (items.length === 0) {
      if (options?.error) {
        return (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground space-y-3">
              <div className="mx-auto mb-1 flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <Inbox className="size-5" />
              </div>
              <div>
                We couldn&apos;t load forum activity right now.
                {options.error instanceof Error && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {options.error.message}
                  </p>
                )}
              </div>
              {options.onRetry && (
                <Button variant="outline" size="sm" onClick={options.onRetry}>
                  Try again
                </Button>
              )}
            </CardContent>
          </Card>
        );
      }

      return (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Inbox className="size-5" />
            </div>
            Nothing to show yet. Activity will appear here as it happens.
          </CardContent>
        </Card>
      );
    }

    return (
      <div className="space-y-3">
        {items.map((item) => {
          const Icon = typeConfig[item.type].icon;
          return (
            <Card key={item.id}>
              <CardHeader className="space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <Icon className="size-4" />
                    </div>
                    <div className="space-y-1">
                      <CardTitle className="text-base">{item.title}</CardTitle>
                      <p className="text-xs text-muted-foreground">
                        {formatTimestamp(item.timestamp)} • {typeConfig[item.type].label}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {item.unread && <Badge>New</Badge>}
                    {item.meta && (
                      <Badge variant="outline" className="text-xs">
                        {item.meta}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {item.description}
                </p>
                <Button asChild variant="secondary" size="sm">
                  <Link to={item.href}>Open</Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <Tabs defaultValue="all">
      <TabsList className="flex flex-wrap justify-start gap-2 h-auto">
        {(["all", "messages", "forums", "alerts"] as const).map((value) => (
          <TabsTrigger
            key={value}
            value={value}
            className={cn("gap-2", value === "all" && "font-semibold")}
          >
            {value === "all" ? "All" : typeConfig[value].label}
            <Badge variant="secondary" className="text-xs">
              {activityData.counts[value]}
            </Badge>
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="all">{renderItems(activityData.allItems)}</TabsContent>
      <TabsContent value="messages">{renderItems(activityData.itemsByType.messages)}</TabsContent>
      <TabsContent value="forums">
        {renderItems(activityData.itemsByType.forums, {
          error: forumsError ? forumsErrorValue : undefined,
          onRetry: forumsError ? refetchForums : undefined,
        })}
      </TabsContent>
      <TabsContent value="alerts">{renderItems(activityData.itemsByType.alerts)}</TabsContent>
    </Tabs>
  );
}
