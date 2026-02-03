import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminSettings() {
  return (
    <AppLayout
      title="Administration Settings"
      description="Configure program-wide preferences"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Platform settings</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Notification defaults, data retention, and integration settings will live here.
        </CardContent>
      </Card>
    </AppLayout>
  );
}
