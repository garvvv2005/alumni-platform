-- Run in Supabase SQL Editor after schema_profile_repair.sql and
-- schema_student_features.sql. Adds real alumni review states and allows
-- authenticated alumni/faculty accounts to publish opportunities.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS verification_status text NOT NULL DEFAULT 'NOT_REQUIRED';

UPDATE public.profiles
SET verification_status = CASE
  WHEN role = 'ALUMNI' THEN 'PENDING'
  ELSE 'NOT_REQUIRED'
END
WHERE verification_status IS NULL
   OR (role = 'ALUMNI' AND verification_status = 'NOT_REQUIRED')
   OR (role <> 'ALUMNI' AND verification_status <> 'NOT_REQUIRED');

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_verification_status_check;
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_verification_status_check
  CHECK (verification_status IN ('NOT_REQUIRED', 'PENDING', 'VERIFIED', 'REJECTED'));

CREATE OR REPLACE FUNCTION public.set_alumni_verification_status()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  IF NEW.role = 'ALUMNI' AND NEW.verification_status = 'NOT_REQUIRED' THEN
    NEW.verification_status := 'PENDING';
  ELSIF NEW.role <> 'ALUMNI' THEN
    NEW.verification_status := 'NOT_REQUIRED';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_alumni_verification_status ON public.profiles;
CREATE TRIGGER set_alumni_verification_status
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_alumni_verification_status();

GRANT UPDATE (verification_status) ON public.profiles TO authenticated;

ALTER TABLE public.jobs
  ALTER COLUMN id SET DEFAULT gen_random_uuid(),
  ADD COLUMN IF NOT EXISTS posted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false;

DROP POLICY IF EXISTS "Alumni and faculty can publish jobs" ON public.jobs;
CREATE POLICY "Alumni and faculty can publish jobs" ON public.jobs
  FOR INSERT TO authenticated
  WITH CHECK (
    posted_by = auth.uid()
    AND is_demo = false
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role IN ('ALUMNI', 'FACULTY')
    )
  );

GRANT INSERT ON public.jobs TO authenticated;
