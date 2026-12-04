-- Allow storing React Advanced Odontogram JSON payloads on clinical_records
ALTER TABLE clinical_records DROP CONSTRAINT IF EXISTS clinical_records_kind_check;
ALTER TABLE clinical_records
  ADD CONSTRAINT clinical_records_kind_check
  CHECK (kind IN ('cosmetic_plan', 'eye_exam', 'ent_exam', 'derm_map', 'odontogram'));

COMMENT ON TABLE clinical_records IS 'Specialty clinical exam charts (cosmetic, eye, ENT, derm, odontogram)';
