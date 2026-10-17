-- ============================================================
-- Migration 002: Business settings, user profiles, roles
-- ============================================================

-- ── Business Profile ───────────────────────────────────────
-- Single-row table for workshop identity and configuration.
-- branch_id scopes for future multi-branch support.
CREATE TABLE public.business_profile (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id     UUID UNIQUE DEFAULT uuid_generate_v4(),
  name          TEXT NOT NULL DEFAULT 'Shree Ram Motors',
  tagline       TEXT DEFAULT 'Premium Automotive Care',
  phone         TEXT,
  email         TEXT,
  address_line1 TEXT,
  address_line2 TEXT,
  city          TEXT,
  state         TEXT,
  pincode       TEXT,
  gstin         TEXT,               -- GST identification number
  logo_url      TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_business_profile_updated
  BEFORE UPDATE ON public.business_profile
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Business Settings ──────────────────────────────────────
-- Key-value store for configurable business parameters.
CREATE TABLE public.business_settings (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id     UUID REFERENCES public.business_profile(branch_id) ON DELETE CASCADE,
  key           TEXT NOT NULL,
  value         JSONB NOT NULL DEFAULT '{}',
  description   TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (branch_id, key)
);

CREATE TRIGGER trg_business_settings_updated
  BEFORE UPDATE ON public.business_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── User Profiles ──────────────────────────────────────────
-- Central user table linked to Supabase Auth via auth_id.
-- role is TEXT with CHECK constraint (not ENUM type) for flexibility.
-- NO mechanic role exists. Only: customer, supervisor, owner.
CREATE TABLE public.user_profiles (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_id       UUID UNIQUE NOT NULL,  -- References auth.users(id)
  branch_id     UUID REFERENCES public.business_profile(branch_id),
  role          TEXT NOT NULL DEFAULT 'customer'
                CHECK (role IN ('customer', 'supervisor', 'owner')),
  full_name     TEXT NOT NULL,
  email         TEXT,
  phone         TEXT NOT NULL,
  avatar_url    TEXT,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_profiles_auth_id ON public.user_profiles(auth_id);
CREATE INDEX idx_user_profiles_role ON public.user_profiles(role);
CREATE INDEX idx_user_profiles_phone ON public.user_profiles(phone);
CREATE INDEX idx_user_profiles_branch ON public.user_profiles(branch_id);

CREATE TRIGGER trg_user_profiles_updated
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

COMMENT ON TABLE public.user_profiles IS
  'Central user table. Roles: customer, supervisor, owner. NO mechanic role.';
COMMENT ON COLUMN public.user_profiles.auth_id IS
  'Foreign key to Supabase auth.users(id). Set on registration.';
COMMENT ON COLUMN public.user_profiles.branch_id IS
  'Scopes user to a branch for future multi-branch support.';
