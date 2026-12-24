-- Run this in the Supabase SQL Editor. It can bootstrap the profile schema,
-- repair the signup trigger, and backfill existing accounts.

DO $$
BEGIN
  CREATE TYPE public.user_role AS ENUM ('ADMIN', 'ALUMNI', 'STUDENT', 'FACULTY');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END;
$$;

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  profile_photo text,
  phone text,
  city text,
  country text,
  role public.user_role NOT NULL DEFAULT 'STUDENT',
  bio text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT profiles_pkey PRIMARY KEY (id)
);

-- Ensure the columns required by auth and the profile pages exist.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS full_name text,
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS profile_photo text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS role public.user_role DEFAULT 'STUDENT',
  ADD COLUMN IF NOT EXISTS bio text,
  ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT timezone('utc', now()),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT timezone('utc', now());

UPDATE public.profiles SET id = user_id WHERE id IS NULL AND user_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS profiles_id_unique_idx ON public.profiles (id);
ALTER TABLE public.profiles ALTER COLUMN id SET NOT NULL;

-- If an earlier manual setup created role as text, normalize it to the enum.
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;
DROP TRIGGER IF EXISTS prevent_self_role_change ON public.profiles;
ALTER TABLE public.profiles ALTER COLUMN role DROP DEFAULT;
ALTER TABLE public.profiles
  ALTER COLUMN role TYPE public.user_role
  USING CASE upper(coalesce(role::text, 'STUDENT'))
    WHEN 'ADMIN' THEN 'ADMIN'::public.user_role
    WHEN 'ALUMNI' THEN 'ALUMNI'::public.user_role
    WHEN 'FACULTY' THEN 'FACULTY'::public.user_role
    ELSE 'STUDENT'::public.user_role
  END;
ALTER TABLE public.profiles ALTER COLUMN role SET DEFAULT 'STUDENT'::public.user_role;
ALTER TABLE public.profiles ALTER COLUMN role SET NOT NULL;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Authenticated users can read all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.profiles;

CREATE POLICY "Users can read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Authenticated users can read all profiles" ON public.profiles
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can update all profiles" ON public.profiles
  FOR UPDATE USING (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'ADMIN'
  );
GRANT SELECT, UPDATE ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  requested_role text;
  profile_role public.user_role := 'STUDENT';
BEGIN
  requested_role := upper(coalesce(new.raw_user_meta_data ->> 'role', 'STUDENT'));

  -- Public metadata cannot create an admin. Only trusted app_metadata can.
  IF new.raw_app_meta_data ->> 'role' = 'ADMIN' THEN
    profile_role := 'ADMIN'::public.user_role;
  ELSIF requested_role = 'ALUMNI' THEN
    profile_role := 'ALUMNI'::public.user_role;
  ELSIF requested_role = 'FACULTY' THEN
    profile_role := 'FACULTY'::public.user_role;
  END IF;

  INSERT INTO public.profiles (id, user_id, full_name, email, role)
  VALUES (
    new.id,
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), new.email, 'SVVV User'),
    coalesce(new.email, ''),
    profile_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Restore profile rows for existing accounts created before the trigger worked.
-- ADMIN roles are copied only from Supabase-managed app_metadata, which users
-- cannot edit themselves. Other roles come from the selected signup account type.
INSERT INTO public.profiles (id, user_id, full_name, email, role)
SELECT
  users.id,
  users.id,
  coalesce(nullif(users.raw_user_meta_data ->> 'full_name', ''), users.email, 'SVVV User'),
  coalesce(users.email, ''),
  CASE
    WHEN users.raw_app_meta_data ->> 'role' = 'ADMIN' THEN 'ADMIN'::public.user_role
    WHEN upper(coalesce(users.raw_user_meta_data ->> 'role', 'STUDENT')) = 'ALUMNI' THEN 'ALUMNI'::public.user_role
    WHEN upper(coalesce(users.raw_user_meta_data ->> 'role', 'STUDENT')) = 'FACULTY' THEN 'FACULTY'::public.user_role
    ELSE 'STUDENT'::public.user_role
  END
FROM auth.users AS users
LEFT JOIN public.profiles AS profiles ON profiles.id = users.id
WHERE profiles.id IS NULL
  AND (
    upper(coalesce(users.raw_user_meta_data ->> 'role', 'STUDENT')) <> 'ADMIN'
    OR users.raw_app_meta_data ->> 'role' = 'ADMIN'
  );

-- Prevent users from changing their own role through the existing profile UPDATE policy.
CREATE OR REPLACE FUNCTION public.prevent_self_role_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() = old.id AND new.role IS DISTINCT FROM old.role THEN
    RAISE EXCEPTION 'Users cannot change their own account role';
  END IF;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS prevent_self_role_change ON public.profiles;
CREATE TRIGGER prevent_self_role_change
  BEFORE UPDATE OF role ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_self_role_change();
