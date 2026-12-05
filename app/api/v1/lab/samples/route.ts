import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { listLabSamples } from "@/lib/srs/lab-pharmacy-bridge";

export async function GET() {
  try {
    return ok(listLabSamples());
  } catch (e) {
    return srsErrorResponse(e);
  }
}
