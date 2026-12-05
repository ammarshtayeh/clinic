import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { listMockPrescriptions } from "@/lib/srs/api-mock";

export async function GET(req: Request) {
  try {
    const org = new URL(req.url).searchParams.get("organization_id") ?? undefined;
    return ok(listMockPrescriptions(org));
  } catch (e) {
    return srsErrorResponse(e);
  }
}
