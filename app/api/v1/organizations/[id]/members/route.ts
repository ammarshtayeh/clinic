import { ok, srsErrorResponse } from "@/lib/srs/errors";
import { getMockMembers, getMockOrganization } from "@/lib/srs/api-mock";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    getMockOrganization(id);
    return ok(getMockMembers(id));
  } catch (e) {
    return srsErrorResponse(e);
  }
}
