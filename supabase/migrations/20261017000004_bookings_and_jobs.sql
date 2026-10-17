-- ============================================================
-- Migration 004: Bookings, job cards, job status history
-- ============================================================

-- ── Bookings ───────────────────────────────────────────────
CREATE TABLE public.bookings (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id           UUID REFERENCES public.business_profile(branch_id),
  customer_id         UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  vehicle_id          UUID NOT NULL REFERENCES public.vehicles(id) ON DELETE CASCADE,
  service_type_id     UUID NOT NULL REFERENCES public.service_types(id),
  status              TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  preferred_date      DATE NOT NULL,
  preferred_time_slot TEXT,
  notes               TEXT,
  cancellation_reason TEXT,
  confirmed_by        UUID REFERENCES public.user_profiles(id),
  confirmed_at        TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_bookings_customer ON public.bookings(customer_id);
CREATE INDEX idx_bookings_vehicle ON public.bookings(vehicle_id);
CREATE INDEX idx_bookings_status ON public.bookings(status);
CREATE INDEX idx_bookings_date ON public.bookings(preferred_date);
CREATE INDEX idx_bookings_branch ON public.bookings(branch_id);

CREATE TRIGGER trg_bookings_updated
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Job Cards ──────────────────────────────────────────────
-- Created by supervisor from a booking or walk-in.
-- Progress is updated by the supervisor (no mechanic accounts).
CREATE TABLE public.job_cards (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  branch_id               UUID REFERENCES public.business_profile(branch_id),
  job_number              TEXT NOT NULL,              -- Human-readable: JC-2026-0001
  booking_id              UUID REFERENCES public.bookings(id),
  vehicle_id              UUID NOT NULL REFERENCES public.vehicles(id),
  customer_id             UUID NOT NULL REFERENCES public.customers(id),
  assigned_supervisor_id  UUID NOT NULL REFERENCES public.user_profiles(id),
  status                  TEXT NOT NULL DEFAULT 'created'
                          CHECK (status IN (
                            'created', 'diagnosis', 'waiting_for_parts',
                            'in_progress', 'quality_check', 'completed', 'delivered'
                          )),
  priority                TEXT NOT NULL DEFAULT 'normal'
                          CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  diagnosis_notes         TEXT,
  work_performed          TEXT,
  customer_complaints     TEXT,
  estimated_completion    TIMESTAMPTZ,
  actual_completion       TIMESTAMPTZ,
  odometer_in             INTEGER,
  odometer_out            INTEGER,
  fuel_level_in           TEXT CHECK (fuel_level_in IN ('empty', 'quarter', 'half', 'three_quarter', 'full')),
  fuel_level_out          TEXT CHECK (fuel_level_out IN ('empty', 'quarter', 'half', 'three_quarter', 'full')),
  photos                  JSONB DEFAULT '[]',         -- Array of storage URLs
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (branch_id, job_number)
);

CREATE INDEX idx_job_cards_booking ON public.job_cards(booking_id);
CREATE INDEX idx_job_cards_vehicle ON public.job_cards(vehicle_id);
CREATE INDEX idx_job_cards_customer ON public.job_cards(customer_id);
CREATE INDEX idx_job_cards_supervisor ON public.job_cards(assigned_supervisor_id);
CREATE INDEX idx_job_cards_status ON public.job_cards(status);
CREATE INDEX idx_job_cards_branch ON public.job_cards(branch_id);

CREATE TRIGGER trg_job_cards_updated
  BEFORE UPDATE ON public.job_cards
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ── Job Number Sequence ────────────────────────────────────
-- Generates sequential human-readable job numbers per year.
CREATE SEQUENCE IF NOT EXISTS job_card_seq START 1;

CREATE OR REPLACE FUNCTION public.generate_job_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.job_number := 'JC-' || EXTRACT(YEAR FROM NOW())::TEXT || '-' ||
                    LPAD(NEXTVAL('job_card_seq')::TEXT, 4, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_job_cards_number
  BEFORE INSERT ON public.job_cards
  FOR EACH ROW
  WHEN (NEW.job_number IS NULL OR NEW.job_number = '')
  EXECUTE FUNCTION public.generate_job_number();

-- ── Job Status History ─────────────────────────────────────
-- Immutable audit trail of every status transition.
CREATE TABLE public.job_status_history (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_card_id   UUID NOT NULL REFERENCES public.job_cards(id) ON DELETE CASCADE,
  from_status   TEXT,
  to_status     TEXT NOT NULL,
  changed_by    UUID NOT NULL REFERENCES public.user_profiles(id),
  notes         TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_job_status_history_job ON public.job_status_history(job_card_id);
CREATE INDEX idx_job_status_history_created ON public.job_status_history(created_at);

-- Auto-log status changes
CREATE OR REPLACE FUNCTION public.log_job_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.job_status_history (job_card_id, from_status, to_status, changed_by)
    VALUES (NEW.id, OLD.status, NEW.status, (
      SELECT id FROM public.user_profiles WHERE auth_id = auth.uid() LIMIT 1
    ));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_job_cards_status_log
  AFTER UPDATE ON public.job_cards
  FOR EACH ROW EXECUTE FUNCTION public.log_job_status_change();

COMMENT ON TABLE public.job_cards IS
  'Workshop job cards. Status updated by supervisor only — no mechanic accounts.';
COMMENT ON TABLE public.job_status_history IS
  'Immutable audit trail of job card status transitions.';
