import "server-only";

import { db } from "@/lib/db";
import {
  createAppointmentCheckoutSession,
  retrieveCheckoutSession,
  stripeIsConfigured,
} from "@/lib/stripe";
import { getAppointmentForUser } from "@/server/services/appointmentService";
import type { SessionUser } from "@/lib/auth";

type CheckoutSession = Awaited<ReturnType<typeof retrieveCheckoutSession>>;

export function paymentProviderStatus() {
  return { configured: stripeIsConfigured() };
}

async function getPayableAppointment(appointmentId: string, user: SessionUser) {
  const appointment = await db.appointment.findUnique({
    where: { id: appointmentId },
    include: { payment: true, barbershop: true, service: true },
  });
  if (!appointment) throw new Error("NOT_FOUND");
  if (appointment.customerId !== user.id) throw new Error("FORBIDDEN");
  if (appointment.status !== "PENDING_PAYMENT") throw new Error("CONFLICT");
  if (!appointment.payment || appointment.payment.status !== "PENDING") throw new Error("CONFLICT");
  return appointment;
}

export async function createCheckoutForAppointment(user: SessionUser, appointmentId: string) {
  const appointment = await getPayableAppointment(appointmentId, user);
  const payment = appointment.payment;
  if (!payment) throw new Error("NOT_FOUND");

  const session = await createAppointmentCheckoutSession({
    appointmentId: appointment.id,
    paymentId: payment.id,
    amount: Number(payment.amount),
    description: `${appointment.service.name} - ${appointment.barbershop.name}`,
    customerEmail: user.email,
  });

  if (!session.url) throw new Error("PAYMENT_NOT_CONFIGURED");

  await db.payment.update({
    where: { id: payment.id },
    data: { stripeCheckoutId: session.id },
  });

  return { checkoutUrl: session.url, sessionId: session.id };
}

export async function verifyCheckoutForAppointment(user: SessionUser, appointmentId: string, sessionId: string) {
  const existing = await db.appointment.findUnique({
    where: { id: appointmentId },
    include: { payment: true },
  });
  if (!existing) throw new Error("NOT_FOUND");
  if (existing.customerId !== user.id) throw new Error("FORBIDDEN");

  // The webhook may have already confirmed this appointment; treat as paid.
  if (existing.status === "CONFIRMED" && existing.payment?.status === "PAID") {
    return { paid: true, appointment: await getAppointmentForUser(appointmentId, user) };
  }

  const appointment = await getPayableAppointment(appointmentId, user);
  const payment = appointment.payment;
  if (!payment) throw new Error("NOT_FOUND");

  const session = await retrieveCheckoutSession(sessionId);
  if (session.metadata?.appointmentId !== appointment.id || session.metadata?.paymentId !== payment.id) {
    throw new Error("FORBIDDEN");
  }

  if (session.payment_status !== "paid") {
    return { paid: false, appointment: await getAppointmentForUser(appointment.id, user) };
  }

  await markCheckoutSessionPaid(session);
  return { paid: true, appointment: await getAppointmentForUser(appointment.id, user) };
}

async function markCheckoutSessionPaid(session: CheckoutSession) {
  const appointmentId = session.metadata?.appointmentId;
  const paymentId = session.metadata?.paymentId;
  if (!appointmentId || !paymentId) return;

  const payment = await db.payment.findUnique({ where: { id: paymentId }, include: { appointment: true } });
  if (!payment || payment.appointmentId !== appointmentId) return;
  if (payment.status === "PAID") return;

  await db.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        status: "PAID",
        paidAt: new Date(),
        stripeCheckoutId: session.id,
        stripePaymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : null,
      },
    });
    await tx.appointment.update({
      where: { id: appointmentId },
      data: { status: "CONFIRMED" },
    });
    await tx.appointmentSlot.update({
      where: { id: payment.appointment.slotId },
      data: { status: "BOOKED" },
    });
  });
}

async function markCheckoutSessionExpired(session: CheckoutSession) {
  const appointmentId = session.metadata?.appointmentId;
  if (!appointmentId) return;

  const appointment = await db.appointment.findUnique({ where: { id: appointmentId } });
  if (!appointment || appointment.status !== "PENDING_PAYMENT") return;

  await db.$transaction(async (tx) => {
    await tx.payment.updateMany({
      where: { appointmentId, status: "PENDING" },
      data: { status: "EXPIRED", stripeCheckoutId: session.id },
    });
    await tx.appointment.update({
      where: { id: appointmentId },
      data: { status: "CANCELLED", cancelReason: "Sesión de pago expirada" },
    });
    await tx.appointmentSlot.update({
      where: { id: appointment.slotId },
      data: { status: "AVAILABLE" },
    });
  });
}

export async function handleStripeWebhookEvent(event: { type: string; data: { object: unknown } }) {
  if (event.type === "checkout.session.completed") {
    await markCheckoutSessionPaid(event.data.object as CheckoutSession);
    return { handled: true };
  }
  if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
    await markCheckoutSessionExpired(event.data.object as CheckoutSession);
    return { handled: true };
  }
  return { handled: false };
}
