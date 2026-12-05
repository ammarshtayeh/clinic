import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { approveLabResult } from "@/lib/srs/lab-pharmacy-bridge";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const body = (await req.json().catch(() => ({}))) as { actor_id?: string };
    return ok(approveLabResult(id, body.actor_id ?? "api-approver"));
  } catch (e) {
    return srsErrorResponse(e);
  }
}
