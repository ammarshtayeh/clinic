import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { listLabResults } from "@/lib/srs/lab-pharmacy-bridge";

export async function GET(req: Request) {
  try {
    const all = new URL(req.url).searchParams.get("all") === "1";
    return ok(listLabResults({ all }));
  } catch (e) {
    return srsErrorResponse(e);
  }
}
