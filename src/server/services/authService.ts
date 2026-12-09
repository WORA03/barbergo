import "server-only";

import bcrypt from "bcryptjs";
import type { User } from "@prisma/client";
import { db } from "@/lib/db";
import type { loginSchema, passwordSchema, profileSchema, registerSchema } from "@/lib/validations";
import type { z } from "zod";

const SALT_ROUNDS = 10;

export type PublicUser = Pick<User, "id" | "email" | "name" | "phone" | "role" | "createdAt">;

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export async function registerUser(input: z.infer<typeof registerSchema>): Promise<PublicUser> {
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) throw new Error("EMAIL_ALREADY_EXISTS");

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  const user = await db.user.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone || null,
      passwordHash,
      role: "CUSTOMER",
    },
  });

  return toPublicUser(user);
}

export async function authenticateUser(input: z.infer<typeof loginSchema>) {
  const user = await db.user.findUnique({ where: { email: input.email } });
  if (!user?.isActive) return null;

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) return null;
  return user;
}

export async function updateProfile(userId: string, input: z.infer<typeof profileSchema>) {
  const user = await db.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      phone: input.phone || null,
    },
  });
  return toPublicUser(user);
}

export async function changePassword(userId: string, input: z.infer<typeof passwordSchema>) {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  const valid = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!valid) throw new Error("INVALID_CURRENT_PASSWORD");

  await db.user.update({
    where: { id: userId },
    data: { passwordHash: await bcrypt.hash(input.newPassword, SALT_ROUNDS) },
  });
}
