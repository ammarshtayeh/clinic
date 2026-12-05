import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { updateMockAppointmentStatus } from "@/lib/srs/api-mock";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const body = (await req.json().catch(() => ({}))) as { reason?: string };
    return ok(updateMockAppointmentStatus(id, "cancelled", { reason: body.reason }));
  } catch (e) {
    return srsErrorResponse(e);
  }
}
