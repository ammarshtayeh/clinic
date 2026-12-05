import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { listInventory } from "@/lib/srs/lab-pharmacy-bridge";

export async function GET() {
  try {
    return ok(listInventory());
  } catch (e) {
    return srsErrorResponse(e);
  }
}
