import { ok, SrsError, srsErrorResponse } from "@/lib/srs/errors";
import { listVisits, openVisit } from "@/lib/srs/api-mock";

export async function GET(req: Request) {
  try {
    const org = new URL(req.url).searchParams.get("organization_id") ?? undefined;
    return ok(listVisits(org));
  } catch (e) {
    return srsErrorResponse(e);
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      organization_id?: string;
      clinic_id?: string;
      patient_id?: string;
      doctor_id?: string;
      appointment_id?: string | null;
      chief_complaint?: string | null;
      notes?: string | null;
    };
    if (!body.patient_id || !body.doctor_id) {
      throw new SrsError("VALIDATION_ERROR", "patient_id and doctor_id are required", 422);
    }
    return ok(
      openVisit({
        organization_id: body.organization_id,
        clinic_id: body.clinic_id,
        patient_id: body.patient_id,
        doctor_id: body.doctor_id,
        appointment_id: body.appointment_id,
        chief_complaint: body.chief_complaint,
        notes: body.notes,
      }),
      201,
    );
  } catch (e) {
    return srsErrorResponse(e);
  }
}
