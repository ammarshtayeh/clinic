-- Optional demo seed after migrations 001–005 (run in Supabase SQL editor).
-- Creates one demo clinic per specialty with procedures.
-- Requires: at least one auth user who will own clinics (replace OWNER_UUID).

-- Example (replace before running):
-- \set owner_uuid '00000000-0000-0000-0000-000000000000'

-- This file documents expected specialty values and procedure catalogs.
-- Prefer provisioning via Platform Admin UI which seeds procedures from lib/specialties/registry.ts.

-- Specialty codes:
--   dental | cosmetic | ophthalmology | ent | dermatology

UPDATE clinics SET specialty = 'dental' WHERE specialty IS NULL OR specialty = '';
