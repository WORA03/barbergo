import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, unauthorized } from "@/lib/api";
import { appointmentStatusFilterSchema, dateFilterSchema } from "@/lib/validations";
import { listBarbershopAppointments } from "@/server/services/appointmentService";

export async function GET(request: Request, ctx: RouteContext<"/api/barbershops/[id]/reservations">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const { searchParams } = new URL(request.url);
    const appointments = await listBarbershopAppointments(id, user, {
      status: appointmentStatusFilterSchema.parse(searchParams.get("status") ?? undefined),
      date: dateFilterSchema.parse(searchParams.get("date") ?? undefined),
    });
    return NextResponse.json({ appointments });
  } catch (error) {
    return handleApiError(error);
  }
}
