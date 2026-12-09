import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { cancelAppointment } from "@/server/services/appointmentService";

const cancelSchema = z.object({ reason: z.string().trim().max(300).optional() }).optional();

export async function POST(request: Request, ctx: RouteContext<"/api/appointments/[id]/cancel">) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { id } = await ctx.params;
    const body = await parseJsonBody(request).catch(() => ({}));
    const input = cancelSchema.parse(body ?? {});
    const appointment = await cancelAppointment(id, user, input?.reason);
    return NextResponse.json({ appointment });
  } catch (error) {
    return handleApiError(error);
  }
}
