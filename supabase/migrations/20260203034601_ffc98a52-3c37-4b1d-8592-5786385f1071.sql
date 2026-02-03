-- =============================================
-- RADIOLOGY EDUCATIONAL PLATFORM - DATABASE SCHEMA
-- =============================================

-- 1. CREATE ENUMS
-- =============================================

-- User role enum (stored in separate user_roles table per security requirements)
CREATE TYPE public.app_role AS ENUM ('faculty', 'training_officer', 'resident');

-- Case status enum
CREATE TYPE public.case_status AS ENUM ('draft', 'pending_approval', 'approved', 'rejected');

-- Quiz question type enum
CREATE TYPE public.quiz_question_type AS ENUM ('mcq', 'image_diagnosis');

-- Notification type enum
CREATE TYPE public.notification_type AS ENUM ('announcement', 'case_update', 'quiz', 'message', 'system');

-- Modality enum for radiology cases
CREATE TYPE public.modality AS ENUM ('xray', 'ct', 'mri', 'ultrasound', 'other');

-- Body region enum
CREATE TYPE public.body_region AS ENUM ('head_neck', 'chest', 'abdomen', 'pelvis', 'spine', 'extremities', 'whole_body', 'other');

-- =============================================
-- 2. CREATE USER ROLES TABLE (CRITICAL SECURITY)
-- =============================================

CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 3. CREATE HELPER FUNCTIONS (SECURITY DEFINER)
-- =============================================

-- Check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Check if user is faculty
CREATE OR REPLACE FUNCTION public.is_faculty(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(_user_id, 'faculty')
$$;

-- Check if user is training officer
CREATE OR REPLACE FUNCTION public.is_training_officer(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(_user_id, 'training_officer')
$$;

-- Check if user is resident
CREATE OR REPLACE FUNCTION public.is_resident(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(_user_id, 'resident')
$$;

-- Check if user can access all cases (Faculty or TO)
CREATE OR REPLACE FUNCTION public.can_access_all_cases(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_faculty(_user_id) OR public.is_training_officer(_user_id)
$$;

-- Check if user can create quizzes (Faculty or TO)
CREATE OR REPLACE FUNCTION public.can_create_quizzes(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_faculty(_user_id) OR public.is_training_officer(_user_id)
$$;

-- Check if user can moderate (Faculty or TO)
CREATE OR REPLACE FUNCTION public.can_moderate(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_faculty(_user_id) OR public.is_training_officer(_user_id)
$$;

-- Get user's primary role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  ORDER BY 
    CASE role 
      WHEN 'faculty' THEN 1 
      WHEN 'training_officer' THEN 2 
      WHEN 'resident' THEN 3 
    END
  LIMIT 1
$$;

-- =============================================
-- 4. CREATE PROFILES TABLE
-- =============================================

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    display_name TEXT,
    avatar_url TEXT,
    bio TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 5. CREATE CASES TABLE
-- =============================================

CREATE TABLE public.cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    clinical_history TEXT,
    imaging_findings TEXT,
    diagnosis TEXT,
    teaching_points TEXT,
    modality modality NOT NULL DEFAULT 'xray',
    body_region body_region NOT NULL DEFAULT 'chest',
    pathology TEXT,
    status case_status NOT NULL DEFAULT 'draft',
    submitted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    reviewed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    review_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 6. CREATE CASE IMAGES TABLE
-- =============================================

CREATE TABLE public.case_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id UUID REFERENCES public.cases(id) ON DELETE CASCADE NOT NULL,
    image_url TEXT NOT NULL,
    description TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.case_images ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 7. CREATE CASE BOOKMARKS TABLE
-- =============================================

CREATE TABLE public.case_bookmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    case_id UUID REFERENCES public.cases(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, case_id)
);

ALTER TABLE public.case_bookmarks ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 8. CREATE QUIZZES TABLE
-- =============================================

CREATE TABLE public.quizzes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    is_published BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 9. CREATE QUIZ QUESTIONS TABLE
-- =============================================

CREATE TABLE public.quiz_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE NOT NULL,
    question_type quiz_question_type NOT NULL DEFAULT 'mcq',
    question_text TEXT NOT NULL,
    image_url TEXT,
    options JSONB NOT NULL DEFAULT '[]'::jsonb,
    correct_answer TEXT NOT NULL,
    explanation TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 10. CREATE QUIZ ATTEMPTS TABLE
-- =============================================

CREATE TABLE public.quiz_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    answers JSONB NOT NULL DEFAULT '{}'::jsonb,
    score INTEGER,
    total_questions INTEGER,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 11. CREATE NOTES TABLE
-- =============================================

CREATE TABLE public.notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    case_id UUID REFERENCES public.cases(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 12. CREATE DOCUMENTS TABLE
-- =============================================

CREATE TABLE public.documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    file_name TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_size INTEGER,
    file_type TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 13. CREATE MESSAGES TABLE
-- =============================================

CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
    receiver_id UUID REFERENCES auth.users(id) ON DELETE SET NULL NOT NULL,
    content TEXT NOT NULL,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- =============================================
-- 14. CREATE DISCUSSION THREADS TABLE
-- =============================================

CREATE TABLE public.discussion_threads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    case_id UUID REFERENCES public.cases(id) ON DELETE SET NULL,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    is_pinned BOOLEAN NOT NULL DEFAULT false,
    is_locked BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.discussion_threads ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 15. CREATE DISCUSSION POSTS TABLE
-- =============================================

CREATE TABLE public.discussion_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id UUID REFERENCES public.discussion_threads(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.discussion_posts ENABLE ROW LEVEL SECURITY;

-- Enable realtime for discussion posts
ALTER PUBLICATION supabase_realtime ADD TABLE public.discussion_posts;

-- =============================================
-- 16. CREATE NOTIFICATIONS TABLE
-- =============================================

CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    notification_type notification_type NOT NULL DEFAULT 'system',
    is_read BOOLEAN NOT NULL DEFAULT false,
    link TEXT,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- =============================================
-- 17. CREATE GOOGLE DRIVE CONFIG TABLE
-- =============================================

CREATE TABLE public.google_drive_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    access_token TEXT,
    refresh_token TEXT,
    folder_id TEXT,
    is_configured BOOLEAN NOT NULL DEFAULT false,
    configured_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    configured_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.google_drive_config ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 18. CREATE BACKUP LOGS TABLE
-- =============================================

CREATE TABLE public.backup_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    backup_type TEXT NOT NULL,
    items_backed_up INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    error_message TEXT,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    completed_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.backup_logs ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 19. CREATE SCHEDULED BACKUPS TABLE
-- =============================================

CREATE TABLE public.scheduled_backups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    frequency TEXT NOT NULL DEFAULT 'weekly',
    next_run_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.scheduled_backups ENABLE ROW LEVEL SECURITY;

-- =============================================
-- 20. CREATE RLS POLICIES
-- =============================================

-- USER_ROLES POLICIES
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Faculty can view all roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (public.is_faculty(auth.uid()));

CREATE POLICY "Faculty can manage roles"
ON public.user_roles FOR ALL
TO authenticated
USING (public.is_faculty(auth.uid()))
WITH CHECK (public.is_faculty(auth.uid()));

-- PROFILES POLICIES
CREATE POLICY "Profiles are viewable by authenticated users"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

-- CASES POLICIES
CREATE POLICY "Users can view approved cases or their own cases"
ON public.cases FOR SELECT
TO authenticated
USING (
    status = 'approved' 
    OR submitted_by = auth.uid() 
    OR public.can_access_all_cases(auth.uid())
);

CREATE POLICY "Authenticated users can create cases"
ON public.cases FOR INSERT
TO authenticated
WITH CHECK (submitted_by = auth.uid());

CREATE POLICY "Users can update their own draft/pending cases"
ON public.cases FOR UPDATE
TO authenticated
USING (
    (submitted_by = auth.uid() AND status IN ('draft', 'pending_approval'))
    OR public.can_access_all_cases(auth.uid())
)
WITH CHECK (
    (submitted_by = auth.uid() AND status IN ('draft', 'pending_approval'))
    OR public.can_access_all_cases(auth.uid())
);

CREATE POLICY "Faculty/TO can delete cases"
ON public.cases FOR DELETE
TO authenticated
USING (
    submitted_by = auth.uid() AND status = 'draft'
    OR public.can_access_all_cases(auth.uid())
);

-- CASE IMAGES POLICIES
CREATE POLICY "Users can view images of accessible cases"
ON public.case_images FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.cases c 
        WHERE c.id = case_id 
        AND (c.status = 'approved' OR c.submitted_by = auth.uid() OR public.can_access_all_cases(auth.uid()))
    )
);

CREATE POLICY "Case owners can manage images"
ON public.case_images FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.cases c 
        WHERE c.id = case_id 
        AND (c.submitted_by = auth.uid() OR public.can_access_all_cases(auth.uid()))
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.cases c 
        WHERE c.id = case_id 
        AND (c.submitted_by = auth.uid() OR public.can_access_all_cases(auth.uid()))
    )
);

-- CASE BOOKMARKS POLICIES
CREATE POLICY "Users can manage their own bookmarks"
ON public.case_bookmarks FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- QUIZZES POLICIES
CREATE POLICY "Published quizzes are viewable by all authenticated users"
ON public.quizzes FOR SELECT
TO authenticated
USING (is_published = true OR public.can_create_quizzes(auth.uid()) OR created_by = auth.uid());

CREATE POLICY "Faculty/TO can create quizzes"
ON public.quizzes FOR INSERT
TO authenticated
WITH CHECK (public.can_create_quizzes(auth.uid()));

CREATE POLICY "Quiz creators can update their quizzes"
ON public.quizzes FOR UPDATE
TO authenticated
USING (created_by = auth.uid() OR public.is_faculty(auth.uid()))
WITH CHECK (created_by = auth.uid() OR public.is_faculty(auth.uid()));

CREATE POLICY "Faculty/TO can delete quizzes"
ON public.quizzes FOR DELETE
TO authenticated
USING (created_by = auth.uid() OR public.is_faculty(auth.uid()));

-- QUIZ QUESTIONS POLICIES
CREATE POLICY "Questions viewable for accessible quizzes"
ON public.quiz_questions FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.quizzes q 
        WHERE q.id = quiz_id 
        AND (q.is_published = true OR public.can_create_quizzes(auth.uid()) OR q.created_by = auth.uid())
    )
);

CREATE POLICY "Faculty/TO can manage questions"
ON public.quiz_questions FOR ALL
TO authenticated
USING (public.can_create_quizzes(auth.uid()))
WITH CHECK (public.can_create_quizzes(auth.uid()));

-- QUIZ ATTEMPTS POLICIES
CREATE POLICY "Users can view their own attempts or Faculty/TO can view all"
ON public.quiz_attempts FOR SELECT
TO authenticated
USING (user_id = auth.uid() OR public.can_access_all_cases(auth.uid()));

CREATE POLICY "Users can create their own attempts"
ON public.quiz_attempts FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own attempts"
ON public.quiz_attempts FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- NOTES POLICIES
CREATE POLICY "Users can manage their own notes"
ON public.notes FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- DOCUMENTS POLICIES
CREATE POLICY "Users can manage their own documents"
ON public.documents FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- MESSAGES POLICIES
CREATE POLICY "Users can view messages they sent or received"
ON public.messages FOR SELECT
TO authenticated
USING (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "Users can send messages"
ON public.messages FOR INSERT
TO authenticated
WITH CHECK (sender_id = auth.uid());

CREATE POLICY "Recipients can mark messages as read"
ON public.messages FOR UPDATE
TO authenticated
USING (receiver_id = auth.uid())
WITH CHECK (receiver_id = auth.uid());

-- DISCUSSION THREADS POLICIES
CREATE POLICY "Authenticated users can view threads"
ON public.discussion_threads FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can create threads"
ON public.discussion_threads FOR INSERT
TO authenticated
WITH CHECK (created_by = auth.uid());

CREATE POLICY "Thread creators or moderators can update"
ON public.discussion_threads FOR UPDATE
TO authenticated
USING (created_by = auth.uid() OR public.can_moderate(auth.uid()))
WITH CHECK (created_by = auth.uid() OR public.can_moderate(auth.uid()));

CREATE POLICY "Moderators can delete threads"
ON public.discussion_threads FOR DELETE
TO authenticated
USING (public.can_moderate(auth.uid()));

-- DISCUSSION POSTS POLICIES
CREATE POLICY "Authenticated users can view posts"
ON public.discussion_posts FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can create posts"
ON public.discussion_posts FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Post authors or moderators can update"
ON public.discussion_posts FOR UPDATE
TO authenticated
USING (user_id = auth.uid() OR public.can_moderate(auth.uid()))
WITH CHECK (user_id = auth.uid() OR public.can_moderate(auth.uid()));

CREATE POLICY "Post authors or moderators can delete"
ON public.discussion_posts FOR DELETE
TO authenticated
USING (user_id = auth.uid() OR public.can_moderate(auth.uid()));

-- NOTIFICATIONS POLICIES
CREATE POLICY "Users can view their own notifications"
ON public.notifications FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Faculty/TO can create notifications"
ON public.notifications FOR INSERT
TO authenticated
WITH CHECK (public.can_moderate(auth.uid()));

CREATE POLICY "Users can mark their notifications as read"
ON public.notifications FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- GOOGLE DRIVE CONFIG POLICIES
CREATE POLICY "Faculty can view config"
ON public.google_drive_config FOR SELECT
TO authenticated
USING (public.is_faculty(auth.uid()));

CREATE POLICY "Faculty can manage config"
ON public.google_drive_config FOR ALL
TO authenticated
USING (public.is_faculty(auth.uid()))
WITH CHECK (public.is_faculty(auth.uid()));

-- BACKUP LOGS POLICIES
CREATE POLICY "Users can view their own backup logs"
ON public.backup_logs FOR SELECT
TO authenticated
USING (user_id = auth.uid() OR public.is_faculty(auth.uid()));

CREATE POLICY "Users can create backup logs"
ON public.backup_logs FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own backup logs"
ON public.backup_logs FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- SCHEDULED BACKUPS POLICIES
CREATE POLICY "Users can manage their own scheduled backups"
ON public.scheduled_backups FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- =============================================
-- 21. CREATE TRIGGERS
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Apply triggers to tables with updated_at
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cases_updated_at
    BEFORE UPDATE ON public.cases
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_quizzes_updated_at
    BEFORE UPDATE ON public.quizzes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_notes_updated_at
    BEFORE UPDATE ON public.notes
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_discussion_threads_updated_at
    BEFORE UPDATE ON public.discussion_threads
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_discussion_posts_updated_at
    BEFORE UPDATE ON public.discussion_posts
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_scheduled_backups_updated_at
    BEFORE UPDATE ON public.scheduled_backups
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Function to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, display_name)
    VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
    
    -- Insert default role (resident) - can be changed by faculty later
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, COALESCE((NEW.raw_user_meta_data->>'role')::app_role, 'resident'));
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- 22. CREATE STORAGE BUCKETS
-- =============================================

-- Case images bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('case-images', 'case-images', true);

-- Documents bucket (private)
INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', false);

-- Avatars bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);

-- =============================================
-- 23. STORAGE POLICIES
-- =============================================

-- Case images: anyone authenticated can view, case owners can upload
CREATE POLICY "Authenticated users can view case images"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'case-images');

CREATE POLICY "Authenticated users can upload case images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'case-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their case images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'case-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their case images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'case-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Documents: private per user
CREATE POLICY "Users can view their own documents"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload their own documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own documents"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own documents"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Avatars: public view, owner upload
CREATE POLICY "Anyone can view avatars"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);