import { NextRequest, NextResponse } from "next/server";
import { PHARMACY_SESSION_COOKIE } from "@/lib/mock/config";
import { matchStaticPharmCredential, STATIC_PHARM_CREDENTIALS } from "@/lib/pharmacy/credentials";
import type { PharmCredential } from "@/lib/pharmacy/types";

const COOKIE_OPTS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
  sameSite: "lax" as const,
  // Never force Secure on localhost — that silently drops the cookie and blocks login
  secure: process.env.NODE_ENV === "production" && process.env.VERCEL === "1",
  httpOnly: false,
};

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { email, password } = body as { email?: string; password?: string };

    if (!email || !password) {
      return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
    }

    const emailNorm = email.trim().toLowerCase();
    let cred: PharmCredential | null = matchStaticPharmCredential(emailNorm, password);

    const extras = (body as { extras?: PharmCredential[] }).extras ?? [];
    if (!cred) {
      cred = extras.find((c) => c.email?.toLowerCase() === emailNorm && c.password === password) ?? null;
    }

    const provisioned = (body as { provisioned?: PharmCredential }).provisioned;
    if (!cred && provisioned?.email?.toLowerCase() === emailNorm && provisioned.password === password) {
      cred = {
        email: provisioned.email,
        password: provisioned.password,
        userId: provisioned.userId,
        full_name: provisioned.full_name,
        role: provisioned.role,
      };
    }

    if (!cred) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const response = NextResponse.json({
      ok: true,
      userId: cred.userId,
      full_name: cred.full_name,
      role: cred.role,
      email: cred.email,
    });
    response.cookies.set(PHARMACY_SESSION_COOKIE, cred.userId, COOKIE_OPTS);
    return response;
  } catch (err) {
    console.error("[pharmacy-session]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(PHARMACY_SESSION_COOKIE, "", { ...COOKIE_OPTS, maxAge: 0 });
  return response;
}

export async function GET(request: NextRequest) {
  const userId = request.cookies.get(PHARMACY_SESSION_COOKIE)?.value;
  if (!userId) return NextResponse.json({ user: null });
  const cred = STATIC_PHARM_CREDENTIALS.find((c) => c.userId === userId);
  if (cred) {
    return NextResponse.json({
      user: { id: cred.userId, email: cred.email, full_name: cred.full_name, role: cred.role, isPharmacy: true },
    });
  }
  return NextResponse.json({ user: { id: userId, isPharmacy: true } });
}
