import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { getMockOrganizations } from "@/lib/srs/api-mock";

export async function GET() {
  try {
    return ok(getMockOrganizations());
  } catch (e) {
    return srsErrorResponse(e);
  }
}
