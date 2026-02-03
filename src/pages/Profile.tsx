import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Profile() {
  return (
    <AppLayout title="Profile" description="Manage your account details and preferences">
      <Card>
        <CardHeader>
          <CardTitle>Profile settings</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Profile editing is coming soon. Check back for updates to your account details, avatar, and
          notification preferences.
        </CardContent>
      </Card>
    </AppLayout>
  );
}
