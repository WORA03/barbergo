import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, unauthorized } from "@/lib/api";
import { getAppointmentForUser } from "@/server/services/appointmentService";

export async function GET(_request: Request, ctx: RouteContext<"/api/appointments/[id]">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const appointment = await getAppointmentForUser(id, user);
    return NextResponse.json({ appointment });
  } catch (error) {
    return handleApiError(error);
  }
}
