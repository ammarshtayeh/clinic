import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { approveLabResult } from "@/lib/srs/lab-pharmacy-bridge";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    return ok(approveLabResult(id));
  } catch (e) {
    return srsErrorResponse(e);
  }
}
