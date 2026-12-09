import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { serviceSchema } from "@/lib/validations";
import { deleteService, updateService } from "@/server/services/barbershopService";

export async function PATCH(request: Request, ctx: RouteContext<"/api/services/[id]">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const input = serviceSchema.parse(await parseJsonBody(request));
    const service = await updateService(id, user, input);
    return NextResponse.json({ service });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/services/[id]">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    await deleteService(id, user);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
