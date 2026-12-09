import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";
import { passwordSchema } from "@/lib/validations";
import { changePassword } from "@/server/services/authService";

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const input = passwordSchema.parse(await parseJsonBody(request));
    await changePassword(user.id, input);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
