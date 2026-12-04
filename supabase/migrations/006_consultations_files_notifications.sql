-- Consultations, patient files, notifications, clinic settings

CREATE TABLE IF NOT EXISTS consultations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'final')),
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_consultations_clinic_patient ON consultations(clinic_id, patient_id);

CREATE TABLE IF NOT EXISTS patient_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'document',
  mime TEXT,
  size BIGINT DEFAULT 0,
  url TEXT,
  uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patient_files_clinic_patient ON patient_files(clinic_id, patient_id);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL DEFAULT 'general',
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(clinic_id, user_id, read);

CREATE TABLE IF NOT EXISTS clinic_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID NOT NULL UNIQUE REFERENCES clinics(id) ON DELETE CASCADE,
  working_hours JSONB NOT NULL DEFAULT '{}'::jsonb,
  rooms JSONB NOT NULL DEFAULT '[]'::jsonb,
  currency TEXT NOT NULL DEFAULT 'ILS',
  timezone TEXT NOT NULL DEFAULT 'Asia/Hebron',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinic_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY consultations_member_all ON consultations FOR ALL
  USING (clinic_id IN (SELECT clinic_id FROM clinic_members WHERE user_id = auth.uid() AND is_active))
  WITH CHECK (clinic_id IN (SELECT clinic_id FROM clinic_members WHERE user_id = auth.uid() AND is_active));

CREATE POLICY patient_files_member_all ON patient_files FOR ALL
  USING (clinic_id IN (SELECT clinic_id FROM clinic_members WHERE user_id = auth.uid() AND is_active))
  WITH CHECK (clinic_id IN (SELECT clinic_id FROM clinic_members WHERE user_id = auth.uid() AND is_active));

CREATE POLICY notifications_member_all ON notifications FOR ALL
  USING (clinic_id IN (SELECT clinic_id FROM clinic_members WHERE user_id = auth.uid() AND is_active))
  WITH CHECK (clinic_id IN (SELECT clinic_id FROM clinic_members WHERE user_id = auth.uid() AND is_active));

CREATE POLICY clinic_settings_member_all ON clinic_settings FOR ALL
  USING (clinic_id IN (SELECT clinic_id FROM clinic_members WHERE user_id = auth.uid() AND is_active))
  WITH CHECK (clinic_id IN (SELECT clinic_id FROM clinic_members WHERE user_id = auth.uid() AND is_active));
