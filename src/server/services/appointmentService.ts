import "server-only";

import type { Appointment, Payment, Prisma, Role } from "@prisma/client";
import { db } from "@/lib/db";
import { refundPaymentIntent, stripeIsConfigured } from "@/lib/stripe";
import { timeToMinutes } from "@/lib/utils";
import type { appointmentCreateSchema } from "@/lib/validations";
import { ensureSlotsForServiceDate, serializeService } from "@/server/services/barbershopService";
import type { z } from "zod";

type Actor = { id: string; role: Role };
export type AppointmentWithRelations = Prisma.AppointmentGetPayload<{
  include: {
    barbershop: true;
    barber: true;
    service: true;
    payment: true;
    customer: { select: { id: true; name: true; email: true; phone: true } };
  };
}>;

function serializeAppointment(appointment: AppointmentWithRelations) {
  return {
    ...appointment,
    service: appointment.service ? serializeService(appointment.service) : appointment.service,
    total: Number(appointment.total),
    payment: appointment.payment
      ? { ...appointment.payment, amount: Number(appointment.payment.amount) }
      : appointment.payment,
  };
}

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function appointmentStart(date: Date, startTime: string) {
  return new Date(`${dateKey(date)}T${startTime}:00`);
}

function overlaps(startA: string, endA: string, startB: string, endB: string) {
  return timeToMinutes(startA) < timeToMinutes(endB) && timeToMinutes(endA) > timeToMinutes(startB);
}

async function assertCanManageBarbershop(barbershopId: string, actor: Actor) {
  const shop = await db.barbershop.findUnique({ where: { id: barbershopId } });
  if (!shop) throw new Error("NOT_FOUND");
  if (shop.ownerId !== actor.id && actor.role !== "SYSTEM_ADMIN") throw new Error("FORBIDDEN");
  return shop;
}

export function canCancelAppointment(appointment: Pick<Appointment, "status" | "date" | "startTime">) {
  if (appointment.status === "PENDING_PAYMENT") return true;
  if (appointment.status !== "CONFIRMED") return false;
  const startsAt = appointmentStart(appointment.date, appointment.startTime);
  return startsAt.getTime() > Date.now() + 24 * 60 * 60 * 1000;
}

export async function createAppointment(customerId: string, input: z.infer<typeof appointmentCreateSchema>) {
  const [customer, barbershop, service, barber] = await Promise.all([
    db.user.findUnique({ where: { id: customerId } }),
    db.barbershop.findFirst({ where: { id: input.barbershopId, isActive: true } }),
    db.service.findFirst({ where: { id: input.serviceId, barbershopId: input.barbershopId, isActive: true } }),
    db.barber.findFirst({ where: { id: input.barberId, barbershopId: input.barbershopId, isActive: true } }),
  ]);

  if (!customer?.isActive) throw new Error("UNAUTHORIZED");
  if (!barbershop) throw new Error("NOT_FOUND");
  if (!service) throw new Error("SERVICE_NOT_FOUND");
  if (!barber) throw new Error("BARBER_NOT_FOUND");

  const slots = await ensureSlotsForServiceDate({
    barbershopId: barbershop.id,
    barberId: barber.id,
    serviceId: service.id,
    date: input.date,
  });
  const slot = slots.find((item) => item.startTime === input.startTime);
  if (!slot || slot.status !== "AVAILABLE") throw new Error("SLOT_UNAVAILABLE");

  const date = new Date(`${input.date}T00:00:00.000Z`);

  return db.$transaction(async (tx) => {
    await tx.barber.update({ where: { id: barber.id }, data: { updatedAt: new Date() } });

    const freshSlot = await tx.appointmentSlot.findUnique({ where: { id: slot.id } });
    if (!freshSlot || freshSlot.status !== "AVAILABLE") throw new Error("SLOT_UNAVAILABLE");

    const appointments = await tx.appointment.findMany({
      where: { barberId: barber.id, date, status: { not: "CANCELLED" } },
      select: { startTime: true, endTime: true },
    });
    const hasConflict = appointments.some((appointment) =>
      overlaps(input.startTime, freshSlot.endTime, appointment.startTime, appointment.endTime),
    );
    if (hasConflict) throw new Error("SLOT_UNAVAILABLE");

    const appointment = await tx.appointment.create({
      data: {
        customerId: customer.id,
        barbershopId: barbershop.id,
        barberId: barber.id,
        serviceId: service.id,
        slotId: freshSlot.id,
        date,
        startTime: input.startTime,
        endTime: freshSlot.endTime,
        status: "PENDING_PAYMENT",
        notes: input.notes || null,
        total: service.price,
        payment: {
          create: {
            amount: service.price,
            currency: "usd",
            status: "PENDING",
          },
        },
      },
      include: {
        barbershop: true,
        barber: true,
        service: true,
        payment: true,
        customer: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    await tx.appointmentSlot.update({ where: { id: freshSlot.id }, data: { status: "RESERVED" } });
    return serializeAppointment(appointment);
  });
}

export async function getAppointmentForUser(appointmentId: string, user: Actor) {
  const appointment = await db.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      barbershop: true,
      barber: true,
      service: true,
      payment: true,
      customer: { select: { id: true, name: true, email: true, phone: true } },
    },
  });
  if (!appointment) throw new Error("NOT_FOUND");

  const isCustomer = appointment.customerId === user.id;
  const isShopOwner = appointment.barbershop.ownerId === user.id;
  const isAdmin = user.role === "SYSTEM_ADMIN";
  if (!isCustomer && !isShopOwner && !isAdmin) throw new Error("FORBIDDEN");
  return serializeAppointment(appointment);
}

export async function listCustomerAppointments(customerId: string) {
  const appointments = await db.appointment.findMany({
    where: { customerId },
    include: {
      barbershop: true,
      barber: true,
      service: true,
      payment: true,
    },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
    take: 100,
  });
  return appointments.map((appointment) =>
    serializeAppointment({ ...appointment, customer: { id: customerId, name: "", email: "", phone: null } }),
  );
}

export async function listBarbershopAppointments(barbershopId: string, actor: Actor, filters: { status?: string; date?: string }) {
  await assertCanManageBarbershop(barbershopId, actor);
  const appointments = await db.appointment.findMany({
    where: {
      barbershopId,
      ...(filters.status ? { status: filters.status as never } : {}),
      ...(filters.date ? { date: new Date(`${filters.date}T00:00:00.000Z`) } : {}),
    },
    include: {
      barbershop: true,
      barber: true,
      service: true,
      payment: true,
      customer: { select: { id: true, name: true, email: true, phone: true } },
    },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
    take: 200,
  });
  return appointments.map(serializeAppointment);
}

export async function listAllAppointments(actor: Actor, filters: { status?: string; date?: string }) {
  if (actor.role !== "SYSTEM_ADMIN") throw new Error("FORBIDDEN");
  const appointments = await db.appointment.findMany({
    where: {
      ...(filters.status ? { status: filters.status as never } : {}),
      ...(filters.date ? { date: new Date(`${filters.date}T00:00:00.000Z`) } : {}),
    },
    include: {
      barbershop: true,
      barber: true,
      service: true,
      payment: true,
      customer: { select: { id: true, name: true, email: true, phone: true } },
    },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
    take: 300,
  });
  return appointments.map(serializeAppointment);
}

export async function cancelAppointment(appointmentId: string, user: Actor, reason?: string) {
  const appointment = await db.appointment.findUnique({
    where: { id: appointmentId },
    include: { payment: true, barbershop: true },
  });
  if (!appointment) throw new Error("NOT_FOUND");

  const isCustomer = appointment.customerId === user.id;
  const isShopOwner = appointment.barbershop.ownerId === user.id;
  const isAdmin = user.role === "SYSTEM_ADMIN";
  if (!isCustomer && !isShopOwner && !isAdmin) throw new Error("FORBIDDEN");
  if (appointment.status === "CANCELLED") throw new Error("CONFLICT");
  if (!canCancelAppointment(appointment)) throw new Error("CANCELLATION_NOT_ALLOWED");

  if (appointment.payment?.status === "PAID" && appointment.payment.stripePaymentIntentId) {
    await refundPaymentIntent(appointment.payment.stripePaymentIntentId);
  }

  return db.$transaction(async (tx) => {
    const updated = await tx.appointment.update({
      where: { id: appointmentId },
      data: {
        status: "CANCELLED",
        cancelReason: reason || null,
        payment: appointment.payment
          ? {
              update: {
                status: appointment.payment.status === "PAID" ? "REFUNDED" : "EXPIRED",
              },
            }
          : undefined,
      },
      include: {
        barbershop: true,
        barber: true,
        service: true,
        payment: true,
        customer: { select: { id: true, name: true, email: true, phone: true } },
      },
    });

    await tx.appointmentSlot.update({
      where: { id: appointment.slotId },
      data: { status: "AVAILABLE" },
    });

    return serializeAppointment(updated);
  });
}

export async function markAppointmentPaymentFailed(appointmentId: string) {
  await db.$transaction([
    db.payment.updateMany({
      where: { appointmentId, status: "PENDING" },
      data: { status: "FAILED" },
    }),
    db.appointmentSlot.updateMany({
      where: { appointment: { id: appointmentId }, status: "RESERVED" },
      data: { status: "AVAILABLE" },
    }),
    db.appointment.updateMany({
      where: { id: appointmentId, status: "PENDING_PAYMENT" },
      data: { status: "CANCELLED", cancelReason: "Pago no completado" },
    }),
  ]);
}
