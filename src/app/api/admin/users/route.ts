import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, unauthorized } from "@/lib/api";
import { roleFilterSchema } from "@/lib/validations";
import { listUsers } from "@/server/services/adminService";

export async function GET(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const { searchParams } = new URL(request.url);
    const users = await listUsers(user, {
      q: searchParams.get("q") ?? undefined,
      role: roleFilterSchema.parse(searchParams.get("role") ?? undefined),
    });
    return NextResponse.json({ users });
  } catch (error) {
    return handleApiError(error);
  }
}
