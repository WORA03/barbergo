import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { adminBarbershopUpdateSchema } from "@/lib/validations";
import { updateAdminBarbershop } from "@/server/services/adminService";

export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/barbershops/[id]">) {
  try {
    const actor = await getSessionUser();
    if (!actor) return unauthorized();
    const { id } = await ctx.params;
    const input = adminBarbershopUpdateSchema.parse(await parseJsonBody(request));
    const barbershop = await updateAdminBarbershop(actor, id, input);
    return NextResponse.json({ barbershop });
  } catch (error) {
    return handleApiError(error);
  }
}
