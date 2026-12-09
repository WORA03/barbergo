import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { businessHoursSchema } from "@/lib/validations";
import { setBusinessHours } from "@/server/services/barbershopService";

export async function PUT(request: Request, ctx: RouteContext<"/api/barbershops/[id]/hours">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const hours = businessHoursSchema.parse(await parseJsonBody(request));
    await setBusinessHours(id, user, hours);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
