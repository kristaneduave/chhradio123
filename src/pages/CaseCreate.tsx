import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAddCaseImage, useCreateCase } from "@/hooks/useCases";

const modalityOptions = ["xray", "ct", "mri", "ultrasound", "other"] as const;
const bodyRegionOptions = [
  "head_neck",
  "chest",
  "abdomen",
  "pelvis",
  "spine",
  "extremities",
  "whole_body",
  "other",
] as const;

export default function CaseCreate() {
  const navigate = useNavigate();
  const createCase = useCreateCase();
  const addCaseImage = useAddCaseImage();

  const [title, setTitle] = useState("");
  const [clinicalHistory, setClinicalHistory] = useState("");
  const [imagingFindings, setImagingFindings] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [teachingPoints, setTeachingPoints] = useState("");
  const [modality, setModality] = useState<(typeof modalityOptions)[number]>("xray");
  const [bodyRegion, setBodyRegion] = useState<(typeof bodyRegionOptions)[number]>("chest");
  const [imageUrl, setImageUrl] = useState("");
  const [imageDescription, setImageDescription] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const created = await createCase.mutateAsync({
      title,
      clinical_history: clinicalHistory,
      imaging_findings: imagingFindings,
      diagnosis,
      teaching_points: teachingPoints,
      modality,
      body_region: bodyRegion,
    });

    if (imageUrl.trim()) {
      await addCaseImage.mutateAsync({
        case_id: created.id,
        image_url: imageUrl.trim(),
        description: imageDescription.trim() || undefined,
      });
    }

    navigate(`/cases/${created.id}`);
  };

  return (
    <AppLayout
      title="Submit a Case"
      description="Share imaging findings with your program"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Case Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. CT Abdomen - Acute Appendicitis"
                required
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>Modality</Label>
                <Select value={modality} onValueChange={(value) => setModality(value as typeof modality)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select modality" />
                  </SelectTrigger>
                  <SelectContent>
                    {modalityOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option.toUpperCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Body Region</Label>
                <Select value={bodyRegion} onValueChange={(value) => setBodyRegion(value as typeof bodyRegion)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select body region" />
                  </SelectTrigger>
                  <SelectContent>
                    {bodyRegionOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option.replace("_", " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Clinical Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="clinical-history">Clinical History</Label>
              <Textarea
                id="clinical-history"
                value={clinicalHistory}
                onChange={(event) => setClinicalHistory(event.target.value)}
                placeholder="Describe the patient presentation"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="imaging-findings">Imaging Findings</Label>
              <Textarea
                id="imaging-findings"
                value={imagingFindings}
                onChange={(event) => setImagingFindings(event.target.value)}
                placeholder="Summarize the imaging findings"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="diagnosis">Diagnosis</Label>
              <Textarea
                id="diagnosis"
                value={diagnosis}
                onChange={(event) => setDiagnosis(event.target.value)}
                placeholder="Add the working or final diagnosis"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="teaching-points">Teaching Points</Label>
              <Textarea
                id="teaching-points"
                value={teachingPoints}
                onChange={(event) => setTeachingPoints(event.target.value)}
                placeholder="List key learning points"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Primary Image (optional)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="image-url">Image URL</Label>
              <Input
                id="image-url"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image-description">Image Description</Label>
              <Textarea
                id="image-description"
                value={imageDescription}
                onChange={(event) => setImageDescription(event.target.value)}
                placeholder="Describe the key features of the image"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={createCase.isPending}>
            {createCase.isPending ? "Submitting..." : "Submit Case"}
          </Button>
        </div>
      </form>
    </AppLayout>
  );
}
