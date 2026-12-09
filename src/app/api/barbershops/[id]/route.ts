import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, notFound, parseJsonBody, unauthorized } from "@/lib/api";
import { barbershopSchema } from "@/lib/validations";
import { getBarbershopById, updateBarbershop } from "@/server/services/barbershopService";

export async function GET(_request: Request, ctx: RouteContext<"/api/barbershops/[id]">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const shop = await getBarbershopById(id);
    if (!shop) return notFound();
    if (shop.ownerId !== user.id && user.role !== "SYSTEM_ADMIN") {
      return NextResponse.json({ error: "No tienes permisos para ver esta barbería." }, { status: 403 });
    }
    return NextResponse.json({ barbershop: shop });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, ctx: RouteContext<"/api/barbershops/[id]">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const input = barbershopSchema.parse(await parseJsonBody(request));
    const shop = await updateBarbershop(id, user, input);
    return NextResponse.json({ barbershop: shop });
  } catch (error) {
    return handleApiError(error);
  }
}
