import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface CaseRecord {
  id: string;
  title: string;
  status: string;
  modality: string;
  body_region: string;
  clinical_history: string | null;
  imaging_findings: string | null;
  diagnosis: string | null;
  teaching_points: string | null;
  created_at: string;
  updated_at: string;
  submitted_by: string | null;
}

export interface CaseImage {
  id: string;
  case_id: string;
  image_url: string;
  description: string | null;
  display_order: number;
  created_at: string;
}

export function useCases(status?: string) {
  return useQuery({
    queryKey: ["cases", status],
    queryFn: async () => {
      let query = supabase
        .from("cases")
        .select("*")
        .order("created_at", { ascending: false });

      if (status) {
        query = query.eq("status", status);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as CaseRecord[];
    },
  });
}

export function useCase(caseId?: string) {
  return useQuery({
    queryKey: ["case", caseId],
    queryFn: async () => {
      if (!caseId) return null;
      const { data, error } = await supabase
        .from("cases")
        .select("*")
        .eq("id", caseId)
        .single();
      if (error) throw error;
      return data as CaseRecord;
    },
    enabled: !!caseId,
  });
}

export function useCaseImages(caseId?: string) {
  return useQuery({
    queryKey: ["case-images", caseId],
    queryFn: async () => {
      if (!caseId) return [];
      const { data, error } = await supabase
        .from("case_images")
        .select("*")
        .eq("case_id", caseId)
        .order("display_order", { ascending: true });
      if (error) throw error;
      return data as CaseImage[];
    },
    enabled: !!caseId,
  });
}

export function useCreateCase() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (payload: {
      title: string;
      clinical_history?: string;
      imaging_findings?: string;
      diagnosis?: string;
      teaching_points?: string;
      modality?: "xray" | "ct" | "mri" | "ultrasound" | "other";
      body_region?:
        | "head_neck"
        | "chest"
        | "abdomen"
        | "pelvis"
        | "spine"
        | "extremities"
        | "whole_body"
        | "other";
    }) => {
      const { data, error } = await supabase
        .from("cases")
        .insert({
          title: payload.title,
          clinical_history: payload.clinical_history || null,
          imaging_findings: payload.imaging_findings || null,
          diagnosis: payload.diagnosis || null,
          teaching_points: payload.teaching_points || null,
          modality: payload.modality || "other",
          body_region: payload.body_region || "other",
          status: "pending_approval",
          submitted_by: user?.id || null,
        })
        .select()
        .single();

      if (error) throw error;
      return data as CaseRecord;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      toast({
        title: "Case submitted",
        description: "Your case has been submitted for review.",
      });
    },
    onError: (error) => {
      console.error("Create case error:", error);
      toast({
        title: "Error",
        description: "Unable to submit the case. Please try again.",
        variant: "destructive",
      });
    },
  });
}

export function useAddCaseImage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (payload: {
      case_id: string;
      image_url: string;
      description?: string;
      display_order?: number;
    }) => {
      const { data, error } = await supabase
        .from("case_images")
        .insert({
          case_id: payload.case_id,
          image_url: payload.image_url,
          description: payload.description || null,
          display_order: payload.display_order ?? 0,
        })
        .select()
        .single();

      if (error) throw error;
      return data as CaseImage;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["case-images", variables.case_id] });
      toast({
        title: "Image added",
        description: "The case image has been saved.",
      });
    },
    onError: (error) => {
      console.error("Add case image error:", error);
      toast({
        title: "Error",
        description: "Unable to add the image. Please try again.",
        variant: "destructive",
      });
    },
  });
}
