import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { isMockMode } from "@/lib/mock/config";
import { getSpecialty, type SpecialtyCode } from "@/lib/specialties/registry";
import { PLANS, type PlanTier, type SubscriptionStatus } from "@/lib/types/database";

export async function POST(request: Request) {
  if (isMockMode()) {
    return NextResponse.json({ error: "Use client mock provisioning in mock mode" }, { status: 503 });
  }

  const supabase = await createClient();
  if (!supabase) return NextResponse.json({ error: "Server error" }, { status: 500 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_super_admin")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.is_super_admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const {
    name, city, ownerName, email, password, plan = "basic", specialty = "dental",
  } = body as {
    name: string; city?: string; ownerName?: string; email: string; password: string;
    plan?: PlanTier; specialty?: SpecialtyCode;
  };

  if (!name?.trim() || !email?.trim() || !password?.trim()) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const admin = await createAdminClient();
  if (!admin) return NextResponse.json({ error: "Missing service role" }, { status: 500 });

  const ownerEmail = email.trim().toLowerCase();
  const spec = getSpecialty(specialty);
  const status: SubscriptionStatus = plan === "trial" ? "trialing" : "active";

  const { data: newUser, error: createError } = await admin.auth.admin.createUser({
    email: ownerEmail,
    password: password.trim(),
    email_confirm: true,
    user_metadata: { full_name: ownerName?.trim() || "مالك العيادة", specialty },
  });

  if (createError || !newUser.user) {
    return NextResponse.json({ error: createError?.message ?? "Failed to create user" }, { status: 500 });
  }

  const ownerId = newUser.user.id;

  await admin.from("profiles").upsert({
    id: ownerId,
    full_name: ownerName?.trim() || "مالك العيادة",
    phone: null,
    avatar_url: null,
    is_super_admin: false,
  });

  const { data: clinic, error: clinicError } = await admin.from("clinics").insert({
    name: name.trim(),
    city: city?.trim() || null,
    owner_name: ownerName?.trim() || null,
    email: ownerEmail,
    phone: null,
    address: city?.trim() || null,
    owner_id: ownerId,
    is_active: true,
    logo_url: null,
    plan,
    specialty,
    subscription_status: status,
    monthly_fee: PLANS[plan].price,
    next_billing_date: status === "active" ? new Date(Date.now() + 30 * 864e5).toISOString() : null,
    trial_ends_at: status === "trialing" ? new Date(Date.now() + 14 * 864e5).toISOString() : null,
    patients_count: 0,
    staff_count: 1,
    appointments_30d: 0,
    last_active_at: new Date().toISOString(),
    seats_total: PLANS[plan].seats,
    seats_used: 1,
  }).select("id").single();

  if (clinicError || !clinic) {
    return NextResponse.json({ error: clinicError?.message ?? "Clinic create failed" }, { status: 500 });
  }

  await admin.from("clinic_members").insert({
    clinic_id: clinic.id,
    user_id: ownerId,
    role: "owner",
    is_active: true,
  });

  for (const p of spec.procedures) {
    await admin.from("procedures").insert({
      clinic_id: clinic.id,
      name_ar: p.name_ar,
      name_en: p.name_en,
      price: p.price,
      duration_minutes: p.duration_minutes,
      is_active: true,
    });
  }

  return NextResponse.json({
    ok: true,
    clinic_id: clinic.id,
    owner_id: ownerId,
    email: ownerEmail,
    specialty: spec.label_ar,
  });
}
