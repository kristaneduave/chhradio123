import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminUsers() {
  return (
    <AppLayout
      title="User Management"
      description="Manage roles, access, and onboarding"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-base">User administration</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Role assignments, onboarding requests, and access audits will appear here.
        </CardContent>
      </Card>
    </AppLayout>
  );
}
