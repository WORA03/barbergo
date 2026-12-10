import "server-only";

import type { Prisma, Role } from "@prisma/client";
import { db } from "@/lib/db";
import type { adminBarbershopUpdateSchema, adminUserUpdateSchema } from "@/lib/validations";
import type { z } from "zod";

type Actor = { id: string; role: Role };

export async function requireSystemAdmin(actor: Actor) {
  if (actor.role !== "SYSTEM_ADMIN") throw new Error("FORBIDDEN");
}

export async function getAdminStats(actor: Actor) {
  await requireSystemAdmin(actor);
  const [users, barbershops, appointments, payments, upcomingAppointments] = await Promise.all([
    db.user.count(),
    db.barbershop.count({ where: { isActive: true } }),
    db.appointment.count(),
    db.payment.count({ where: { status: "PAID" } }),
    db.appointment.count({
      where: {
        status: "CONFIRMED",
        date: { gte: new Date(new Date().toISOString().slice(0, 10)) },
      },
    }),
  ]);

  return { users, barbershops, appointments, paidPayments: payments, upcomingAppointments };
}

const adminUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
  barbershop: { select: { id: true, name: true, slug: true } },
} as const;

export async function listUsers(actor: Actor, filters: { q?: string; role?: Role }) {
  await requireSystemAdmin(actor);
  return db.user.findMany({
    where: {
      ...(filters.role ? { role: filters.role } : {}),
      ...(filters.q
        ? {
            OR: [
              { name: { contains: filters.q, mode: "insensitive" } },
              { email: { contains: filters.q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    select: adminUserSelect,
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}

export async function updateUser(actor: Actor, userId: string, input: z.infer<typeof adminUserUpdateSchema>) {
  await requireSystemAdmin(actor);
  if (userId === actor.id && (input.isActive === false || (input.role && input.role !== "SYSTEM_ADMIN"))) {
    throw new Error("CANNOT_DEACTIVATE_SELF");
  }
  return db.user.update({
    where: { id: userId },
    data: {
      ...(input.name ? { name: input.name } : {}),
      ...(input.email ? { email: input.email } : {}),
      ...(input.phone !== undefined ? { phone: input.phone || null } : {}),
      ...(input.role ? { role: input.role } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    },
    select: adminUserSelect,
  });
}

export async function listAdminBarbershops(actor: Actor, filters: { q?: string; active?: boolean }) {
  await requireSystemAdmin(actor);
  return db.barbershop.findMany({
    where: {
      ...(filters.active !== undefined ? { isActive: filters.active } : {}),
      ...(filters.q
        ? {
            OR: [
              { name: { contains: filters.q, mode: "insensitive" } },
              { city: { contains: filters.q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      _count: { select: { services: true, barbers: true, appointments: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
}

export async function updateAdminBarbershop(actor: Actor, barbershopId: string, input: z.infer<typeof adminBarbershopUpdateSchema>) {
  await requireSystemAdmin(actor);
  return db.barbershop.update({
    where: { id: barbershopId },
    data: { ...(input.isActive !== undefined ? { isActive: input.isActive } : {}) },
  });
}

export async function listAdminAppointments(actor: Actor, filters: { status?: string; date?: string }) {
  await requireSystemAdmin(actor);
  const where: Prisma.AppointmentWhereInput = {
    ...(filters.status ? { status: filters.status as never } : {}),
    ...(filters.date ? { date: new Date(`${filters.date}T00:00:00.000Z`) } : {}),
  };
  return db.appointment.findMany({
    where,
    include: {
      customer: { select: { id: true, name: true, email: true } },
      barbershop: { select: { id: true, name: true, slug: true } },
      barber: { select: { id: true, name: true } },
      service: { select: { id: true, name: true, price: true, durationMinutes: true } },
      payment: { select: { id: true, status: true, amount: true } },
    },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
    take: 300,
  });
}
