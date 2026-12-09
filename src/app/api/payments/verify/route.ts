import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { verifyCheckoutForAppointment } from "@/server/services/paymentService";

const verifySchema = z.object({
  appointmentId: z.string().min(1),
  sessionId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const input = verifySchema.parse(await parseJsonBody(request));
    const result = await verifyCheckoutForAppointment(user, input.appointmentId, input.sessionId);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
