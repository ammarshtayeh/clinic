-- Asnany: multi-specialty medical platform

ALTER TABLE clinics ADD COLUMN IF NOT EXISTS specialty TEXT NOT NULL DEFAULT 'dental';

CREATE INDEX IF NOT EXISTS idx_clinics_specialty ON clinics(specialty);

COMMENT ON COLUMN clinics.specialty IS 'Primary clinical specialty: dental | cosmetic | ophthalmology | ent | dermatology';
