import "server-only";

import Stripe from "stripe";
import { getAppUrl, getStripeCurrency, isStripeConfigured } from "@/lib/config";

let stripeClient: Stripe | null = null;

function getStripe() {
  if (!isStripeConfigured() || !process.env.STRIPE_SECRET_KEY) {
    throw new Error("PAYMENT_NOT_CONFIGURED");
  }
  stripeClient ??= new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2026-11-18.endive",
  });
  return stripeClient;
}

export function stripeIsConfigured() {
  return isStripeConfigured();
}

export async function createAppointmentCheckoutSession(input: {
  appointmentId: string;
  paymentId: string;
  amount: number;
  description: string;
  customerEmail?: string | null;
}) {
  const stripe = getStripe();
  const appUrl = getAppUrl();

  return stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: input.customerEmail ?? undefined,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: getStripeCurrency(),
          unit_amount: Math.round(input.amount * 100),
          product_data: {
            name: "Cita BarberGo",
            description: input.description,
          },
        },
      },
    ],
    metadata: {
      appointmentId: input.appointmentId,
      paymentId: input.paymentId,
    },
    payment_intent_data: {
      metadata: {
        appointmentId: input.appointmentId,
        paymentId: input.paymentId,
      },
    },
    success_url: `${appUrl}/payment/${input.appointmentId}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/payment/${input.appointmentId}?canceled=true`,
  });
}

export async function retrieveCheckoutSession(sessionId: string) {
  const stripe = getStripe();
  return stripe.checkout.sessions.retrieve(sessionId);
}

export function constructStripeWebhookEvent(body: string | Buffer, signature: string) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) throw new Error("PAYMENT_NOT_CONFIGURED");
  return stripe.webhooks.constructEvent(body, signature, webhookSecret);
}

export async function refundPaymentIntent(paymentIntentId: string) {
  const stripe = getStripe();
  return stripe.refunds.create({ payment_intent: paymentIntentId });
}
