import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { createCheckoutForAppointment } from "@/server/services/paymentService";

const checkoutSchema = z.object({ appointmentId: z.string().min(1) });

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const input = checkoutSchema.parse(await parseJsonBody(request));
    const result = await createCheckoutForAppointment(user, input.appointmentId);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
