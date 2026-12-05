import type {
  Appointment, Clinic, ClinicMember, Invoice, InvoiceItem,
  Patient, Procedure, Profile, Treatment, ToothRecord, Payment,
  Prescription, PlanTier, SubscriptionStatus, SpecialtyCode,
} from "@/lib/types/database";
import { PLANS } from "@/lib/types/database";
import { getSpecialty } from "@/lib/specialties/registry";
import { toothRecordsToStatusPayload } from "@/lib/dental/odontogram-bridge";

export const CLINIC_ID = "clinic-demo-001";
export const OWNER_ID = "user-owner-001";
export const DOCTOR_ID = "user-doctor-001";
/** Platform system manager — NOT tied to any clinic. Sells subscriptions/seats to clinics. */
export const ADMIN_ID = "user-admin-001";

export const COSMETIC_OWNER_ID = "user-cosmetic-001";
export const EYES_OWNER_ID = "user-eyes-001";
export const ENT_OWNER_ID = "user-ent-001";
export const DERM_OWNER_ID = "user-derm-001";
export const LAB_USER_ID = "user-lab-001";

export const CLINIC_COSMETIC = "clinic-cosmetic-001";
export const CLINIC_EYES = "clinic-eyes-001";
export const CLINIC_ENT = "clinic-ent-001";
export const CLINIC_DERM = "clinic-derm-001";

export interface Credential {
  email: string;
  password: string;
  userId: string;
}

/** Clinic-portal accounts (owners, doctors, staff). */
export const MOCK_CREDENTIALS: Credential[] = [
  { email: "owner@nexclin.ps", password: "ammarking123", userId: OWNER_ID },
  { email: "ammar.ammar@gmail.com", password: "ammarking123", userId: DOCTOR_ID },
  { email: "cosmetic@nexclin.ps", password: "ammarking123", userId: COSMETIC_OWNER_ID },
  { email: "eyes@nexclin.ps", password: "ammarking123", userId: EYES_OWNER_ID },
  { email: "ent@nexclin.ps", password: "ammarking123", userId: ENT_OWNER_ID },
  { email: "derm@nexclin.ps", password: "ammarking123", userId: DERM_OWNER_ID },
];

/** Lab-portal accounts — resolved to /lab before clinic in unified login. */
export const LAB_CREDENTIALS: Credential[] = [
  { email: "lab@nexclin.ps", password: "ammarking123", userId: LAB_USER_ID },
];

/** Platform-admin accounts (system managers). Separate from any clinic. */
export const ADMIN_CREDENTIALS: Credential[] = [
  { email: "ammar.shtayeh@gmail.com", password: "ammarking123", userId: ADMIN_ID },
];

export const ADMIN_IDS = ADMIN_CREDENTIALS.map((c) => c.userId);

export function isAdminUser(userId: string | null | undefined): boolean {
  return !!userId && ADMIN_IDS.includes(userId);
}

function daysFromNow(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

const now = new Date().toISOString();
const today = new Date().toISOString().slice(0, 10);

function createSeedDb() {
  const profiles: Profile[] = [
    {
      id: ADMIN_ID,
      full_name: "عمار شتية — مدير النظام",
      phone: "0599000000",
      avatar_url: null,
      is_super_admin: true,
      created_at: now,
    },
    {
      id: OWNER_ID,
      full_name: "د. مالك العيادة",
      phone: "0599123456",
      avatar_url: null,
      is_super_admin: false,
      created_at: now,
    },
    {
      id: DOCTOR_ID,
      full_name: "د. عمار",
      phone: "0599765432",
      avatar_url: null,
      is_super_admin: false,
      created_at: now,
    },
    {
      id: "user-nurse-001",
      full_name: "الممرضة سجى",
      phone: "0599001122",
      avatar_url: null,
      is_super_admin: false,
      created_at: now,
    },
    { id: COSMETIC_OWNER_ID, full_name: "د. نورا جمال", phone: "0599111222", avatar_url: null, is_super_admin: false, created_at: now },
    { id: EYES_OWNER_ID, full_name: "د. سامر عودة", phone: "0599333444", avatar_url: null, is_super_admin: false, created_at: now },
    { id: ENT_OWNER_ID, full_name: "د. هاني منصور", phone: "0599555666", avatar_url: null, is_super_admin: false, created_at: now },
    { id: DERM_OWNER_ID, full_name: "د. رنا خليل", phone: "0599777888", avatar_url: null, is_super_admin: false, created_at: now },
  ];

  const mkClinic = (
    id: string,
    name: string,
    city: string,
    ownerName: string,
    plan: PlanTier,
    status: SubscriptionStatus,
    createdDaysAgo: number,
    patients_count: number,
    staff_count: number,
    appointments_30d: number,
    lastActiveDaysAgo: number,
    specialty: SpecialtyCode = "dental",
    ownerId?: string,
  ): Clinic => ({
    id,
    name,
    phone: "02-29" + Math.floor(10000 + Math.random() * 89999),
    email: `${id}@nexclin.ps`,
    address: `${city} — فلسطين`,
    city,
    owner_id: ownerId ?? (id === CLINIC_ID ? OWNER_ID : `owner-${id}`),
    owner_name: ownerName,
    is_active: status !== "suspended" && status !== "cancelled",
    logo_url: null,
    created_at: daysFromNow(-createdDaysAgo),
    plan,
    subscription_status: status,
    monthly_fee: PLANS[plan].price,
    next_billing_date: status === "active" || status === "past_due" ? daysFromNow(30 - (createdDaysAgo % 30)) : null,
    trial_ends_at: status === "trialing" ? daysFromNow(14 - createdDaysAgo) : null,
    patients_count,
    staff_count,
    appointments_30d,
    last_active_at: daysFromNow(-lastActiveDaysAgo),
    seats_total: PLANS[plan].seats,
    seats_used: Math.min(staff_count, PLANS[plan].seats),
    specialty,
  });

  const clinics: Clinic[] = [
    mkClinic(CLINIC_ID, "عيادة nexclin Demo", "رام الله", "د. مالك العيادة", "pro", "active", 220, 4, 4, 86, 0, "dental", OWNER_ID),
    mkClinic("clinic-002", "مركز الابتسامة لطب الأسنان", "نابلس", "د. ريم حدّاد", "enterprise", "active", 540, 12, 9, 240, 0, "dental"),
    mkClinic("clinic-003", "عيادة الدكتور سامي للأسنان", "الخليل", "د. سامي قواسمة", "basic", "active", 95, 2, 2, 41, 1, "dental"),
    mkClinic("clinic-004", "بيرفكت دينتال كلينك", "بيت لحم", "د. لينا عيسى", "pro", "past_due", 310, 6, 5, 120, 3, "dental"),
    mkClinic(CLINIC_COSMETIC, "عيادة نورا للتجميل", "رام الله", "د. نورا جمال", "pro", "active", 90, 5, 3, 64, 0, "cosmetic", COSMETIC_OWNER_ID),
    mkClinic(CLINIC_EYES, "مركز الرؤية لطب العيون", "نابلس", "د. سامر عودة", "enterprise", "active", 200, 8, 5, 110, 0, "ophthalmology", EYES_OWNER_ID),
    mkClinic(CLINIC_ENT, "عيادة هاني للأنف والأذن", "الخليل", "د. هاني منصور", "basic", "active", 60, 3, 2, 38, 1, "ent", ENT_OWNER_ID),
    mkClinic(CLINIC_DERM, "عيادة رنا للأمراض الجلدية", "القدس", "د. رنا خليل", "pro", "active", 120, 6, 4, 72, 0, "dermatology", DERM_OWNER_ID),
    mkClinic("clinic-006", "سمايل كير", "جنين", "د. هبة زيدان", "trial", "trialing", 5, 1, 1, 9, 0, "dental"),
    mkClinic("clinic-007", "عيادة الواحة لطب الأسنان", "طولكرم", "د. محمود سعيد", "basic", "suspended", 180, 1, 2, 0, 25, "dental"),
  ];

  const clinic_members: ClinicMember[] = [
    { id: "member-001", clinic_id: CLINIC_ID, user_id: OWNER_ID, role: "owner", is_active: true },
    { id: "member-002", clinic_id: CLINIC_ID, user_id: DOCTOR_ID, role: "doctor", is_active: true },
    // Multi-membership demo (FR-WS / AC-14): same doctor also works at cosmetic clinic
    { id: "member-002b", clinic_id: CLINIC_COSMETIC, user_id: DOCTOR_ID, role: "doctor", is_active: true },
    { id: "member-003", clinic_id: CLINIC_ID, user_id: "user-nurse-001", role: "receptionist", is_active: true },
    { id: "member-cosmetic", clinic_id: CLINIC_COSMETIC, user_id: COSMETIC_OWNER_ID, role: "owner", is_active: true },
    { id: "member-eyes", clinic_id: CLINIC_EYES, user_id: EYES_OWNER_ID, role: "owner", is_active: true },
    { id: "member-ent", clinic_id: CLINIC_ENT, user_id: ENT_OWNER_ID, role: "owner", is_active: true },
    { id: "member-derm", clinic_id: CLINIC_DERM, user_id: DERM_OWNER_ID, role: "owner", is_active: true },
  ];

  const patients: Patient[] = [
    { id: "patient-001", clinic_id: CLINIC_ID, file_number: "0001", full_name: "محمد أحمد", phone: "0599111111", email: null, date_of_birth: "1990-05-15", gender: "male", address: "رام الله", medical_notes: null, allergies: "بنسلين", is_active: true, created_at: now },
    { id: "patient-002", clinic_id: CLINIC_ID, file_number: "0002", full_name: "سارة خالد", phone: "0599222222", email: null, date_of_birth: "1985-08-20", gender: "female", address: "نابلس", medical_notes: "ضغط دم", allergies: null, is_active: true, created_at: now },
    { id: "patient-003", clinic_id: CLINIC_ID, file_number: "0003", full_name: "يوسف محمود", phone: "0599333333", email: null, date_of_birth: "2000-01-10", gender: "male", address: "الخليل", medical_notes: null, allergies: null, is_active: true, created_at: now },
    { id: "patient-004", clinic_id: CLINIC_ID, file_number: "0004", full_name: "ليلى عمر", phone: "0599444444", email: null, date_of_birth: "1995-12-03", gender: "female", address: "بيت لحم", medical_notes: null, allergies: "لاكتوز", is_active: true, created_at: now },
    { id: "patient-005", clinic_id: CLINIC_ID, file_number: "0005", full_name: "كريم نبيل", phone: "0599555555", email: null, date_of_birth: "1979-04-22", gender: "male", address: "البيرة", medical_notes: "سكري نوع 2", allergies: null, is_active: true, created_at: now },
    { id: "patient-006", clinic_id: CLINIC_ID, file_number: "0006", full_name: "دانا جبر", phone: "0599666666", email: null, date_of_birth: "1998-09-14", gender: "female", address: "رام الله", medical_notes: null, allergies: null, is_active: true, created_at: now },
    { id: "patient-007", clinic_id: CLINIC_ID, file_number: "0007", full_name: "هاني قاسم", phone: "0599777777", email: null, date_of_birth: "1987-02-01", gender: "male", address: "بيتونيا", medical_notes: null, allergies: "أسبرين", is_active: true, created_at: now },
    { id: "patient-008", clinic_id: CLINIC_ID, file_number: "0008", full_name: "ميساء عودة", phone: "0599888888", email: null, date_of_birth: "1993-11-28", gender: "female", address: "نابلس", medical_notes: "حامل — الثلث الثاني", allergies: null, is_active: true, created_at: now },
    // Cosmetic
    { id: "patient-cos-001", clinic_id: CLINIC_COSMETIC, file_number: "C001", full_name: "ريم نضال", phone: "0599100100", email: null, date_of_birth: "1992-03-12", gender: "female", address: "رام الله", medical_notes: null, allergies: null, is_active: true, created_at: now },
    { id: "patient-cos-002", clinic_id: CLINIC_COSMETIC, file_number: "C002", full_name: "هدى سامي", phone: "0599100200", email: null, date_of_birth: "1988-07-22", gender: "female", address: "البيرة", medical_notes: null, allergies: "لاتكس", is_active: true, created_at: now },
    { id: "patient-cos-003", clinic_id: CLINIC_COSMETIC, file_number: "C003", full_name: "نور فؤاد", phone: "0599100300", email: null, date_of_birth: "1996-11-05", gender: "female", address: "نابلس", medical_notes: null, allergies: null, is_active: true, created_at: now },
    { id: "patient-cos-004", clinic_id: CLINIC_COSMETIC, file_number: "C004", full_name: "لانا خضر", phone: "0599100400", email: null, date_of_birth: "1990-01-19", gender: "female", address: "القدس", medical_notes: "كلف خفيف", allergies: null, is_active: true, created_at: now },
    { id: "patient-cos-005", clinic_id: CLINIC_COSMETIC, file_number: "C005", full_name: "سمر زيدان", phone: "0599100500", email: null, date_of_birth: "1985-06-30", gender: "female", address: "رام الله", medical_notes: null, allergies: null, is_active: true, created_at: now },
    { id: "patient-cos-006", clinic_id: CLINIC_COSMETIC, file_number: "C006", full_name: "تالا منصور", phone: "0599100600", email: null, date_of_birth: "1999-08-08", gender: "female", address: "بيت لحم", medical_notes: null, allergies: null, is_active: true, created_at: now },
    // Ophthalmology
    { id: "patient-eye-001", clinic_id: CLINIC_EYES, file_number: "E001", full_name: "خالد عودة", phone: "0599200100", email: null, date_of_birth: "1978-01-18", gender: "male", address: "نابلس", medical_notes: "سكري", allergies: null, is_active: true, created_at: now },
    { id: "patient-eye-002", clinic_id: CLINIC_EYES, file_number: "E002", full_name: "منى راضي", phone: "0599200200", email: null, date_of_birth: "1991-09-30", gender: "female", address: "جنين", medical_notes: null, allergies: null, is_active: true, created_at: now },
    { id: "patient-eye-003", clinic_id: CLINIC_EYES, file_number: "E003", full_name: "فادي حسن", phone: "0599200300", email: null, date_of_birth: "2005-04-14", gender: "male", address: "طولكرم", medical_notes: null, allergies: null, is_active: true, created_at: now },
    // ENT
    { id: "patient-ent-001", clinic_id: CLINIC_ENT, file_number: "N001", full_name: "أحمد منصور", phone: "0599300100", email: null, date_of_birth: "1983-06-08", gender: "male", address: "الخليل", medical_notes: null, allergies: null, is_active: true, created_at: now },
    { id: "patient-ent-002", clinic_id: CLINIC_ENT, file_number: "N002", full_name: "سلمى جابر", phone: "0599300200", email: null, date_of_birth: "1999-02-25", gender: "female", address: "دورا", medical_notes: null, allergies: null, is_active: true, created_at: now },
    // Dermatology
    { id: "patient-derm-001", clinic_id: CLINIC_DERM, file_number: "D001", full_name: "لينا خليل", phone: "0599400100", email: null, date_of_birth: "1994-10-01", gender: "female", address: "القدس", medical_notes: null, allergies: null, is_active: true, created_at: now },
    { id: "patient-derm-002", clinic_id: CLINIC_DERM, file_number: "D002", full_name: "عمر ناصر", phone: "0599400200", email: null, date_of_birth: "1987-12-19", gender: "male", address: "رام الله", medical_notes: "أكزيما", allergies: null, is_active: true, created_at: now },
    { id: "patient-derm-003", clinic_id: CLINIC_DERM, file_number: "D003", full_name: "ياسمين عارف", phone: "0599400300", email: null, date_of_birth: "2001-08-11", gender: "female", address: "بيت لحم", medical_notes: null, allergies: null, is_active: true, created_at: now },
  ];

  const procedures: Procedure[] = [];
  const seedClinicProcedures = (clinicId: string, specialty: SpecialtyCode, prefix: string) => {
    getSpecialty(specialty).procedures.forEach((p, i) => {
      procedures.push({
        id: `${prefix}-${i + 1}`,
        clinic_id: clinicId,
        name_ar: p.name_ar,
        name_en: p.name_en,
        price: p.price,
        duration_minutes: p.duration_minutes,
        is_active: true,
      });
    });
  };
  seedClinicProcedures(CLINIC_ID, "dental", "proc");
  seedClinicProcedures(CLINIC_COSMETIC, "cosmetic", "proc-cos");
  seedClinicProcedures(CLINIC_EYES, "ophthalmology", "proc-eye");
  seedClinicProcedures(CLINIC_ENT, "ent", "proc-ent");
  seedClinicProcedures(CLINIC_DERM, "dermatology", "proc-derm");

  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().slice(0, 10);

  const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  const appointments: Appointment[] = [
    { id: "apt-001", clinic_id: CLINIC_ID, patient_id: "patient-001", doctor_id: DOCTOR_ID, appointment_date: today, start_time: "09:00:00", end_time: "09:30:00", status: "in_progress", notes: "متابعة حشوة" },
    { id: "apt-002", clinic_id: CLINIC_ID, patient_id: "patient-002", doctor_id: DOCTOR_ID, appointment_date: today, start_time: "09:45:00", end_time: "10:30:00", status: "checked_in", notes: "علاج عصب — جلسة 2" },
    { id: "apt-003", clinic_id: CLINIC_ID, patient_id: "patient-005", doctor_id: DOCTOR_ID, appointment_date: today, start_time: "10:45:00", end_time: "11:15:00", status: "confirmed", notes: "فحص عام" },
    { id: "apt-004", clinic_id: CLINIC_ID, patient_id: "patient-006", doctor_id: DOCTOR_ID, appointment_date: today, start_time: "11:30:00", end_time: "12:15:00", status: "confirmed", notes: "تنظيف" },
    { id: "apt-005", clinic_id: CLINIC_ID, patient_id: "patient-007", doctor_id: OWNER_ID, appointment_date: today, start_time: "13:00:00", end_time: "13:45:00", status: "scheduled", notes: "خلع" },
    { id: "apt-006", clinic_id: CLINIC_ID, patient_id: "patient-003", doctor_id: DOCTOR_ID, appointment_date: tomorrowStr, start_time: "09:00:00", end_time: "09:40:00", status: "scheduled", notes: null },
    { id: "apt-007", clinic_id: CLINIC_ID, patient_id: "patient-008", doctor_id: DOCTOR_ID, appointment_date: tomorrowStr, start_time: "10:00:00", end_time: "10:30:00", status: "scheduled", notes: "استشارة حمل" },
    { id: "apt-008", clinic_id: CLINIC_ID, patient_id: "patient-004", doctor_id: OWNER_ID, appointment_date: yesterdayStr, start_time: "11:00:00", end_time: "11:45:00", status: "completed", notes: "حشوة" },
    { id: "apt-cos-001", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-001", doctor_id: COSMETIC_OWNER_ID, appointment_date: today, start_time: "10:00:00", end_time: "10:45:00", status: "in_progress", notes: "بوتوكس جبهة" },
    { id: "apt-cos-002", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-002", doctor_id: COSMETIC_OWNER_ID, appointment_date: today, start_time: "11:00:00", end_time: "12:00:00", status: "checked_in", notes: "فيلر شفاه" },
    { id: "apt-cos-003", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-004", doctor_id: COSMETIC_OWNER_ID, appointment_date: today, start_time: "12:30:00", end_time: "13:15:00", status: "confirmed", notes: "ليزر تصبغات" },
    { id: "apt-cos-004", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-005", doctor_id: COSMETIC_OWNER_ID, appointment_date: today, start_time: "14:00:00", end_time: "14:40:00", status: "scheduled", notes: "تقشير" },
    { id: "apt-cos-005", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-003", doctor_id: COSMETIC_OWNER_ID, appointment_date: tomorrowStr, start_time: "11:00:00", end_time: "12:00:00", status: "scheduled", notes: "سكين بوستر" },
    { id: "apt-cos-006", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-006", doctor_id: COSMETIC_OWNER_ID, appointment_date: yesterdayStr, start_time: "15:00:00", end_time: "15:45:00", status: "completed", notes: "بوتوكس" },
    { id: "apt-eye-001", clinic_id: CLINIC_EYES, patient_id: "patient-eye-001", doctor_id: EYES_OWNER_ID, appointment_date: today, start_time: "09:30:00", end_time: "10:10:00", status: "confirmed", notes: "فحص نظر شامل" },
    { id: "apt-eye-002", clinic_id: CLINIC_EYES, patient_id: "patient-eye-002", doctor_id: EYES_OWNER_ID, appointment_date: tomorrowStr, start_time: "12:00:00", end_time: null, status: "scheduled", notes: "IOP" },
    { id: "apt-ent-001", clinic_id: CLINIC_ENT, patient_id: "patient-ent-001", doctor_id: ENT_OWNER_ID, appointment_date: today, start_time: "10:00:00", end_time: "10:25:00", status: "checked_in", notes: "غسيل أذن" },
    { id: "apt-derm-001", clinic_id: CLINIC_DERM, patient_id: "patient-derm-001", doctor_id: DERM_OWNER_ID, appointment_date: today, start_time: "13:00:00", end_time: "13:30:00", status: "confirmed", notes: "فحص شامة" },
    { id: "apt-derm-002", clinic_id: CLINIC_DERM, patient_id: "patient-derm-002", doctor_id: DERM_OWNER_ID, appointment_date: tomorrowStr, start_time: "09:00:00", end_time: null, status: "scheduled", notes: null },
  ];

  const treatments: Treatment[] = [
    { id: "treat-001", clinic_id: CLINIC_ID, patient_id: "patient-001", procedure_id: "proc-003", doctor_id: DOCTOR_ID, appointment_id: null, tooth_number: 16, description: null, status: "completed", treatment_date: "2026-06-01", cost: 150, notes: null },
    { id: "treat-002", clinic_id: CLINIC_ID, patient_id: "patient-002", procedure_id: "proc-005", doctor_id: DOCTOR_ID, appointment_id: null, tooth_number: 26, description: null, status: "in_progress", treatment_date: today, cost: 500, notes: "جلسة ثانية" },
    { id: "treat-003", clinic_id: CLINIC_ID, patient_id: "patient-004", procedure_id: "proc-003", doctor_id: OWNER_ID, appointment_id: "apt-008", tooth_number: 25, description: null, status: "completed", treatment_date: yesterdayStr, cost: 150, notes: null },
    { id: "treat-004", clinic_id: CLINIC_ID, patient_id: "patient-005", procedure_id: "proc-001", doctor_id: DOCTOR_ID, appointment_id: null, tooth_number: null, description: "فحص دوري", status: "planned", treatment_date: today, cost: 50, notes: null },
    { id: "treat-005", clinic_id: CLINIC_ID, patient_id: "patient-007", procedure_id: "proc-004", doctor_id: OWNER_ID, appointment_id: null, tooth_number: 48, description: null, status: "planned", treatment_date: today, cost: 200, notes: "ضرس عقل" },
    { id: "treat-cos-001", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-001", procedure_id: "proc-cos-002", doctor_id: COSMETIC_OWNER_ID, appointment_id: "apt-cos-001", tooth_number: null, description: "بوتوكس جبهة 20 وحدة", status: "in_progress", treatment_date: today, cost: 450, notes: null },
    { id: "treat-cos-002", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-002", procedure_id: "proc-cos-003", doctor_id: COSMETIC_OWNER_ID, appointment_id: "apt-cos-002", tooth_number: null, description: "فيلر شفاه 1 مل", status: "planned", treatment_date: today, cost: 600, notes: null },
    { id: "treat-cos-003", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-004", procedure_id: "proc-cos-004", doctor_id: COSMETIC_OWNER_ID, appointment_id: null, tooth_number: null, description: "ليزر تصبغات — جلسة 2/4", status: "planned", treatment_date: today, cost: 350, notes: null },
    { id: "treat-cos-004", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-006", procedure_id: "proc-cos-002", doctor_id: COSMETIC_OWNER_ID, appointment_id: "apt-cos-006", tooth_number: null, description: "بوتوكس حول العين", status: "completed", treatment_date: yesterdayStr, cost: 450, notes: null },
  ];

  const invoices: Invoice[] = [
    { id: "inv-001", clinic_id: CLINIC_ID, patient_id: "patient-001", invoice_number: "2026-0001", subtotal: 150, discount: 0, total: 150, paid_amount: 150, status: "paid", notes: null, issued_at: now, created_at: now },
    { id: "inv-002", clinic_id: CLINIC_ID, patient_id: "patient-002", invoice_number: "2026-0002", subtotal: 500, discount: 50, total: 450, paid_amount: 200, status: "partial", notes: null, issued_at: now, created_at: now },
    { id: "inv-003", clinic_id: CLINIC_ID, patient_id: "patient-004", invoice_number: "2026-0003", subtotal: 150, discount: 0, total: 150, paid_amount: 150, status: "paid", notes: null, issued_at: now, created_at: now },
    { id: "inv-004", clinic_id: CLINIC_ID, patient_id: "patient-007", invoice_number: "2026-0004", subtotal: 200, discount: 0, total: 200, paid_amount: 0, status: "issued", notes: "خلع مخطط", issued_at: now, created_at: now },
    { id: "inv-cos-001", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-001", invoice_number: "C-2026-0001", subtotal: 450, discount: 0, total: 450, paid_amount: 450, status: "paid", notes: null, issued_at: now, created_at: now },
    { id: "inv-cos-002", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-002", invoice_number: "C-2026-0002", subtotal: 600, discount: 50, total: 550, paid_amount: 250, status: "partial", notes: null, issued_at: now, created_at: now },
    { id: "inv-cos-003", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-006", invoice_number: "C-2026-0003", subtotal: 450, discount: 0, total: 450, paid_amount: 450, status: "paid", notes: null, issued_at: now, created_at: now },
    { id: "inv-cos-004", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-004", invoice_number: "C-2026-0004", subtotal: 350, discount: 0, total: 350, paid_amount: 0, status: "issued", notes: null, issued_at: now, created_at: now },
  ];

  const invoice_items: InvoiceItem[] = [
    { id: "item-001", invoice_id: "inv-001", description: "حشوة سن 16", quantity: 1, unit_price: 150, total: 150 },
    { id: "item-002", invoice_id: "inv-002", description: "علاج عصب", quantity: 1, unit_price: 500, total: 500 },
    { id: "item-003", invoice_id: "inv-003", description: "حشوة سن 25", quantity: 1, unit_price: 150, total: 150 },
    { id: "item-004", invoice_id: "inv-004", description: "خلع ضرس عقل", quantity: 1, unit_price: 200, total: 200 },
    { id: "item-cos-001", invoice_id: "inv-cos-001", description: "بوتوكس جبهة", quantity: 1, unit_price: 450, total: 450 },
    { id: "item-cos-002", invoice_id: "inv-cos-002", description: "فيلر شفاه", quantity: 1, unit_price: 600, total: 600 },
    { id: "item-cos-003", invoice_id: "inv-cos-003", description: "بوتوكس حول العين", quantity: 1, unit_price: 450, total: 450 },
    { id: "item-cos-004", invoice_id: "inv-cos-004", description: "جلسة ليزر تصبغات", quantity: 1, unit_price: 350, total: 350 },
  ];

  const payments: Payment[] = [
    { id: "pay-001", invoice_id: "inv-001", amount: 150, method: "cash", reference: null, paid_at: now },
    { id: "pay-002", invoice_id: "inv-002", amount: 200, method: "card", reference: null, paid_at: now },
    { id: "pay-003", invoice_id: "inv-003", amount: 150, method: "cash", reference: null, paid_at: now },
    { id: "pay-cos-001", invoice_id: "inv-cos-001", amount: 450, method: "card", reference: null, paid_at: now },
    { id: "pay-cos-002", invoice_id: "inv-cos-002", amount: 250, method: "cash", reference: null, paid_at: now },
    { id: "pay-cos-003", invoice_id: "inv-cos-003", amount: 450, method: "card", reference: null, paid_at: now },
  ];

  const tooth_records: ToothRecord[] = [
    { id: "tooth-001", clinic_id: CLINIC_ID, patient_id: "patient-001", tooth_number: 16, condition: "filling", surfaces: "O,M", notes: "حشوة مركبة — 2025", recorded_at: now },
    { id: "tooth-002", clinic_id: CLINIC_ID, patient_id: "patient-001", tooth_number: 26, condition: "healthy", surfaces: null, notes: null, recorded_at: now },
    { id: "tooth-003", clinic_id: CLINIC_ID, patient_id: "patient-001", tooth_number: 36, condition: "cavity", surfaces: "O,D", notes: "تسوس سطح إطباقي", recorded_at: now },
    { id: "tooth-004", clinic_id: CLINIC_ID, patient_id: "patient-001", tooth_number: 46, condition: "root_canal", surfaces: null, notes: "علاج عصب — جلسة 2", recorded_at: now },
    { id: "tooth-005", clinic_id: CLINIC_ID, patient_id: "patient-001", tooth_number: 11, condition: "crown", surfaces: null, notes: "تاج زيركون", recorded_at: now },
    { id: "tooth-006", clinic_id: CLINIC_ID, patient_id: "patient-002", tooth_number: 26, condition: "root_canal", surfaces: "O", notes: "جلسة ثانية", recorded_at: now },
    { id: "tooth-007", clinic_id: CLINIC_ID, patient_id: "patient-002", tooth_number: 38, condition: "missing", surfaces: null, notes: "Extracted: 12/3/2022", recorded_at: "2022-03-12T10:00:00.000Z" },
    { id: "tooth-008", clinic_id: CLINIC_ID, patient_id: "patient-004", tooth_number: 25, condition: "filling", surfaces: "O", notes: "حشوة أمس", recorded_at: now },
    { id: "tooth-009", clinic_id: CLINIC_ID, patient_id: "patient-007", tooth_number: 48, condition: "cavity", surfaces: "O,D,B", notes: "ضرس عقل — مرشح للخلع", recorded_at: now },
    { id: "tooth-010", clinic_id: CLINIC_ID, patient_id: "patient-005", tooth_number: 14, condition: "filling", surfaces: "M", notes: null, recorded_at: now },
    { id: "tooth-011", clinic_id: CLINIC_ID, patient_id: "patient-005", tooth_number: 24, condition: "crown", surfaces: null, notes: "تاج قديم", recorded_at: now },
    { id: "tooth-012", clinic_id: CLINIC_ID, patient_id: "patient-001", tooth_number: 18, condition: "missing", surfaces: null, notes: "Extracted: 4/5/2020", recorded_at: "2020-05-04T10:00:00.000Z" },
    { id: "tooth-013", clinic_id: CLINIC_ID, patient_id: "patient-001", tooth_number: 28, condition: "missing", surfaces: null, notes: "Extracted: 4/5/2020", recorded_at: "2020-05-04T10:00:00.000Z" },
    { id: "tooth-014", clinic_id: CLINIC_ID, patient_id: "patient-001", tooth_number: 21, condition: "extraction", surfaces: null, notes: "Extracted: 2/4/2020", recorded_at: "2020-04-02T10:00:00.000Z" },
  ];

  const prescriptions: Prescription[] = [
    {
      id: "rx-001", clinic_id: CLINIC_ID, patient_id: "patient-001", doctor_id: DOCTOR_ID,
      diagnosis: "التهاب لثة حاد", notes: "مضمضة بماء وملح مرتين يومياً", issued_at: now,
      items: [
        { drug: "Amoxicillin 500mg", dose: "حبة", frequency: "كل 8 ساعات", duration: "5 أيام" },
        { drug: "Ibuprofen 400mg", dose: "حبة", frequency: "عند الألم", duration: "3 أيام" },
      ],
    },
    {
      id: "rx-002", clinic_id: CLINIC_ID, patient_id: "patient-002", doctor_id: DOCTOR_ID,
      diagnosis: "ما بعد علاج العصب", notes: "تجنب المضغ على السن المعالج", issued_at: now,
      items: [
        { drug: "Augmentin 1g", dose: "حبة", frequency: "كل 12 ساعة", duration: "7 أيام" },
        { drug: "Paracetamol 1g", dose: "حبة", frequency: "كل 8 ساعات", duration: "3 أيام" },
      ],
    },
  ];

  const nextWeek = new Date(); nextWeek.setDate(nextWeek.getDate() + 14);
  const nextWeekStr = nextWeek.toISOString().slice(0, 10);

  const clinical_records = [
    {
      id: "cr-odon-001", clinic_id: CLINIC_ID, patient_id: "patient-001", doctor_id: DOCTOR_ID,
      kind: "odontogram", exam_date: today,
      data: toothRecordsToStatusPayload(tooth_records.filter((r) => r.patient_id === "patient-001")),
      notes: "react-advanced-odontogram", created_at: now, updated_at: now,
    },
    {
      id: "cr-cos-001", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-001", doctor_id: COSMETIC_OWNER_ID,
      kind: "cosmetic_plan", exam_date: today,
      data: {
        procedure: "botox", treatment_area: "الجبهة · بين الحاجبين", device_product: "Botox Allergan",
        session_number: "1", skin_concerns: ["wrinkles"], freeform_notes: "20 وحدة جبهة + 8 وحدات غلابيلا",
        before_notes: "خطوط أفقية واضحة عند الرفع", after_notes: "", next_session: nextWeekStr,
        diagnosis: "خطوط تعبيرية", plan: "بوتوكس جبهة", sites: [], drawing_paths: "", marked_regions: [],
      },
      notes: "بوتوكس جبهة", created_at: now, updated_at: now,
    },
    {
      id: "cr-cos-002", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-002", doctor_id: COSMETIC_OWNER_ID,
      kind: "cosmetic_plan", exam_date: today,
      data: {
        procedure: "filler", treatment_area: "الشفاه", device_product: "Juvederm Volbella",
        session_number: "2", skin_concerns: [], freeform_notes: "1 مل شفاه — تحسين الحجم والتحديد",
        before_notes: "حجم خفيف", after_notes: "", next_session: "", diagnosis: "نقص حجم الشفاه",
        plan: "فيلر شفاه", sites: [], drawing_paths: "", marked_regions: [],
      },
      notes: "فيلر شفاه", created_at: now, updated_at: now,
    },
    {
      id: "cr-cos-003", clinic_id: CLINIC_COSMETIC, patient_id: "patient-cos-004", doctor_id: COSMETIC_OWNER_ID,
      kind: "cosmetic_plan", exam_date: yesterdayStr,
      data: {
        procedure: "laser", treatment_area: "الخدين · الجبهة", device_product: "PicoSure",
        session_number: "2", skin_concerns: ["pigmentation", "melasma"], freeform_notes: "جلسة ليزر للتصبغات — استجابة جيدة",
        before_notes: "كلف خفيف على الخدين", after_notes: "احمرار خفيف متوقع", next_session: nextWeekStr,
        diagnosis: "تصبغات / كلف", plan: "ليزر 4 جلسات", sites: [], drawing_paths: "", marked_regions: [],
      },
      notes: "ليزر تصبغات", created_at: now, updated_at: now,
    },
    {
      id: "cr-eye-001", clinic_id: CLINIC_EYES, patient_id: "patient-eye-001", doctor_id: EYES_OWNER_ID,
      kind: "eye_exam", exam_date: today,
      data: { va_od_dist: "6/9", va_os_dist: "6/12", iop_od: "16", iop_os: "17", diagnosis: "قصر نظر", plan: "نظارات" },
      notes: "فحص أولي", created_at: now, updated_at: now,
    },
  ];

  const consent_forms: Record<string, unknown>[] = [];
  const consultations: Record<string, unknown>[] = [];
  const patient_files: Record<string, unknown>[] = [
    {
      id: "file-001", clinic_id: CLINIC_ID, patient_id: "patient-001", name: "xray-16.jpg",
      category: "image", mime: "image/jpeg", size: 240000, url: null, uploaded_by: DOCTOR_ID, created_at: now,
    },
  ];
  const notifications: Record<string, unknown>[] = [
    {
      id: "notif-001", clinic_id: CLINIC_ID, user_id: OWNER_ID, title: "موعد جديد",
      body: "موعد لمحمد أحمد اليوم 09:00", type: "appointment", read: false, created_at: now,
    },
    {
      id: "notif-002", clinic_id: CLINIC_ID, user_id: OWNER_ID, title: "دفعة مستلمة",
      body: "تم استلام 150₪ على فاتورة 2026-0001", type: "payment", read: false, created_at: now,
    },
    {
      id: "notif-003", clinic_id: CLINIC_ID, user_id: DOCTOR_ID, title: "مريض بانتظارك",
      body: "سارة خالد checked-in — علاج عصب", type: "appointment", read: false, created_at: now,
    },
    {
      id: "notif-cos-001", clinic_id: CLINIC_COSMETIC, user_id: COSMETIC_OWNER_ID, title: "جلسة اليوم",
      body: "ريم نضال — بوتوكس جبهة الآن", type: "appointment", read: false, created_at: now,
    },
    {
      id: "notif-cos-002", clinic_id: CLINIC_COSMETIC, user_id: COSMETIC_OWNER_ID, title: "فاتورة جزئية",
      body: "هدى سامي دفعت 250 من 550₪", type: "payment", read: false, created_at: now,
    },
  ];
  const clinic_settings: Record<string, unknown>[] = [
    {
      id: "settings-001", clinic_id: CLINIC_ID,
      working_hours: { sun: ["09:00", "17:00"], mon: ["09:00", "17:00"], tue: ["09:00", "17:00"], wed: ["09:00", "17:00"], thu: ["09:00", "14:00"] },
      rooms: ["غرفة 1", "غرفة 2"],
      currency: "ILS",
      timezone: "Asia/Hebron",
    },
  ];

  const period = today.slice(0, 7);

  const clinic_branches = [
    { id: "branch-hq", clinic_id: CLINIC_ID, name: "الفرع الرئيسي — رام الله", name_en: "HQ — Ramallah", city: "رام الله", address: "البالوع", phone: "02-2950001", manager_name: "د. مالك العيادة", is_hq: true, is_active: true, created_at: now },
    { id: "branch-002", clinic_id: CLINIC_ID, name: "فرع البيرة", name_en: "Al-Bireh branch", city: "البيرة", address: "وسط البلد", phone: "02-2950002", manager_name: "د. عمار", is_hq: false, is_active: true, created_at: now },
    { id: "branch-eye-hq", clinic_id: CLINIC_EYES, name: "مركز الرؤية — نابلس", name_en: "Vision Center Nablus", city: "نابلس", address: "شارع فيصل", phone: "09-2380001", manager_name: "د. سامر عودة", is_hq: true, is_active: true, created_at: now },
    { id: "branch-eye-2", clinic_id: CLINIC_EYES, name: "فرع جنين", name_en: "Jenin branch", city: "جنين", address: "المستشفى القديم", phone: "04-2500001", manager_name: null, is_hq: false, is_active: true, created_at: now },
  ];

  const attendance_records = [
    { id: "att-001", clinic_id: CLINIC_ID, branch_id: "branch-hq", member_user_id: DOCTOR_ID, member_name: "د. عمار", role_label: "doctor", date: today, check_in: "08:55", check_out: "16:30", status: "present", hours: 7.5, notes: null, created_at: now },
    { id: "att-002", clinic_id: CLINIC_ID, branch_id: "branch-hq", member_user_id: "user-nurse-001", member_name: "الممرضة سجى", role_label: "nurse", date: today, check_in: "09:10", check_out: null, status: "late", hours: 0, notes: "تأخر ١٠ دقائق", created_at: now },
    { id: "att-003", clinic_id: CLINIC_ID, branch_id: "branch-hq", member_user_id: OWNER_ID, member_name: "د. مالك العيادة", role_label: "owner", date: yesterdayStr, check_in: "09:00", check_out: "15:00", status: "present", hours: 6, notes: null, created_at: now },
  ];

  const payroll_runs = [
    {
      id: "pay-001", clinic_id: CLINIC_ID, period, member_user_id: DOCTOR_ID, member_name: "د. عمار", role_label: "doctor",
      base_salary: 6500, days_present: 20, days_absent: 0, days_leave: 1, overtime_hours: 4, deductions: 0, bonuses: 200, net_pay: 6820, status: "approved", generated_at: now,
    },
    {
      id: "pay-002", clinic_id: CLINIC_ID, period, member_user_id: "user-nurse-001", member_name: "الممرضة سجى", role_label: "nurse",
      base_salary: 3200, days_present: 19, days_absent: 1, days_leave: 0, overtime_hours: 2, deductions: 100, bonuses: 50, net_pay: 3070, status: "draft", generated_at: now,
    },
  ];

  const staff_performance_reports = [
    {
      id: "perf-001", clinic_id: CLINIC_ID, period, member_user_id: DOCTOR_ID, member_name: "د. عمار", role_kind: "doctor",
      appointments: 42, completed_treatments: 28, revenue: 4850, patients_seen: 36, avg_duration_min: 35, notes: "أداء ممتاز في علاج العصب", generated_at: now,
    },
    {
      id: "perf-002", clinic_id: CLINIC_ID, period, member_user_id: "user-nurse-001", member_name: "الممرضة سجى", role_kind: "nurse",
      appointments: 0, completed_treatments: 0, revenue: 0, patients_seen: 48, avg_duration_min: 12, notes: "تحضير المرضى والمتابعة", generated_at: now,
    },
  ];

  const platform_invoices = [
    {
      id: "pinv-001", clinic_id: CLINIC_ID, clinic_name: "عيادة nexclin Demo", invoice_number: "NX-2026-0001",
      period, plan: "pro", seats: 10, amount: PLANS.pro.price, status: "issued",
      issued_at: now, due_at: daysFromNow(14), paid_at: null, notes: "اشتراك شهري", created_at: now,
    },
    {
      id: "pinv-002", clinic_id: CLINIC_EYES, clinic_name: "مركز الرؤية لطب العيون", invoice_number: "NX-2026-0002",
      period, plan: "enterprise", seats: 25, amount: PLANS.enterprise.price, status: "paid",
      issued_at: daysFromNow(-5), due_at: daysFromNow(9), paid_at: daysFromNow(-2), notes: null, created_at: now,
    },
    {
      id: "pinv-003", clinic_id: "clinic-004", clinic_name: "بيرفكت دينتال كلينك", invoice_number: "NX-2026-0003",
      period, plan: "pro", seats: 10, amount: PLANS.pro.price, status: "overdue",
      issued_at: daysFromNow(-20), due_at: daysFromNow(-5), paid_at: null, notes: "تأخير سداد", created_at: now,
    },
  ];

  const privacy_policies = [
    {
      id: "pol-001", clinic_id: CLINIC_ID, version: "1.0",
      title_ar: "سياسة خصوصية بيانات المرضى", title_en: "Patient Privacy Policy",
      body_ar: "نجمع بياناتك الصحية لإدارة العلاج والمواعيد والفوترة فقط. لا نشارك بياناتك مع أطراف ثالثة دون موافقتك إلا بموجب القانون. يمكنك طلب الاطلاع أو التصحيح أو سحب الموافقة في أي وقت عبر الاستقبال.",
      body_en: "We collect your health data only to manage care, appointments, and billing. We do not share data with third parties without consent except as required by law. You may request access, correction, or withdraw consent at reception.",
      is_active: true, published_at: now, created_at: now,
    },
    {
      id: "pol-eye-001", clinic_id: CLINIC_EYES, version: "1.0",
      title_ar: "سياسة خصوصية فحوصات العيون", title_en: "Eye Exam Privacy Policy",
      body_ar: "صور قاع العين وقياسات الانكسار تُحفظ في ملفك الطبي وتُستخدم لأغراض التشخيص والمتابعة فقط.",
      body_en: "Fundus images and refraction measurements are stored in your chart for diagnosis and follow-up only.",
      is_active: true, published_at: now, created_at: now,
    },
  ];

  const patient_privacy_consents = [
    {
      id: "pcons-001", clinic_id: CLINIC_ID, patient_id: "patient-001", policy_id: "pol-001", policy_version: "1.0",
      status: "accepted", signed_at: now, signed_by_name: "محمد أحمد", channel: "in_clinic", notes: null, created_at: now,
    },
    {
      id: "pcons-002", clinic_id: CLINIC_ID, patient_id: "patient-002", policy_id: "pol-001", policy_version: "1.0",
      status: "pending", signed_at: null, signed_by_name: null, channel: "in_clinic", notes: "بانتظار التوقيع", created_at: now,
    },
  ];

  const referral_letters: Record<string, unknown>[] = [];
  const clinical_voice_notes: Record<string, unknown>[] = [];
  const progress_photos: Record<string, unknown>[] = [];
  const eye_annotations: Record<string, unknown>[] = [];

  return {
    profiles, clinics, clinic_members, patients, procedures,
    appointments, treatments, invoices, invoice_items, payments,
    tooth_records, prescriptions, clinical_records, consent_forms,
    consultations, patient_files, notifications, clinic_settings,
    clinic_branches, attendance_records, payroll_runs, staff_performance_reports,
    platform_invoices, privacy_policies, patient_privacy_consents,
    referral_letters, clinical_voice_notes, progress_photos, eye_annotations,
    audit_logs: [] as Record<string, unknown>[],
    credentials: [] as Credential[],
    sessionUserId: null as string | null,
  };
}

export type MockDb = ReturnType<typeof createSeedDb>;

const STORAGE_KEY = "nexclin_mock_db_v11";

export function loadDb(): MockDb {
  if (typeof window === "undefined") return createSeedDb();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDb();
      saveDb(seed);
      return seed;
    }
    return { ...createSeedDb(), ...JSON.parse(raw) } as MockDb;
  } catch {
    return createSeedDb();
  }
}

export function saveDb(db: MockDb) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function resetDb() {
  const seed = createSeedDb();
  saveDb(seed);
  return seed;
}

export function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Find a clinic credential among static seed + dynamically provisioned (DB) accounts. */
export function findClinicCredential(email: string, password: string): Credential | null {
  const stat = MOCK_CREDENTIALS.find((c) => c.email === email && c.password === password);
  if (stat) return stat;
  const db = loadDb();
  return db.credentials.find((c) => c.email === email && c.password === password) ?? null;
}

export function findCredentialByUserId(userId: string): Credential | null {
  const all = [...MOCK_CREDENTIALS, ...ADMIN_CREDENTIALS];
  const stat = all.find((c) => c.userId === userId);
  if (stat) return stat;
  const db = loadDb();
  return db.credentials.find((c) => c.userId === userId) ?? null;
}
