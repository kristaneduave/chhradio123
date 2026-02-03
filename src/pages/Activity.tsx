import { Link } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { ActivityFeed } from "@/components/activity/ActivityFeed";
import { Button } from "@/components/ui/button";

export default function Activity() {
  return (
    <AppLayout
      title="Activity"
      description="Your unified view of messages, forums, and alerts."
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/messages">Messages</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/forums">Forums</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/notifications">Alerts</Link>
          </Button>
        </div>
      }
    >
      <div className="max-w-4xl space-y-4">
        <ActivityFeed />
      </div>
    </AppLayout>
  );
}
