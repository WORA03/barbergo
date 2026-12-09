import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations";
import { authenticateUser } from "@/server/services/authService";
import { createUserSession } from "@/lib/auth";
import { handleApiError, parseJsonBody } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const input = loginSchema.parse(body);
    const user = await authenticateUser(input);
    if (!user) throw new Error("INVALID_CREDENTIALS");
    await createUserSession(user.id);
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
