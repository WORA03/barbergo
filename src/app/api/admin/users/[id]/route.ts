import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { adminUserUpdateSchema } from "@/lib/validations";
import { updateUser } from "@/server/services/adminService";

export async function PATCH(request: Request, ctx: RouteContext<"/api/admin/users/[id]">) {
  try {
    const actor = await getSessionUser();
    if (!actor) return unauthorized();
    const { id } = await ctx.params;
    const input = adminUserUpdateSchema.parse(await parseJsonBody(request));
    const user = await updateUser(actor, id, input);
    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error);
  }
}
