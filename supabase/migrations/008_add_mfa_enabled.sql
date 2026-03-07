-- Add mfa_enabled flag to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS mfa_enabled boolean DEFAULT false;
