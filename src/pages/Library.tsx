import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function Library() {
  return (
    <AppLayout
      title="My Library"
      description="Save cases, quizzes, and resources for quick access"
    >
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Saved content</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>Bookmark cases and quizzes to curate a personal learning library.</p>
            <Button asChild variant="secondary">
              <Link to="/cases">Browse case library</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
