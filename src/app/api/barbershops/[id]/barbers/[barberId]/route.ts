import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { barberSchema } from "@/lib/validations";
import { deleteBarber, updateBarber } from "@/server/services/barbershopService";

export async function PATCH(request: Request, ctx: RouteContext<"/api/barbershops/[id]/barbers/[barberId]">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { barberId } = await ctx.params;
    const input = barberSchema.parse(await parseJsonBody(request));
    const barber = await updateBarber(barberId, user, input);
    return NextResponse.json({ barber });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, ctx: RouteContext<"/api/barbershops/[id]/barbers/[barberId]">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { barberId } = await ctx.params;
    await deleteBarber(barberId, user);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
