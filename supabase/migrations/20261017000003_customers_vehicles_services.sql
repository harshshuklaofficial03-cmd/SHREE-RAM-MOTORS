-- ============================================================
-- Migration 003: Customers, vehicles, service catalog
-- ============================================================

-- ── Customers ──────────────────────────────────────────────
-- Extended customer data beyond user_profiles.
-- A customer is a user_profile with role = 'customer'.
CREATE TABLE public.customers (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_profile_id UUID UNIQUE NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  branch_id       UUID REFERENCES public.business_profile(branch_id),
  address_line1   TEXT,
  address_line2   TEXT,
  city            TEXT,
  state           TEXT,
  pincode         TEXT,
  date_of_birth   DATE,
  notes           TEXT,                    -- Internal staff notes
  total_visits    INTEGER NOT NULL DEFAULT 0,
  total_spent     BIGINT NOT NULL DEFAULT 0,  -- paise
  is_vip          BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_customers_user_profile ON public.customers(user_profile_id);
CREATE INDEX idx_customers_branch ON public.customers(branch_id);

CREATE TRIGGER trg_customers_updated
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Vehicles ───────────────────────────────────────────────
CREATE TABLE public.vehicles (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id           UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  branch_id             UUID REFERENCES public.business_profile(branch_id),
  registration_number   TEXT NOT NULL,
  make                  TEXT NOT NULL,
  model                 TEXT NOT NULL,
  year                  INTEGER NOT NULL CHECK (year >= 1950 AND year <= 2100),
  fuel_type             TEXT NOT NULL DEFAULT 'petrol'
                        CHECK (fuel_type IN ('petrol', 'diesel', 'cng', 'electric', 'hybrid')),
  vin                   TEXT,
  color                 TEXT,
  engine_number         TEXT,
  chassis_number        TEXT,
  insurance_provider    TEXT,
  insurance_expiry      DATE,
  odometer_km           INTEGER,
  is_active             BOOLEAN NOT NULL DEFAULT true,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (branch_id, registration_number)
);

CREATE INDEX idx_vehicles_customer ON public.vehicles(customer_id);
CREATE INDEX idx_vehicles_registration ON public.vehicles(registration_number);
CREATE INDEX idx_vehicles_branch ON public.vehicles(branch_id);

CREATE TRIGGER trg_vehicles_updated
  BEFORE UPDATE ON public.vehicles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Service Catalog ────────────────────────────────────────
CREATE TABLE public.service_types (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id       UUID REFERENCES public.business_profile(branch_id),
  name            TEXT NOT NULL,
  description     TEXT,
  category        TEXT NOT NULL DEFAULT 'general_service'
                  CHECK (category IN (
                    'general_service', 'engine', 'transmission', 'brakes',
                    'electrical', 'body_work', 'ac', 'tyres', 'suspension',
                    'diagnostics', 'other'
                  )),
  base_price      BIGINT NOT NULL DEFAULT 0,     -- paise
  estimated_hours NUMERIC(5,2) NOT NULL DEFAULT 1.0,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_service_types_category ON public.service_types(category);
CREATE INDEX idx_service_types_branch ON public.service_types(branch_id);
CREATE INDEX idx_service_types_active ON public.service_types(is_active) WHERE is_active = true;

CREATE TRIGGER trg_service_types_updated
  BEFORE UPDATE ON public.service_types
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
