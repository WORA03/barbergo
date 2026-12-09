import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { barberSchema } from "@/lib/validations";
import { addBarber } from "@/server/services/barbershopService";

export async function POST(request: Request, ctx: RouteContext<"/api/barbershops/[id]/barbers">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const input = barberSchema.parse(await parseJsonBody(request));
    const barber = await addBarber(id, user, input);
    return NextResponse.json({ barber }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
