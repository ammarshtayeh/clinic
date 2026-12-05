import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { signVisit } from "@/lib/srs/api-mock";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const body = (await req.json().catch(() => ({}))) as { actor_id?: string };
    return ok(signVisit(id, body.actor_id));
  } catch (e) {
    return srsErrorResponse(e);
  }
}
