import { NextResponse } from "next/server";
import { registerSchema } from "@/lib/validations";
import { registerUser } from "@/server/services/authService";
import { createUserSession } from "@/lib/auth";
import { handleApiError, parseJsonBody } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const input = registerSchema.parse(body);
    const user = await registerUser(input);
    await createUserSession(user.id);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
