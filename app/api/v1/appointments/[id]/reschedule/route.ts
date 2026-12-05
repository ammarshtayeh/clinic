import { ok, SrsError, srsErrorResponse } from "@/lib/srs/errors";
import { rescheduleMockAppointment } from "@/lib/srs/api-mock";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const body = (await req.json().catch(() => ({}))) as {
      appointment_date?: string;
      start_time?: string;
      reason?: string;
    };
    if (!body.appointment_date || !body.start_time) {
      throw new SrsError("VALIDATION_ERROR", "appointment_date and start_time are required", 422);
    }
    return ok(
      rescheduleMockAppointment(id, {
        appointment_date: body.appointment_date,
        start_time: body.start_time,
        reason: body.reason,
      }),
    );
  } catch (e) {
    return srsErrorResponse(e);
  }
}
