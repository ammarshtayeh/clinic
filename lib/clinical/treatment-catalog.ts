"use client";

import type { SpecialtyCode } from "@/lib/specialties/registry";
import { getSpecialty } from "@/lib/specialties/registry";
import { uid } from "@/lib/mock/seed";

export type CatalogGroup = "procedure" | "concern" | "general";

export interface TreatmentCategory {
  id: string;
  clinic_id: string;
  specialty: SpecialtyCode;
  key: string;
  name_ar: string;
  name_en: string;
  hint_ar: string;
  hint_en: string;
  group: CatalogGroup;
  sort_order: number;
  is_active: boolean;
  system: boolean;
}

export interface TreatmentPlanTemplate {
  id: string;
  clinic_id: string;
  specialty: SpecialtyCode;
  category_key: string | null;
  name_ar: string;
  name_en: string;
  /** Applied into clinical form fields */
  data: Record<string, string>;
  sort_order: number;
  is_active: boolean;
  system: boolean;
}

interface CatalogDb {
  version: 1;
  categories: TreatmentCategory[];
  plans: TreatmentPlanTemplate[];
}

const STORAGE_KEY = "nexclin_treatment_catalog_v1";

type TemplateSeed = {
  id: string;
  ar: string;
  en: string;
  category_key?: string;
  data: Record<string, string>;
};

type CategorySeed = Omit<
  TreatmentCategory,
  "id" | "clinic_id" | "specialty" | "sort_order" | "is_active" | "system"
>;

const DEFAULT_TEMPLATES: Record<SpecialtyCode, TemplateSeed[]> = {
  ophthalmology: [
    { id: "routine", ar: "فحص روتيني", en: "Routine exam", data: { pupils: "PERRLA", anterior: "طبيعي", fundus: "طبيعي", diagnosis: "سليم", plan: "متابعة سنوية" } },
    { id: "myopia", ar: "قصر نظر", en: "Myopia", data: { diagnosis: "قصر نظر", plan: "وصفة نظارات · متابعة ٦ أشهر" } },
    { id: "hyperopia", ar: "طول نظر", en: "Hyperopia", data: { diagnosis: "طول نظر", plan: "وصفة نظارات · تمارين تقارب" } },
    { id: "glaucoma", ar: "جلوكوما متابعة", en: "Glaucoma f/u", data: { diagnosis: "جلوكوما مشتبهة", plan: "متابعة IOP · حقول بصرية" } },
    { id: "cataract", ar: "ماء أبيض", en: "Cataract", data: { diagnosis: "ماء أبيض", plan: "تقييم جراحي · شرح خيارات العدسة" } },
    { id: "dry-eye", ar: "جفاف عين", en: "Dry eye", data: { diagnosis: "متلازمة جفاف العين", plan: "دموع اصطناعية · كمادات دافئة" } },
  ],
  ent: [
    { id: "otitis", ar: "التهاب أذن وسطى", en: "Otitis media", data: { ear_r_findings: "احمرار طبلية", diagnosis: "التهاب أذن وسطى", plan: "مضاد حيوي · مسكن" } },
    { id: "sinus", ar: "التهاب جيوب", en: "Sinusitis", data: { nose_discharge: "مخاطي صديدي", diagnosis: "التهاب جيوب أنفية", plan: "غسول · مضاد احتقان" } },
    { id: "hearing", ar: "ضعف سمع", en: "Hearing loss", data: { hearing: "نقص توصيلي", diagnosis: "ضعف سمع", plan: "تخطيط سمع · متابعة" } },
    { id: "tinnitus", ar: "طنين", en: "Tinnitus", data: { diagnosis: "طنين أذن", plan: "تثقيف · تجنب ضوضاء · متابعة" } },
    { id: "pharyngitis", ar: "التهاب حلق", en: "Pharyngitis", data: { diagnosis: "التهاب بلعوم", plan: "مسكن · غرغرة · متابعة" } },
    { id: "epistaxis", ar: "رعاف", en: "Epistaxis", data: { diagnosis: "رعاف أمامي", plan: "ضغط · كي عند الحاجة" } },
  ],
  cosmetic: [
    { id: "botox", ar: "بوتوكس جبهة", en: "Forehead Botox", category_key: "botox", data: { procedure: "botox", treatment_area: "الجبهة", diagnosis: "خطوط تعبيرية", plan: "بوتوكس ٢٠ وحدة" } },
    { id: "filler", ar: "فيلر شفاه", en: "Lip filler", category_key: "filler", data: { procedure: "filler", treatment_area: "الشفاه", diagnosis: "نقص حجم", plan: "١ مل فيلر" } },
    { id: "cheek-filler", ar: "فيلر خدود", en: "Cheek filler", category_key: "filler", data: { procedure: "filler", treatment_area: "الخدود", diagnosis: "نقص حجم منتصف الوجه", plan: "١–٢ مل فيلر خدود" } },
    { id: "skinbooster", ar: "سكين بوستر", en: "Skin booster", category_key: "skinbooster", data: { procedure: "skinbooster", treatment_area: "الوجه", diagnosis: "جفاف ونقص نضارة", plan: "جلسة سكين بوستر" } },
    { id: "laser", ar: "ليزر تصبغات", en: "Pigment laser", category_key: "laser", data: { procedure: "laser", treatment_area: "الوجه", diagnosis: "تصبغات", plan: "جلسة ليزر · واقي شمس" } },
    { id: "peel", ar: "تقشير كيميائي", en: "Chemical peel", category_key: "peel", data: { procedure: "peel", treatment_area: "الوجه", diagnosis: "ملمس غير منتظم", plan: "تقشير سطحي · عناية منزلية" } },
  ],
  dermatology: [
    { id: "acne", ar: "حب شباب", en: "Acne", data: { diagnosis: "حب شباب التهابي", plan: "ريتينويد موضعي · متابعة" } },
    { id: "eczema", ar: "إكزيما", en: "Eczema", data: { diagnosis: "إكزيما تأتبية", plan: "مرطب · كورتيزون خفيف" } },
    { id: "mole", ar: "فحص شامة", en: "Mole check", data: { diagnosis: "شامة سليمة", plan: "مراقبة ABCDE" } },
    { id: "psoriasis", ar: "صدفية", en: "Psoriasis", data: { diagnosis: "صدفية لوحية", plan: "موضعي · متابعة مساحة الآفة" } },
    { id: "wart", ar: "ثآليل", en: "Warts", data: { diagnosis: "ثآليل فيروسية", plan: "تجميد / كي · متابعة" } },
    { id: "rosacea", ar: "وردية", en: "Rosacea", data: { diagnosis: "وردية", plan: "تجنب محفزات · علاج موضعي" } },
  ],
  dental: [
    { id: "checkup", ar: "فحص وتنظيف", en: "Checkup + clean", data: { diagnosis: "فحص دوري", plan: "تنظيف · فلورايد" } },
    { id: "rct", ar: "علاج عصب", en: "Root canal", data: { diagnosis: "التهاب لب", plan: "علاج عصب · تاج لاحق" } },
    { id: "extract", ar: "خلع", en: "Extraction", data: { diagnosis: "ضرس غير قابل للترميم", plan: "خلع جراحي / بسيط" } },
    { id: "filling", ar: "حشوة", en: "Filling", data: { diagnosis: "نخر", plan: "حشوة كمبوزيت · ضبط إطباق" } },
    { id: "crown", ar: "تاج", en: "Crown", data: { diagnosis: "تاج متهالك / بعد عصب", plan: "تحضير · طبعة · تاج دائم" } },
    { id: "implant", ar: "زراعة", en: "Implant", data: { diagnosis: "فقد سن", plan: "تخطيط زراعة · أشعة · مرحلة جراحية" } },
    { id: "whitening", ar: "تبييض", en: "Whitening", data: { diagnosis: "تصبغات", plan: "تبييض عيادي · تعليمات منزلية" } },
    { id: "ortho", ar: "تقويم جلسة", en: "Ortho visit", data: { diagnosis: "متابعة تقويم", plan: "تفعيل أسلاك · موعد لاحق" } },
  ],
};

const EXTRA_CATEGORIES: Partial<Record<SpecialtyCode, CategorySeed[]>> = {
  cosmetic: [
    { key: "botox", name_ar: "بوتوكس", name_en: "Botox", hint_ar: "خطوط التعبير والجبهة", hint_en: "Expression lines & forehead", group: "procedure" },
    { key: "filler", name_ar: "فيلر", name_en: "Filler", hint_ar: "شفاه · خدود · ذقن", hint_en: "Lips · cheeks · chin", group: "procedure" },
    { key: "skinbooster", name_ar: "سكين بوستر", name_en: "Skin booster", hint_ar: "ترطيب ونضارة", hint_en: "Hydration & glow", group: "procedure" },
    { key: "laser", name_ar: "ليزر", name_en: "Laser", hint_ar: "صبغات · شعر · ندب", hint_en: "Pigment · hair · scars", group: "procedure" },
    { key: "peel", name_ar: "تقشير", name_en: "Peel", hint_ar: "تجديد البشرة", hint_en: "Skin renewal", group: "procedure" },
    { key: "other", name_ar: "أخرى", name_en: "Other", hint_ar: "جلسة مخصّصة", hint_en: "Custom session", group: "procedure" },
    { key: "acne", name_ar: "حبوب", name_en: "Acne", hint_ar: "", hint_en: "", group: "concern" },
    { key: "pigmentation", name_ar: "تصبغات", name_en: "Pigmentation", hint_ar: "", hint_en: "", group: "concern" },
    { key: "melasma", name_ar: "كلف", name_en: "Melasma", hint_ar: "", hint_en: "", group: "concern" },
    { key: "scars", name_ar: "ندب", name_en: "Scars", hint_ar: "", hint_en: "", group: "concern" },
    { key: "wrinkles", name_ar: "تجاعيد", name_en: "Wrinkles", hint_ar: "", hint_en: "", group: "concern" },
    { key: "hair", name_ar: "نمو شعر", name_en: "Hair growth", hint_ar: "", hint_en: "", group: "concern" },
  ],
  dental: [
    { key: "pain", name_ar: "ألم", name_en: "Pain", hint_ar: "", hint_en: "", group: "concern" },
    { key: "sensitivity", name_ar: "حساسية", name_en: "Sensitivity", hint_ar: "", hint_en: "", group: "concern" },
    { key: "bleeding-gums", name_ar: "نزيف لثة", name_en: "Bleeding gums", hint_ar: "", hint_en: "", group: "concern" },
    { key: "aesthetic", name_ar: "تجميلي", name_en: "Aesthetic", hint_ar: "", hint_en: "", group: "concern" },
  ],
  ophthalmology: [
    { key: "blurred-vision", name_ar: "ضبابية رؤية", name_en: "Blurred vision", hint_ar: "", hint_en: "", group: "concern" },
    { key: "red-eye", name_ar: "احمرار", name_en: "Red eye", hint_ar: "", hint_en: "", group: "concern" },
    { key: "floaters", name_ar: "عوائم", name_en: "Floaters", hint_ar: "", hint_en: "", group: "concern" },
    { key: "glaucoma-risk", name_ar: "خطر جلوكوما", name_en: "Glaucoma risk", hint_ar: "", hint_en: "", group: "concern" },
  ],
  ent: [
    { key: "earache", name_ar: "ألم أذن", name_en: "Earache", hint_ar: "", hint_en: "", group: "concern" },
    { key: "nasal-obstruction", name_ar: "انسداد أنف", name_en: "Nasal obstruction", hint_ar: "", hint_en: "", group: "concern" },
    { key: "sore-throat", name_ar: "ألم حلق", name_en: "Sore throat", hint_ar: "", hint_en: "", group: "concern" },
    { key: "vertigo", name_ar: "دوار", name_en: "Vertigo", hint_ar: "", hint_en: "", group: "concern" },
  ],
  dermatology: [
    { key: "rash", name_ar: "طفح", name_en: "Rash", hint_ar: "", hint_en: "", group: "concern" },
    { key: "itch", name_ar: "حكة", name_en: "Itch", hint_ar: "", hint_en: "", group: "concern" },
    { key: "mole-change", name_ar: "تغير شامة", name_en: "Mole change", hint_ar: "", hint_en: "", group: "concern" },
    { key: "hair-loss", name_ar: "تساقط شعر", name_en: "Hair loss", hint_ar: "", hint_en: "", group: "concern" },
  ],
};

function emptyDb(): CatalogDb {
  return { version: 1, categories: [], plans: [] };
}

function readDb(): CatalogDb {
  if (typeof window === "undefined") return emptyDb();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyDb();
    const parsed = JSON.parse(raw) as CatalogDb;
    if (!parsed?.categories || !parsed?.plans) return emptyDb();
    return parsed;
  } catch {
    return emptyDb();
  }
}

function writeDb(db: CatalogDb) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w\u0600-\u06FF-]+/g, "")
    .slice(0, 48) || `cat-${Date.now()}`;
}

function nextOrder(values: number[]) {
  return values.length ? Math.max(...values) + 1 : 0;
}

/** Merge registry + specialty extras + default plans by key (never wipe custom rows). */
function seedForClinicSpecialty(db: CatalogDb, clinicId: string, specialty: SpecialtyCode) {
  const spec = getSpecialty(specialty);
  const existingCats = db.categories.filter((c) => c.clinic_id === clinicId && c.specialty === specialty);
  const existingKeys = new Set(existingCats.map((c) => c.key));
  let order = nextOrder(existingCats.map((c) => c.sort_order));

  for (const p of spec.procedures) {
    const key = slugify(p.name_en || p.name_ar);
    if (existingKeys.has(key)) continue;
    db.categories.push({
      id: uid("tcat"),
      clinic_id: clinicId,
      specialty,
      key,
      name_ar: p.name_ar,
      name_en: p.name_en,
      hint_ar: "",
      hint_en: "",
      group: "procedure",
      sort_order: order++,
      is_active: true,
      system: true,
    });
    existingKeys.add(key);
  }

  for (const extra of EXTRA_CATEGORIES[specialty] ?? []) {
    if (existingKeys.has(extra.key)) continue;
    db.categories.push({
      id: uid("tcat"),
      clinic_id: clinicId,
      specialty,
      ...extra,
      sort_order: order++,
      is_active: true,
      system: true,
    });
    existingKeys.add(extra.key);
  }

  const existingPlans = db.plans.filter((p) => p.clinic_id === clinicId && p.specialty === specialty);
  const planKeys = new Set(
    existingPlans.map((p) => p.category_key ? `${p.name_en}::${p.category_key}` : p.name_en),
  );
  // Also track by Arabic system seed id via name_en match from DEFAULT_TEMPLATES
  const seededEn = new Set(existingPlans.map((p) => p.name_en.toLowerCase()));
  let planOrder = nextOrder(existingPlans.map((p) => p.sort_order));

  for (const t of DEFAULT_TEMPLATES[specialty] ?? []) {
    if (seededEn.has(t.en.toLowerCase())) continue;
    const dedupe = t.category_key ? `${t.en}::${t.category_key}` : t.en;
    if (planKeys.has(dedupe)) continue;
    db.plans.push({
      id: uid("tplan"),
      clinic_id: clinicId,
      specialty,
      category_key: t.category_key ?? null,
      name_ar: t.ar,
      name_en: t.en,
      data: { ...t.data },
      sort_order: planOrder++,
      is_active: true,
      system: true,
    });
    planKeys.add(dedupe);
    seededEn.add(t.en.toLowerCase());
  }
}

/** Ensure defaults exist for this clinic+specialty, then return live slices. */
export function ensureTreatmentCatalog(clinicId: string, specialty: SpecialtyCode) {
  const db = readDb();
  seedForClinicSpecialty(db, clinicId, specialty);
  writeDb(db);
  return {
    categories: db.categories
      .filter((c) => c.clinic_id === clinicId && c.specialty === specialty && c.is_active)
      .sort((a, b) => a.sort_order - b.sort_order),
    plans: db.plans
      .filter((p) => p.clinic_id === clinicId && p.specialty === specialty && p.is_active)
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

export function listTreatmentCategories(
  clinicId: string,
  specialty: SpecialtyCode,
  group?: CatalogGroup,
) {
  const { categories } = ensureTreatmentCatalog(clinicId, specialty);
  return group ? categories.filter((c) => c.group === group) : categories;
}

export function listTreatmentPlans(clinicId: string, specialty: SpecialtyCode) {
  return ensureTreatmentCatalog(clinicId, specialty).plans;
}

export function addTreatmentCategory(
  clinicId: string,
  specialty: SpecialtyCode,
  input: {
    name_ar: string;
    name_en?: string;
    hint_ar?: string;
    hint_en?: string;
    group?: CatalogGroup;
    key?: string;
  },
): TreatmentCategory {
  const db = readDb();
  seedForClinicSpecialty(db, clinicId, specialty);
  const key = input.key?.trim() || slugify(input.name_en || input.name_ar);
  const existingKeys = new Set(
    db.categories.filter((c) => c.clinic_id === clinicId && c.specialty === specialty).map((c) => c.key),
  );
  let unique = key;
  let i = 2;
  while (existingKeys.has(unique)) unique = `${key}-${i++}`;

  const maxOrder = Math.max(
    0,
    ...db.categories
      .filter((c) => c.clinic_id === clinicId && c.specialty === specialty)
      .map((c) => c.sort_order),
  );

  const row: TreatmentCategory = {
    id: uid("tcat"),
    clinic_id: clinicId,
    specialty,
    key: unique,
    name_ar: input.name_ar.trim(),
    name_en: (input.name_en || input.name_ar).trim(),
    hint_ar: input.hint_ar?.trim() || "",
    hint_en: input.hint_en?.trim() || "",
    group: input.group ?? "procedure",
    sort_order: maxOrder + 1,
    is_active: true,
    system: false,
  };
  db.categories.push(row);
  writeDb(db);
  return row;
}

export function updateTreatmentCategory(
  id: string,
  patch: Partial<Pick<TreatmentCategory, "name_ar" | "name_en" | "hint_ar" | "hint_en" | "group" | "is_active">>,
) {
  const db = readDb();
  const row = db.categories.find((c) => c.id === id);
  if (!row) return null;
  Object.assign(row, patch);
  writeDb(db);
  return row;
}

export function removeTreatmentCategory(id: string) {
  const db = readDb();
  const row = db.categories.find((c) => c.id === id);
  if (!row) return false;
  row.is_active = false;
  writeDb(db);
  return true;
}

export function addTreatmentPlan(
  clinicId: string,
  specialty: SpecialtyCode,
  input: {
    name_ar: string;
    name_en?: string;
    category_key?: string | null;
    data?: Record<string, string>;
  },
): TreatmentPlanTemplate {
  const db = readDb();
  seedForClinicSpecialty(db, clinicId, specialty);
  const maxOrder = Math.max(
    0,
    ...db.plans.filter((p) => p.clinic_id === clinicId && p.specialty === specialty).map((p) => p.sort_order),
  );
  const row: TreatmentPlanTemplate = {
    id: uid("tplan"),
    clinic_id: clinicId,
    specialty,
    category_key: input.category_key ?? null,
    name_ar: input.name_ar.trim(),
    name_en: (input.name_en || input.name_ar).trim(),
    data: { ...(input.data ?? {}) },
    sort_order: maxOrder + 1,
    is_active: true,
    system: false,
  };
  db.plans.push(row);
  writeDb(db);
  return row;
}

export function updateTreatmentPlan(
  id: string,
  patch: Partial<Pick<TreatmentPlanTemplate, "name_ar" | "name_en" | "category_key" | "data" | "is_active">>,
) {
  const db = readDb();
  const row = db.plans.find((p) => p.id === id);
  if (!row) return null;
  Object.assign(row, patch);
  writeDb(db);
  return row;
}

export function removeTreatmentPlan(id: string) {
  const db = readDb();
  const row = db.plans.find((p) => p.id === id);
  if (!row) return false;
  row.is_active = false;
  writeDb(db);
  return true;
}
