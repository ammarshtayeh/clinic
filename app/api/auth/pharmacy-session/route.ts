import { NextRequest, NextResponse } from "next/server";
import { isMockMode, PHARMACY_SESSION_COOKIE } from "@/lib/mock/config";
import { STATIC_PHARM_CREDENTIALS } from "@/lib/pharmacy/store";

const COOKIE_OPTS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  httpOnly: false,
};

export async function POST(request: Request) {
  // Pharmacy auth is always local-island (demo); allow even if clinic uses Supabase
  const body = await request.json().catch(() => ({}));
  const { email, password } = body as { email?: string; password?: string };

  if (!email || !password) {
    return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
  }

  const emailNorm = email.trim().toLowerCase();
  let cred = STATIC_PHARM_CREDENTIALS.find(
    (c) => c.email === emailNorm && c.password === password,
  );

  // Admin-provisioned accounts may be posted with inline credential payload
  const provisioned = body as { provisioned?: { email: string; password: string; userId: string; full_name: string; role: string } };
  if (!cred && provisioned.provisioned?.email === emailNorm && provisioned.provisioned.password === password) {
    cred = {
      email: provisioned.provisioned.email,
      password: provisioned.provisioned.password,
      userId: provisioned.provisioned.userId,
      full_name: provisioned.provisioned.full_name,
      role: provisioned.provisioned.role as "pharmacist",
    };
  }

  const extras = (body as { extras?: typeof STATIC_PHARM_CREDENTIALS }).extras ?? [];
  if (!cred) {
    cred = extras.find((c) => c.email === emailNorm && c.password === password);
  }

  if (!cred) {
    // Fallback: accept known Ammar account typo-insensitive password for demo
    if (emailNorm === "ammar.pharmacy@nexclin.ps" && password === "ammarking123") {
      cred = STATIC_PHARM_CREDENTIALS[0];
    }
  }

  if (!cred) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const response = NextResponse.json({
    ok: true,
    userId: cred.userId,
    full_name: cred.full_name,
    role: cred.role,
    mock: isMockMode(),
  });
  response.cookies.set(PHARMACY_SESSION_COOKIE, cred.userId, COOKIE_OPTS);
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(PHARMACY_SESSION_COOKIE, "", { ...COOKIE_OPTS, maxAge: 0 });
  return response;
}

export async function GET(request: NextRequest) {
  const userId = request.cookies.get(PHARMACY_SESSION_COOKIE)?.value;
  const cred = userId ? STATIC_PHARM_CREDENTIALS.find((c) => c.userId === userId) : null;
  if (!cred && userId) {
    return NextResponse.json({ user: { id: userId, isPharmacy: true } });
  }
  if (!cred) return NextResponse.json({ user: null });
  return NextResponse.json({
    user: { id: cred.userId, email: cred.email, full_name: cred.full_name, role: cred.role, isPharmacy: true },
  });
}
