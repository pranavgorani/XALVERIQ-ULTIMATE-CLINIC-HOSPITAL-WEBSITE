-- =============================================================================
-- XALVERIQ Clinic & Hospital — Production PostgreSQL / Supabase Schema
-- Includes RBAC roles, audit logs, versioned service/PTR/PTC rates,
-- pharmacy disclosures, appointment enquiry workflow, and RLS policies.
-- NOTE: Does NOT store patient medical records, diagnoses, or prescriptions.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Roles matching the XALVERIQ Admin RBAC Matrix
CREATE TYPE user_role AS ENUM (
  'super_admin',
  'hospital_admin',
  'receptionist',
  'content_editor',
  'department_manager',
  'rate_approver'
);

CREATE TYPE appointment_status AS ENUM (
  'pending_review',
  'contacted',
  'confirmed',
  'reschedule_requested',
  'cancelled',
  'completed'
);

CREATE TYPE stock_status AS ENUM (
  'available',
  'low_stock',
  'out_of_stock',
  'confirm_at_counter'
);

CREATE TABLE branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  phone TEXT NOT NULL,
  emergency_phone TEXT,
  whatsapp TEXT,
  email TEXT,
  maps_url TEXT,
  opening_hours TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE hospital_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  hospital_name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  is_demo_data BOOLEAN NOT NULL DEFAULT true,
  primary_phone TEXT NOT NULL,
  emergency_phone TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  city_state TEXT NOT NULL,
  opening_hours TEXT NOT NULL,
  maps_embed_url TEXT,
  pharmacy_licence_number TEXT,
  pharmacy_licence_type TEXT,
  pharmacy_licence_holder TEXT,
  pharmacist_name TEXT,
  pharmacist_registration TEXT,
  pharmacist_qualification TEXT,
  stock_last_reviewed_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role user_role NOT NULL DEFAULT 'receptionist',
  branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  name_hi TEXT,
  name_mr TEXT,
  category TEXT NOT NULL,
  short_description TEXT NOT NULL,
  description TEXT NOT NULL,
  services JSONB NOT NULL DEFAULT '[]'::jsonb,
  visiting_hours TEXT,
  contact_extension TEXT,
  image_url TEXT,
  body_region TEXT,
  is_verified_live BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE doctors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  department_id UUID NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  speciality TEXT NOT NULL,
  qualifications TEXT NOT NULL,
  registration_number TEXT,
  registration_verified BOOLEAN NOT NULL DEFAULT false,
  experience_years INTEGER,
  experience_verified BOOLEAN NOT NULL DEFAULT false,
  bio TEXT NOT NULL,
  languages TEXT[] NOT NULL DEFAULT ARRAY['English'],
  consultation_hours TEXT NOT NULL,
  available_days TEXT[] NOT NULL DEFAULT ARRAY['Mon','Tue','Wed','Thu','Fri','Sat'],
  consultation_fee_inr NUMERIC(10,2),
  fee_approved BOOLEAN NOT NULL DEFAULT false,
  photo_url TEXT,
  is_demo_profile BOOLEAN NOT NULL DEFAULT true,
  is_published BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  summary TEXT NOT NULL,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  floor_zone TEXT,
  image_url TEXT,
  availability_label TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE pharmacy_medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  dosage_form TEXT NOT NULL,
  composition TEXT NOT NULL,
  strength TEXT NOT NULL,
  category TEXT NOT NULL,
  manufacturer TEXT NOT NULL,
  pack_size TEXT NOT NULL,
  stock_status stock_status NOT NULL DEFAULT 'confirm_at_counter',
  mrp_inr NUMERIC(10,2),
  ptr_inr NUMERIC(10,2),
  ptc_inr NUMERIC(10,2),
  price_effective_date DATE,
  price_approved BOOLEAN NOT NULL DEFAULT false,
  requires_prescription_note BOOLEAN NOT NULL DEFAULT false,
  rack_label TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE service_rate_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_name TEXT NOT NULL,
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  amount_inr NUMERIC(10,2) NOT NULL,
  unit_basis TEXT NOT NULL DEFAULT 'per visit',
  status TEXT NOT NULL CHECK (status IN ('draft','approved','superseded')),
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  approved_by UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_number TEXT UNIQUE NOT NULL,
  idempotency_key TEXT UNIQUE,
  patient_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  department_name TEXT NOT NULL,
  doctor_id UUID REFERENCES doctors(id) ON DELETE SET NULL,
  doctor_name TEXT,
  preferred_date DATE NOT NULL,
  preferred_time TEXT NOT NULL,
  branch_name TEXT NOT NULL DEFAULT 'Main Campus (Demo)',
  reason_non_sensitive TEXT,
  consent_contact BOOLEAN NOT NULL DEFAULT false,
  consent_marketing BOOLEAN NOT NULL DEFAULT false,
  status appointment_status NOT NULL DEFAULT 'pending_review',
  staff_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_number TEXT UNIQUE NOT NULL,
  idempotency_key TEXT UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  consent_contact BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  question_hi TEXT,
  answer_hi TEXT,
  question_mr TEXT,
  answer_mr TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES admin_users(id) ON DELETE SET NULL,
  actor_email TEXT NOT NULL,
  actor_role user_role NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes for fast search and filtering
CREATE INDEX idx_doctors_dept ON doctors(department_id);
CREATE INDEX idx_medicines_name ON pharmacy_medicines USING gin(to_tsvector('english', name || ' ' || composition));
CREATE INDEX idx_appointments_status ON appointments(status, preferred_date);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);

-- Enable Row Level Security across all tables
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospital_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE pharmacy_medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_rate_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read-only policies (published, non-PII content only)
CREATE POLICY "Public read branches" ON branches FOR SELECT USING (is_active = true);
CREATE POLICY "Public read settings" ON hospital_settings FOR SELECT USING (true);
CREATE POLICY "Public read departments" ON departments FOR SELECT USING (is_published = true);
CREATE POLICY "Public read doctors" ON doctors FOR SELECT USING (is_published = true);
CREATE POLICY "Public read facilities" ON facilities FOR SELECT USING (is_published = true);
CREATE POLICY "Public read medicines" ON pharmacy_medicines FOR SELECT USING (true);
CREATE POLICY "Public read approved faqs" ON faqs FOR SELECT USING (is_approved = true);
CREATE POLICY "Public read approved rates" ON service_rate_versions FOR SELECT USING (status = 'approved');

-- Strictly lock down PII & admin tables to service_role / server-side API only
-- (anon cannot SELECT appointments, enquiries, admin_users, or audit_logs)
