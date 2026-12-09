import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, unauthorized } from "@/lib/api";
import { getAdminStats } from "@/server/services/adminService";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const stats = await getAdminStats(user);
    return NextResponse.json({ stats });
  } catch (error) {
    return handleApiError(error);
  }
}
