-- Run in Supabase SQL Editor after the profile setup has been applied.
-- Public-directory sample entries are kept separate from authenticated alumni accounts.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS graduation_year integer,
  ADD COLUMN IF NOT EXISTS department text,
  ADD COLUMN IF NOT EXISTS current_company text,
  ADD COLUMN IF NOT EXISTS job_title text,
  ADD COLUMN IF NOT EXISTS industry text,
  ADD COLUMN IF NOT EXISTS skills text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS interests text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS location text,
  ADD COLUMN IF NOT EXISTS linkedin_profile text,
  ADD COLUMN IF NOT EXISTS is_mentor_available boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.alumni_demo_profiles (
  id uuid PRIMARY KEY,
  full_name text NOT NULL,
  graduation_year integer,
  department text,
  current_company text,
  job_title text,
  industry text,
  skills text[] NOT NULL DEFAULT '{}',
  location text,
  admission_year integer,
  bio text,
  is_mentor_available boolean NOT NULL DEFAULT true,
  is_demo boolean NOT NULL DEFAULT true,
  source_title text,
  source_url text,
  source_publication_year integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.alumni_demo_profiles
  ADD COLUMN IF NOT EXISTS admission_year integer,
  ADD COLUMN IF NOT EXISTS source_title text,
  ADD COLUMN IF NOT EXISTS source_url text,
  ADD COLUMN IF NOT EXISTS source_publication_year integer;

CREATE TABLE IF NOT EXISTS public.jobs (
  id uuid PRIMARY KEY,
  title text NOT NULL,
  company text NOT NULL,
  description text NOT NULL,
  location text,
  job_type text NOT NULL DEFAULT 'INTERNSHIP',
  required_skills text[] NOT NULL DEFAULT '{}',
  application_deadline date,
  is_active boolean NOT NULL DEFAULT true,
  is_demo boolean NOT NULL DEFAULT false,
  posted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.mentorship_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mentor_profile_id uuid NOT NULL,
  mentor_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  mentor_name text NOT NULL,
  learning_goals text NOT NULL,
  topics text[] NOT NULL DEFAULT '{}',
  availability text NOT NULL,
  message text,
  status text NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS one_pending_mentorship_request_per_student
  ON public.mentorship_requests (student_user_id, mentor_profile_id)
  WHERE status = 'PENDING';

CREATE INDEX IF NOT EXISTS mentorship_requests_mentor_idx
  ON public.mentorship_requests (mentor_user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.job_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  student_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  cover_note text NOT NULL,
  resume_url text,
  status text NOT NULL DEFAULT 'SUBMITTED'
    CHECK (status IN ('SUBMITTED', 'REVIEWING', 'ACCEPTED', 'REJECTED')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (job_id, student_user_id)
);

ALTER TABLE public.alumni_demo_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentorship_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Signed-in users can view demo alumni" ON public.alumni_demo_profiles;
CREATE POLICY "Signed-in users can view demo alumni" ON public.alumni_demo_profiles
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Signed-in users can view active jobs" ON public.jobs;
CREATE POLICY "Signed-in users can view active jobs" ON public.jobs
  FOR SELECT TO authenticated USING (is_active = true);

DROP POLICY IF EXISTS "Participants can view mentorship requests" ON public.mentorship_requests;
CREATE POLICY "Participants can view mentorship requests" ON public.mentorship_requests
  FOR SELECT TO authenticated USING (
    student_user_id = auth.uid()
    OR mentor_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'ADMIN'
    )
  );

DROP POLICY IF EXISTS "Students can create their own mentorship requests" ON public.mentorship_requests;
CREATE POLICY "Students can create their own mentorship requests" ON public.mentorship_requests
  FOR INSERT TO authenticated WITH CHECK (
    student_user_id = auth.uid()
    AND status = 'PENDING'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'STUDENT'
    )
    AND (
      (
        mentor_user_id IS NOT NULL
        AND mentor_profile_id = mentor_user_id
        AND EXISTS (
          SELECT 1 FROM public.profiles mentor
          WHERE mentor.id = mentor_user_id
            AND mentor.role = 'ALUMNI'
            AND mentor.is_mentor_available = true
        )
      )
      OR (
        mentor_user_id IS NULL
        AND EXISTS (
          SELECT 1 FROM public.alumni_demo_profiles demo
          WHERE demo.id = mentor_profile_id AND demo.is_mentor_available = true
        )
      )
    )
  );

DROP POLICY IF EXISTS "Mentors can update their incoming requests" ON public.mentorship_requests;
CREATE POLICY "Mentors can update their incoming requests" ON public.mentorship_requests
  FOR UPDATE TO authenticated
  USING (mentor_user_id = auth.uid())
  WITH CHECK (mentor_user_id = auth.uid());

DROP POLICY IF EXISTS "Students can view their own job applications" ON public.job_applications;
CREATE POLICY "Students can view their own job applications" ON public.job_applications
  FOR SELECT TO authenticated USING (
    student_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'ADMIN'
    )
  );

DROP POLICY IF EXISTS "Students can submit their own job applications" ON public.job_applications;
CREATE POLICY "Students can submit their own job applications" ON public.job_applications
  FOR INSERT TO authenticated WITH CHECK (
    student_user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'STUDENT'
    )
    AND EXISTS (
      SELECT 1 FROM public.jobs j
      WHERE j.id = job_id AND j.is_active = true
    )
  );

GRANT SELECT ON public.alumni_demo_profiles, public.jobs TO authenticated;
GRANT SELECT, INSERT ON public.mentorship_requests TO authenticated;
GRANT UPDATE (status) ON public.mentorship_requests TO authenticated;
GRANT SELECT, INSERT ON public.job_applications TO authenticated;

-- Small sample from SVVV's public Alumni Directory 2024.
-- Personal email addresses and phone numbers are intentionally omitted.
-- These entries are directory samples only; they are not connected to Auth accounts.
INSERT INTO public.alumni_demo_profiles
  (id, full_name, graduation_year, department, current_company, job_title, industry, skills, location, admission_year, bio, source_title, source_url, source_publication_year)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'Nidhi Jain', NULL, 'MBA / Management', NULL, 'HR Executive', NULL, '{}', 'Indore, India', 2011, NULL, 'SVVV Alumni Directory 2024', 'https://www.svvv.edu.in/assets/pdf/uploaded_files/Final_Confluence_Directory_2024.pdf', 2024),
  ('11111111-1111-4111-8111-111111111102', 'Pankaj Dandotiya', NULL, 'MBA / Management', 'HDFC Bank Ltd', NULL, NULL, '{}', 'Ashoknagar, India', 2011, NULL, 'SVVV Alumni Directory 2024', 'https://www.svvv.edu.in/assets/pdf/uploaded_files/Final_Confluence_Directory_2024.pdf', 2024),
  ('11111111-1111-4111-8111-111111111103', 'Pankaj Panchal', NULL, 'MBA / Management', 'Sarthak Singapore Group', 'Accountant', NULL, '{}', 'Indore, India', 2011, NULL, 'SVVV Alumni Directory 2024', 'https://www.svvv.edu.in/assets/pdf/uploaded_files/Final_Confluence_Directory_2024.pdf', 2024),
  ('11111111-1111-4111-8111-111111111104', 'Rahul Patel', NULL, 'MBA / Management', 'Prayag Polytech P Ltd', 'Area Sales Manager', NULL, '{}', 'Indore, India', 2011, NULL, 'SVVV Alumni Directory 2024', 'https://www.svvv.edu.in/assets/pdf/uploaded_files/Final_Confluence_Directory_2024.pdf', 2024),
  ('11111111-1111-4111-8111-111111111105', 'Ratnesh Maheshwari', NULL, 'MBA / Management', NULL, 'Financial Analyst', NULL, '{}', 'Indore, India', 2011, NULL, 'SVVV Alumni Directory 2024', 'https://www.svvv.edu.in/assets/pdf/uploaded_files/Final_Confluence_Directory_2024.pdf', 2024),
  ('11111111-1111-4111-8111-111111111106', 'Sanjeev Dhar Dwivedi', NULL, 'MBA / Management', 'IndusInd Bank Ltd', 'Acquisition Manager', NULL, '{}', 'Indore, India', 2011, NULL, 'SVVV Alumni Directory 2024', 'https://www.svvv.edu.in/assets/pdf/uploaded_files/Final_Confluence_Directory_2024.pdf', 2024),
  ('11111111-1111-4111-8111-111111111107', 'Saurabh Sikarwar', NULL, 'MBA / Management', 'Vodafone', 'Activation Officer', NULL, '{}', 'Shivpuri, India', 2011, NULL, 'SVVV Alumni Directory 2024', 'https://www.svvv.edu.in/assets/pdf/uploaded_files/Final_Confluence_Directory_2024.pdf', 2024),
  ('11111111-1111-4111-8111-111111111108', 'Utsava Singh Gour', NULL, 'MBA / Management', 'Elica India Pvt Ltd', 'Regional Sales Manager', NULL, '{}', 'Indore, India', 2011, NULL, 'SVVV Alumni Directory 2024', 'https://www.svvv.edu.in/assets/pdf/uploaded_files/Final_Confluence_Directory_2024.pdf', 2024)
ON CONFLICT (id) DO UPDATE SET
  full_name = EXCLUDED.full_name,
  graduation_year = EXCLUDED.graduation_year,
  department = EXCLUDED.department,
  current_company = EXCLUDED.current_company,
  job_title = EXCLUDED.job_title,
  industry = EXCLUDED.industry,
  skills = EXCLUDED.skills,
  location = EXCLUDED.location,
  admission_year = EXCLUDED.admission_year,
  bio = EXCLUDED.bio,
  is_mentor_available = true,
  is_demo = true,
  source_title = EXCLUDED.source_title,
  source_url = EXCLUDED.source_url,
  source_publication_year = EXCLUDED.source_publication_year;

-- Fictional sample roles keep the jobs page usable during development.
INSERT INTO public.jobs
  (id, title, company, description, location, job_type, required_skills, application_deadline, is_active, is_demo)
VALUES
  ('22222222-2222-4222-8222-222222222201', 'Software Engineering Intern', 'Northstar Labs', 'Work with a small product team to build and test web application features. Mentorship and a structured project plan are included.', 'Bengaluru / Hybrid', 'INTERNSHIP', ARRAY['JavaScript', 'React', 'Git'], '2027-03-31', true, true),
  ('22222222-2222-4222-8222-222222222202', 'Data Analyst Intern', 'BrightPath Finance', 'Support reporting and analysis projects. The role includes SQL queries, spreadsheet models, and presenting findings to the team.', 'Remote, India', 'INTERNSHIP', ARRAY['SQL', 'Excel', 'Communication'], '2027-02-28', true, true),
  ('22222222-2222-4222-8222-222222222203', 'Product Design Intern', 'Kindred Studio', 'Help research, prototype, and refine accessible product experiences with a cross-functional design team.', 'Pune / Hybrid', 'INTERNSHIP', ARRAY['Figma', 'Prototyping', 'User Research'], '2027-04-15', true, true)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  company = EXCLUDED.company,
  description = EXCLUDED.description,
  location = EXCLUDED.location,
  job_type = EXCLUDED.job_type,
  required_skills = EXCLUDED.required_skills,
  application_deadline = EXCLUDED.application_deadline,
  is_active = EXCLUDED.is_active,
  is_demo = EXCLUDED.is_demo;
