import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { db } from "@/lib/db";
import {
  clearSessionCookie,
  createSessionToken,
  SESSION_COOKIE_NAME,
  setSessionCookie,
  verifySessionToken,
} from "@/lib/session";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: Role;
  isActive: boolean;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const payload = await verifySessionToken(token);
    const user = await db.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        isActive: true,
      },
    });

    if (!user?.isActive) return null;
    return user;
  } catch {
    return null;
  }
}

export async function requireUser(redirectTo = "/login") {
  const user = await getSessionUser();
  if (!user) redirect(redirectTo);
  return user;
}

export async function requireRole(roles: Role[], redirectTo = "/dashboard") {
  const user = await requireUser(redirectTo);
  if (!roles.includes(user.role)) redirect("/dashboard");
  return user;
}

export async function createUserSession(userId: string) {
  const token = await createSessionToken(userId);
  await setSessionCookie(token);
}

export async function destroyUserSession() {
  await clearSessionCookie();
}
