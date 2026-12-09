import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { profileSchema } from "@/lib/validations";
import { updateProfile } from "@/server/services/authService";
import { handleApiError, parseJsonBody, unauthorized } from "@/lib/api";

export async function PATCH(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return unauthorized();
    const input = profileSchema.parse(await parseJsonBody(request));
    const updated = await updateProfile(user.id, input);
    return NextResponse.json({ user: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
