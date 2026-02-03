import { Link, useParams } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";
import { useCase, useCaseImages } from "@/hooks/useCases";

const statusLabelMap: Record<string, string> = {
  draft: "Draft",
  pending_approval: "Pending Approval",
  approved: "Approved",
  rejected: "Rejected",
};

export default function CaseDetail() {
  const { id } = useParams();
  const { data: caseItem, isLoading } = useCase(id);
  const { data: images, isLoading: isImagesLoading } = useCaseImages(id);

  return (
    <AppLayout
      title={caseItem?.title || "Case Details"}
      description="Review clinical context and imaging findings"
      headerActions={
        <Button asChild variant="ghost">
          <Link to="/cases">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to cases
          </Link>
        </Button>
      }
    >
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : caseItem ? (
        <div className="space-y-6">
          <Card>
            <CardHeader className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle className="text-lg">{caseItem.title}</CardTitle>
                <Badge variant="outline">
                  {statusLabelMap[caseItem.status] ?? caseItem.status}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="rounded-full bg-muted px-2 py-1">{caseItem.modality}</span>
                <span className="rounded-full bg-muted px-2 py-1">{caseItem.body_region}</span>
                <span className="rounded-full bg-muted px-2 py-1">
                  Updated {new Date(caseItem.updated_at).toLocaleDateString()}
                </span>
              </div>
            </CardHeader>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Clinical History</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {caseItem.clinical_history || "No clinical history provided."}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Imaging Findings</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {caseItem.imaging_findings || "No imaging findings provided."}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Diagnosis</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {caseItem.diagnosis || "No diagnosis entered yet."}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Teaching Points</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {caseItem.teaching_points || "No teaching points added yet."}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Case Images</CardTitle>
            </CardHeader>
            <CardContent>
              {isImagesLoading ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {[1, 2].map((item) => (
                    <Skeleton key={item} className="h-40 w-full" />
                  ))}
                </div>
              ) : images && images.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {images.map((image) => (
                    <div key={image.id} className="space-y-2">
                      <div className="overflow-hidden rounded-lg border bg-muted">
                        <img
                          src={image.image_url}
                          alt={image.description || "Case image"}
                          className="h-48 w-full object-cover"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {image.description || "No image description provided."}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No images uploaded for this case yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Unable to find that case. Please return to the case library.
          </CardContent>
        </Card>
      )}
    </AppLayout>
  );
}
