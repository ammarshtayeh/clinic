import { cookies } from "next/headers";
import { ok, SrsError, srsErrorResponse } from "@/lib/srs/errors";
import { loadDb, ADMIN_IDS, findCredentialByUserId } from "@/lib/mock/seed";
import {
  ADMIN_SESSION_COOKIE,
  MOCK_SESSION_COOKIE,
  PHARMACY_SESSION_COOKIE,
} from "@/lib/mock/config";

export async function GET() {
  try {
    const jar = await cookies();
    const pharmacy = jar.get(PHARMACY_SESSION_COOKIE)?.value;
    if (pharmacy) {
      try {
        const parsed = JSON.parse(decodeURIComponent(pharmacy));
        return ok({
          portal: "pharmacy",
          user_id: parsed.user_id,
          full_name: parsed.full_name,
          role: parsed.role,
          organization_id: parsed.pharmacy_id ?? null,
        });
      } catch {
        /* fall through */
      }
    }

    const admin = jar.get(ADMIN_SESSION_COOKIE)?.value;
    if (admin && ADMIN_IDS.includes(admin)) {
      const db = loadDb();
      const profile = db.profiles.find((p) => p.id === admin);
      return ok({
        portal: "admin",
        user_id: admin,
        full_name: profile?.full_name ?? "Admin",
        role: "super_admin",
        organization_id: null,
      });
    }

    const userId = jar.get(MOCK_SESSION_COOKIE)?.value;
    if (!userId) throw new SrsError("UNAUTHORIZED", "Not authenticated", 401);

    const db = loadDb();
    const profile = db.profiles.find((p) => p.id === userId);
    const member = db.clinic_members.find((m) => m.user_id === userId && m.is_active);
    const cred = findCredentialByUserId(userId);

    return ok({
      portal: userId.startsWith("user-lab") || cred?.email?.startsWith("lab@") ? "lab" : "clinic",
      user_id: userId,
      full_name: profile?.full_name ?? "",
      role: member?.role ?? null,
      organization_id: member?.clinic_id ?? null,
      email: cred?.email ?? null,
    });
  } catch (e) {
    return srsErrorResponse(e);
  }
}
