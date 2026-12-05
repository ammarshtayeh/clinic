import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { listMedicines } from "@/lib/srs/lab-pharmacy-bridge";

export async function GET() {
  try {
    return ok(listMedicines());
  } catch (e) {
    return srsErrorResponse(e);
  }
}
