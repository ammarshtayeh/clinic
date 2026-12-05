import { cookies } from "next/headers";
import { SrsError, ok, srsErrorResponse } from "@/lib/srs/errors";
import { WORKSPACE_ORG_COOKIE } from "@/lib/mock/config";
import { buildAuthMeFromCookies } from "@/lib/srs/workspace";

/** POST — switch active workspace / organization (SRS FR-WS-04). */
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      organization_id?: string;
      membership_id?: string;
    };
    const me = await buildAuthMeFromCookies();
    const target =
      me.memberships.find((m) => m.id === body.membership_id) ??
      me.memberships.find((m) => m.organization_id === body.organization_id);

    if (!target) {
      throw new SrsError("VALIDATION_ERROR", "Membership not found for this user", 422);
    }

    const jar = await cookies();
    jar.set(WORKSPACE_ORG_COOKIE, target.organization_id, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    const refreshed = await buildAuthMeFromCookies();
    return ok({
      ...refreshed,
      needs_workspace_pick: false,
      redirect: target.home_href,
    });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return srsErrorResponse(new SrsError("UNAUTHORIZED", "Not authenticated", 401));
    }
    return srsErrorResponse(e);
  }
}
