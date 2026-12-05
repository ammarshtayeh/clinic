import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { updateMockAppointmentStatus } from "@/lib/srs/api-mock";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    return ok(updateMockAppointmentStatus(id, "checked_in"));
  } catch (e) {
    return srsErrorResponse(e);
  }
}
