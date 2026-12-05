-- Optional tenancy flag for future lab/medical-center orgs.
-- Additive only: does not alter dental specialty behavior.

ALTER TABLE clinics
  ADD COLUMN IF NOT EXISTS facility_type TEXT NOT NULL DEFAULT 'clinic'
  CHECK (facility_type IN ('clinic', 'laboratory', 'medical_center'));

COMMENT ON COLUMN clinics.facility_type IS
  'Product facility: clinic (existing specialties) | laboratory | medical_center. Dental specialty registry remains unchanged.';
