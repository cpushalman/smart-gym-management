CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin', 'trainer', 'receptionist', 'member');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE member_status AS ENUM ('trial', 'active', 'frozen', 'expired', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE membership_status AS ENUM ('active', 'expired', 'cancelled', 'pending', 'frozen');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE booking_status AS ENUM ('booked', 'attended', 'cancelled', 'no_show', 'waitlisted');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE equipment_status AS ENUM ('available', 'in_use', 'maintenance', 'retired');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name varchar(120) NOT NULL,
  email varchar(180) NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role user_role NOT NULL DEFAULT 'member',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  member_code varchar(30) NOT NULL UNIQUE,
  phone varchar(30) NOT NULL,
  emergency_contact varchar(160),
  dob date,
  gender varchar(30),
  address text,
  photo_url text,
  health_notes text,
  status member_status NOT NULL DEFAULT 'trial',
  joined_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS membership_plans (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name varchar(120) NOT NULL,
  duration_type varchar(30) NOT NULL CHECK (duration_type IN ('monthly', 'quarterly', 'annual', 'class_pack', 'custom')),
  duration_days int NOT NULL CHECK (duration_days > 0),
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  max_classes int,
  benefits text,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS member_memberships (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES membership_plans(id),
  start_date date NOT NULL,
  end_date date NOT NULL,
  status membership_status NOT NULL DEFAULT 'pending',
  auto_renew boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date)
);

CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  membership_id uuid NOT NULL REFERENCES member_memberships(id) ON DELETE CASCADE,
  invoice_number varchar(40) NOT NULL UNIQUE,
  subtotal numeric(10,2) NOT NULL CHECK (subtotal >= 0),
  discount numeric(10,2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
  tax numeric(10,2) NOT NULL DEFAULT 0 CHECK (tax >= 0),
  total numeric(10,2) NOT NULL CHECK (total >= 0),
  due_date date NOT NULL,
  status varchar(30) NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'paid', 'overdue', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  membership_id uuid NOT NULL REFERENCES member_memberships(id) ON DELETE CASCADE,
  invoice_id uuid REFERENCES invoices(id) ON DELETE SET NULL,
  amount numeric(10,2) NOT NULL CHECK (amount >= 0),
  method varchar(30) NOT NULL CHECK (method IN ('cash', 'card', 'upi', 'bank_transfer', 'online')),
  status payment_status NOT NULL DEFAULT 'pending',
  transaction_ref varchar(120),
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trainers (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  specializations text NOT NULL,
  bio text,
  phone varchar(30) NOT NULL,
  hourly_rate numeric(10,2),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trainer_member_assignments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  trainer_id uuid NOT NULL REFERENCES trainers(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  goal text,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  active boolean NOT NULL DEFAULT true,
  UNIQUE (trainer_id, member_id, active)
);

CREATE TABLE IF NOT EXISTS gym_classes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  trainer_id uuid NOT NULL REFERENCES trainers(id) ON DELETE RESTRICT,
  name varchar(140) NOT NULL,
  description text,
  capacity int NOT NULL CHECK (capacity > 0),
  room varchar(80) NOT NULL,
  scheduled_at timestamptz NOT NULL,
  duration_min int NOT NULL CHECK (duration_min > 0),
  recurring boolean NOT NULL DEFAULT false,
  recurrence_rule varchar(120),
  status varchar(30) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'cancelled', 'completed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS class_bookings (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id uuid NOT NULL REFERENCES gym_classes(id) ON DELETE CASCADE,
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  status booking_status NOT NULL DEFAULT 'booked',
  waitlist_position int,
  booked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (class_id, member_id)
);

CREATE TABLE IF NOT EXISTS attendance (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  check_in timestamptz NOT NULL DEFAULT now(),
  check_out timestamptz,
  method varchar(30) NOT NULL CHECK (method IN ('manual', 'qr', 'biometric', 'rfid', 'kiosk')),
  device_id varchar(80),
  notes text,
  CHECK (check_out IS NULL OR check_out >= check_in)
);

CREATE TABLE IF NOT EXISTS equipment (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name varchar(140) NOT NULL,
  category varchar(80) NOT NULL,
  status equipment_status NOT NULL DEFAULT 'available',
  location varchar(80),
  serial_number varchar(100) UNIQUE,
  qr_code varchar(120) UNIQUE,
  purchased_at date,
  last_maintained date,
  next_maintenance_due date,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS maintenance_logs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  equipment_id uuid NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  description text NOT NULL,
  performed_by uuid REFERENCES users(id) ON DELETE SET NULL,
  performed_at timestamptz NOT NULL DEFAULT now(),
  cost numeric(10,2) NOT NULL DEFAULT 0 CHECK (cost >= 0),
  next_service_date date
);

CREATE TABLE IF NOT EXISTS workout_plans (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  trainer_id uuid NOT NULL REFERENCES trainers(id) ON DELETE RESTRICT,
  title varchar(140) NOT NULL,
  objective varchar(180),
  description text,
  start_date date NOT NULL,
  end_date date,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS workout_plan_items (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  workout_plan_id uuid NOT NULL REFERENCES workout_plans(id) ON DELETE CASCADE,
  day_label varchar(40) NOT NULL,
  exercise_name varchar(140) NOT NULL,
  sets int,
  reps varchar(40),
  rest_seconds int,
  notes text
);

CREATE TABLE IF NOT EXISTS diet_plans (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  trainer_id uuid NOT NULL REFERENCES trainers(id) ON DELETE RESTRICT,
  title varchar(140) NOT NULL,
  goal varchar(180),
  calories_target int,
  protein_g int,
  carbs_g int,
  fat_g int,
  details text,
  created_at date NOT NULL DEFAULT current_date,
  active boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type varchar(60) NOT NULL,
  message text NOT NULL,
  read boolean NOT NULL DEFAULT false,
  sent_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_members_status ON members(status);
CREATE INDEX IF NOT EXISTS idx_member_memberships_member ON member_memberships(member_id);
CREATE INDEX IF NOT EXISTS idx_member_memberships_dates ON member_memberships(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_payments_paid_at ON payments(paid_at);
CREATE INDEX IF NOT EXISTS idx_classes_scheduled_at ON gym_classes(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_bookings_class_status ON class_bookings(class_id, status);
CREATE INDEX IF NOT EXISTS idx_attendance_check_in ON attendance(check_in);
CREATE INDEX IF NOT EXISTS idx_equipment_status ON equipment(status);

CREATE OR REPLACE VIEW active_membership_view AS
SELECT
  mm.id AS membership_id,
  m.id AS member_id,
  u.name AS member_name,
  mp.name AS plan_name,
  mm.start_date,
  mm.end_date,
  mm.status,
  mp.price
FROM member_memberships mm
JOIN members m ON m.id = mm.member_id
LEFT JOIN users u ON u.id = m.user_id
JOIN membership_plans mp ON mp.id = mm.plan_id
WHERE mm.status = 'active';

CREATE OR REPLACE VIEW dashboard_summary_view AS
SELECT
  (SELECT count(*) FROM members WHERE status = 'active') AS active_members,
  (SELECT count(*) FROM trainers WHERE active = true) AS active_trainers,
  (SELECT count(*) FROM attendance WHERE check_in::date = current_date) AS checkins_today,
  (SELECT coalesce(sum(amount), 0) FROM payments WHERE status = 'paid' AND paid_at >= date_trunc('month', now())) AS revenue_this_month,
  (SELECT count(*) FROM gym_classes WHERE scheduled_at::date = current_date AND status = 'scheduled') AS classes_today,
  (SELECT count(*) FROM equipment WHERE status = 'maintenance') AS equipment_in_maintenance;

