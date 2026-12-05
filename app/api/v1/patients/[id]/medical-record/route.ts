import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { medicalRecordSummary } from "@/lib/srs/api-mock";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    return ok(medicalRecordSummary(id));
  } catch (e) {
    return srsErrorResponse(e);
  }
}
