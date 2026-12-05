import { ok, srsErrorResponse, SrsError } from "@/lib/srs/errors";
import { createMockAppointment, listMockAppointments } from "@/lib/srs/api-mock";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const org = url.searchParams.get("organization_id") ?? undefined;
    return ok(listMockAppointments(org ?? undefined));
  } catch (e) {
    return srsErrorResponse(e);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    if (!body.patient_id || !body.appointment_date || !body.start_time) {
      throw new SrsError("VALIDATION_ERROR", "patient_id, appointment_date, start_time required");
    }
    const row = createMockAppointment(body);
    return ok(row, 201);
  } catch (e) {
    return srsErrorResponse(e);
  }
}
