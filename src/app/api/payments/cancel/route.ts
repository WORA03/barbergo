import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { cancelAppointment } from "@/server/services/appointmentService";

const cancelSchema = z.object({ appointmentId: z.string().min(1) });

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const input = cancelSchema.parse(await parseJsonBody(request));
    const appointment = await cancelAppointment(input.appointmentId, user, "Pago cancelado por el usuario");
    return NextResponse.json({ appointment });
  } catch (error) {
    return handleApiError(error);
  }
}
