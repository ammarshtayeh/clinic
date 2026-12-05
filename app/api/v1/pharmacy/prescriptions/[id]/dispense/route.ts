import { ok, srsErrorResponse, SrsError } from "@/lib/srs/errors";
import { dispensePrescription } from "@/lib/srs/lab-pharmacy-bridge";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const body = await req.json().catch(() => ({}));
    const lines = body.lines as { drug_id: string; qty: number }[] | undefined;
    if (!lines?.length) throw new SrsError("VALIDATION_ERROR", "lines required");
    return ok(dispensePrescription(id, lines), 201);
  } catch (e) {
    return srsErrorResponse(e);
  }
}
