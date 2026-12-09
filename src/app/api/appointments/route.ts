import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { appointmentCreateSchema } from "@/lib/validations";
import { createAppointment, listCustomerAppointments } from "@/server/services/appointmentService";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const appointments = await listCustomerAppointments(user.id);
    return NextResponse.json({ appointments });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const input = appointmentCreateSchema.parse(await parseJsonBody(request));
    const appointment = await createAppointment(user.id, input);
    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
