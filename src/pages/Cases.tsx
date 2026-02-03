import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Search } from "lucide-react";
import { useCases } from "@/hooks/useCases";

const statusLabelMap: Record<string, string> = {
  draft: "Draft",
  pending_approval: "Pending Approval",
  approved: "Approved",
  rejected: "Rejected",
};

export default function Cases() {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const statusFilter = searchParams.get("status") || undefined;
  const { data: cases, isLoading } = useCases(statusFilter);

  const filteredCases = useMemo(() => {
    if (!cases) return [];
    if (!searchQuery) return cases;
    const normalized = searchQuery.toLowerCase();
    return cases.filter((caseItem) =>
      [caseItem.title, caseItem.diagnosis, caseItem.imaging_findings]
        .filter(Boolean)
        .some((field) => field?.toLowerCase().includes(normalized))
    );
  }, [cases, searchQuery]);

  return (
    <AppLayout
      title="Case Library"
      description="Browse and submit radiology cases"
      headerActions={
        <Button asChild>
          <Link to="/cases/new">
            <Plus className="mr-2 h-4 w-4" />
            New Case
          </Link>
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search cases by title, findings, or diagnosis"
            className="pl-9"
          />
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-36 w-full" />
            ))}
          </div>
        ) : filteredCases.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredCases.map((caseItem) => (
              <Card key={caseItem.id} className="flex h-full flex-col">
                <CardHeader className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-base">{caseItem.title}</CardTitle>
                    <Badge variant="outline">
                      {statusLabelMap[caseItem.status] ?? caseItem.status}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <span className="rounded-full bg-muted px-2 py-1">{caseItem.modality}</span>
                    <span className="rounded-full bg-muted px-2 py-1">{caseItem.body_region}</span>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-between gap-4">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {caseItem.imaging_findings || caseItem.clinical_history || "No summary provided."}
                  </p>
                  <Button asChild variant="secondary" className="w-full">
                    <Link to={`/cases/${caseItem.id}`}>View details</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No cases match your search. Try a different keyword or submit a new case.
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
