import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, unauthorized } from "@/lib/api";
import { listAllAppointments } from "@/server/services/appointmentService";

export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { searchParams } = new URL(request.url);
    const appointments = await listAllAppointments(user, {
      status: searchParams.get("status") ?? undefined,
      date: searchParams.get("date") ?? undefined,
    });
    return NextResponse.json({ appointments });
  } catch (error) {
    return handleApiError(error);
  }
}
