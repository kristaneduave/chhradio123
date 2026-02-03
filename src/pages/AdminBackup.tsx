import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminBackup() {
  return (
    <AppLayout
      title="Backup Center"
      description="Monitor exports and data snapshots"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Backup status</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Scheduled backups, logs, and export controls will be available here.
        </CardContent>
      </Card>
    </AppLayout>
  );
}
