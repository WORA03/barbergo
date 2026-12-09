import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, unauthorized } from "@/lib/api";
import { deleteBarbershopImage } from "@/server/services/barbershopService";

export async function DELETE(_request: Request, ctx: RouteContext<"/api/barbershops/[id]/images/[imageId]">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { imageId } = await ctx.params;
    await deleteBarbershopImage(imageId, user);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
