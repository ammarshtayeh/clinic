import { NextResponse } from "next/server";
import { resolveUnifiedLogin } from "@/lib/auth/unified";
import {
  ADMIN_SESSION_COOKIE,
  isMockMode,
  MOCK_SESSION_COOKIE,
  PHARMACY_SESSION_COOKIE,
} from "@/lib/mock/config";
import type { PharmCredential } from "@/lib/pharmacy/types";

const COOKIE_OPTS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production" && process.env.VERCEL === "1",
  httpOnly: false,
};

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { email, password } = body as { email?: string; password?: string };
    const extras = ((body as { extras?: PharmCredential[] }).extras ?? []).filter(Boolean);

    if (!email || !password) {
      return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
    }

    // Pharmacy works in mock and non-mock (isolated island).
    const match = resolveUnifiedLogin(email, password, extras);

    if (!match) {
      // Outside mock mode, clinic/lab/admin must go through Supabase on the client.
      if (!isMockMode()) {
        return NextResponse.json(
          { error: "No isolated portal match", code: "TRY_SUPABASE" },
          { status: 404 },
        );
      }
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    if (!isMockMode() && match.portal !== "pharmacy") {
      return NextResponse.json(
        { error: "Use Supabase for this portal", code: "TRY_SUPABASE", portal: match.portal },
        { status: 404 },
      );
    }

    const response = NextResponse.json({
      ok: true,
      portal: match.portal,
      redirect: match.redirect,
      userId: match.userId,
      email: match.email,
      ...(match.portal === "pharmacy"
        ? { full_name: match.full_name, role: match.role }
        : {}),
    });

    // Clear other portal cookies so sessions don't collide.
    response.cookies.set(MOCK_SESSION_COOKIE, "", { ...COOKIE_OPTS, maxAge: 0 });
    response.cookies.set(ADMIN_SESSION_COOKIE, "", { ...COOKIE_OPTS, maxAge: 0 });
    response.cookies.set(PHARMACY_SESSION_COOKIE, "", { ...COOKIE_OPTS, maxAge: 0 });

    if (match.portal === "pharmacy") {
      response.cookies.set(PHARMACY_SESSION_COOKIE, match.userId, COOKIE_OPTS);
    } else if (match.portal === "admin") {
      response.cookies.set(ADMIN_SESSION_COOKIE, match.userId, COOKIE_OPTS);
    } else {
      // clinic + lab share the clinic mock session cookie (lab middleware already does this)
      response.cookies.set(MOCK_SESSION_COOKIE, match.userId, COOKIE_OPTS);
    }

    return response;
  } catch (err) {
    console.error("[unified-login]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
