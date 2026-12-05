import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { listAuditLogsServer } from "@/lib/srs/audit";

export async function GET(req: Request) {
  try {
    const org = new URL(req.url).searchParams.get("organization_id");
    return ok(listAuditLogsServer(org));
  } catch (e) {
    return srsErrorResponse(e);
  }
}
