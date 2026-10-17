-- ============================================================
-- Migration 001: Extensions, helper functions, enum types
-- Shree Ram Motors — Workshop Management Platform
-- ============================================================

-- UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
-- Full-text search (for customer/vehicle lookup)
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ── Reusable function: auto-update updated_at ──────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ── Helper: get current user's role from user_profiles ─────
-- Used by RLS policies. Returns NULL for anonymous/unauthenticated.
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM public.user_profiles
  WHERE auth_id = auth.uid()
  LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ── Helper: get current user's profile id ──────────────────
CREATE OR REPLACE FUNCTION public.get_my_profile_id()
RETURNS UUID AS $$
  SELECT id FROM public.user_profiles
  WHERE auth_id = auth.uid()
  LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ── Helper: check if current user is staff (owner or supervisor)
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE auth_id = auth.uid()
      AND role IN ('owner', 'supervisor')
      AND is_active = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ── Helper: check if current user is owner ─────────────────
CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE auth_id = auth.uid()
      AND role = 'owner'
      AND is_active = true
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ── Enum types ─────────────────────────────────────────────
-- Using CHECK constraints on TEXT columns instead of PostgreSQL
-- ENUM types for easier migration and Supabase compatibility.
-- Valid values are enforced at the column level via CHECK constraints.

COMMENT ON FUNCTION public.set_updated_at IS
  'Trigger function to auto-set updated_at on row modification';
COMMENT ON FUNCTION public.get_my_role IS
  'RLS helper: returns the role of the currently authenticated user';
COMMENT ON FUNCTION public.get_my_profile_id IS
  'RLS helper: returns the profile UUID of the currently authenticated user';
COMMENT ON FUNCTION public.is_staff IS
  'RLS helper: true if the current user is an active owner or supervisor';
COMMENT ON FUNCTION public.is_owner IS
  'RLS helper: true if the current user is an active owner';
