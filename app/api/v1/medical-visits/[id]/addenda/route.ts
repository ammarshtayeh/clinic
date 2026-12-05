import { ok, SrsError, srsErrorResponse } from "@/lib/srs/errors";
import { addVisitAddendum } from "@/lib/srs/api-mock";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const body = (await req.json().catch(() => ({}))) as {
      body?: string;
      reason?: string;
      created_by?: string;
    };
    if (!body.body || !body.reason) {
      throw new SrsError("VALIDATION_ERROR", "body and reason are required", 422);
    }
    return ok(
      addVisitAddendum(id, {
        body: body.body,
        reason: body.reason,
        created_by: body.created_by,
      }),
    );
  } catch (e) {
    return srsErrorResponse(e);
  }
}
