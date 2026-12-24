-- Phase 1: Profiles, Roles, and RLS Setup

-- Create custom types
CREATE TYPE user_role AS ENUM ('ADMIN', 'ALUMNI', 'STUDENT', 'FACULTY');

-- Create profiles table (extends auth.users)
CREATE TABLE public.profiles (
  id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  profile_photo text,
  phone text,
  city text,
  country text,
  role user_role NOT NULL DEFAULT 'STUDENT',
  bio text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT profiles_pkey PRIMARY KEY (id)
);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_modified_column() 
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW; 
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_modtime 
BEFORE UPDATE ON profiles 
FOR EACH ROW EXECUTE PROCEDURE update_modified_column();

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
-- 1. Users can read their own profile
CREATE POLICY "Users can read own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- 2. Users can update their own profile
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- 3. Authenticated users can read all profiles (Required for search/alumni directory)
CREATE POLICY "Authenticated users can read all profiles" ON public.profiles
  FOR SELECT USING (auth.role() = 'authenticated');

-- 4. Admins can update all profiles
CREATE POLICY "Admins can update all profiles" ON public.profiles
  FOR UPDATE USING (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'ADMIN'
  );

-- Trigger to create profile when user signs up in auth.users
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

-- Prevent a user from promoting their own profile by changing its role.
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

CREATE TRIGGER prevent_self_role_change
  BEFORE UPDATE OF role ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_self_role_change();
