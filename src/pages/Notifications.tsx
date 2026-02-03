import { Link } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "@/hooks/useNotifications";

export default function Notifications() {
  const { data: notifications, isLoading } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const unreadCount = notifications?.filter((notification) => !notification.is_read).length ?? 0;

  return (
    <AppLayout
      title="Notifications"
      description="Stay on top of updates and announcements"
      headerActions={
        <Button
          variant="outline"
          onClick={() => markAllRead.mutate()}
          disabled={markAllRead.isPending || unreadCount === 0}
        >
          Mark all as read
        </Button>
      }
    >
      <div className="space-y-4">
        {isLoading ? (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              Loading notifications...
            </CardContent>
          </Card>
        ) : notifications && notifications.length > 0 ? (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <Card key={notification.id}>
                <CardHeader className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <CardTitle className="text-base">{notification.title}</CardTitle>
                    {!notification.is_read && <Badge>New</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(notification.created_at).toLocaleString()} • {notification.notification_type}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{notification.message}</p>
                  <div className="flex flex-wrap gap-2">
                    {notification.link && (
                      <Button asChild variant="secondary" size="sm">
                        <Link to={notification.link}>Open</Link>
                      </Button>
                    )}
                    {!notification.is_read && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => markRead.mutate(notification.id)}
                        disabled={markRead.isPending}
                      >
                        Mark as read
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              You're all caught up. No notifications right now.
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
