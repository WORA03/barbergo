import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, unauthorized } from "@/lib/api";
import { listAdminBarbershops } from "@/server/services/adminService";

export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { searchParams } = new URL(request.url);
    const activeParam = searchParams.get("active");
    const barbershops = await listAdminBarbershops(user, {
      q: searchParams.get("q") ?? undefined,
      active: activeParam === null ? undefined : activeParam === "true",
    });
    return NextResponse.json({ barbershops });
  } catch (error) {
    return handleApiError(error);
  }
}
