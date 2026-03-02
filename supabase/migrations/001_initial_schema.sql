-- Appointments
CREATE TABLE appointments (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  phone       TEXT        NOT NULL,
  client_name TEXT        NOT NULL,
  date        DATE        NOT NULL,
  time_slot   TIME        NOT NULL,
  status      TEXT        NOT NULL DEFAULT 'confirmed'
                          CHECK (status IN ('confirmed', 'cancelled')),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Prevent double-booking: only one confirmed appointment per date+slot
CREATE UNIQUE INDEX idx_appointments_no_double_booking
  ON appointments (date, time_slot)
  WHERE status = 'confirmed';

CREATE INDEX idx_appointments_date ON appointments (date);

-- Blocked days (admin-managed days off)
CREATE TABLE blocked_days (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  date       DATE        NOT NULL UNIQUE,
  reason     TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- OTP codes (written/read only by edge functions via service role)
CREATE TABLE otp_codes (
  id         UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  phone      TEXT        NOT NULL,
  code       TEXT        NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used       BOOLEAN     DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_otp_phone ON otp_codes (phone);

-- ─── Row Level Security ───────────────────────────────────────────────────────

ALTER TABLE appointments  ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_days  ENABLE ROW LEVEL SECURITY;
ALTER TABLE otp_codes     ENABLE ROW LEVEL SECURITY;

-- appointments: anon can only read confirmed slots (for availability display)
CREATE POLICY "anon_read_confirmed" ON appointments
  FOR SELECT TO anon
  USING (status = 'confirmed');

-- appointments: authenticated admin can read everything
CREATE POLICY "admin_read_all" ON appointments
  FOR SELECT TO authenticated
  USING (true);

-- appointments: authenticated admin can cancel (update status)
CREATE POLICY "admin_update" ON appointments
  FOR UPDATE TO authenticated
  USING (true);

-- appointments: no direct INSERT from client — all bookings go through
--   the create-booking edge function which uses the service role key.

-- blocked_days: anyone can read (needed for calendar display)
CREATE POLICY "public_read_blocked" ON blocked_days
  FOR SELECT USING (true);

-- blocked_days: only admin can insert / delete
CREATE POLICY "admin_manage_blocked" ON blocked_days
  FOR ALL TO authenticated
  USING (true);

-- otp_codes: no client access — service role only (edge functions bypass RLS)
