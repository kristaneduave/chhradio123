-- Add 'free_text' to the quiz_question_type enum
ALTER TYPE public.quiz_question_type ADD VALUE IF NOT EXISTS 'free_text';

-- Create a dedicated quiz-images bucket for quiz question images
INSERT INTO storage.buckets (id, name, public)
VALUES ('quiz-images', 'quiz-images', true)
ON CONFLICT (id) DO NOTHING;

-- Policy: Faculty and Training Officers can upload quiz images
CREATE POLICY "Faculty and TOs can upload quiz images"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'quiz-images' 
  AND auth.uid() IS NOT NULL
  AND public.can_create_quizzes(auth.uid())
);

-- Policy: Anyone authenticated can view quiz images
CREATE POLICY "Authenticated users can view quiz images"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'quiz-images' 
  AND auth.uid() IS NOT NULL
);

-- Policy: Faculty and TOs can delete their own uploaded quiz images
CREATE POLICY "Faculty and TOs can delete quiz images"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'quiz-images' 
  AND auth.uid() IS NOT NULL
  AND public.can_create_quizzes(auth.uid())
);