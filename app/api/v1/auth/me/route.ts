import { SrsError, ok, srsErrorResponse } from "@/lib/srs/errors";
import { buildAuthMeFromCookies } from "@/lib/srs/workspace";

export async function GET() {
  try {
    const payload = await buildAuthMeFromCookies();
    return ok(payload);
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return srsErrorResponse(new SrsError("UNAUTHORIZED", "Not authenticated", 401));
    }
    return srsErrorResponse(e);
  }
}
