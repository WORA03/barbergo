import { NextResponse } from "next/server";
import { constructStripeWebhookEvent } from "@/lib/stripe";
import { handleStripeWebhookEvent } from "@/server/services/paymentService";
import { handleApiError, jsonError } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const signature = request.headers.get("stripe-signature");
    if (!signature) return jsonError("Falta la firma de Stripe.", 400);
    const body = await request.text();
    const event = constructStripeWebhookEvent(body, signature);
    const result = await handleStripeWebhookEvent(event as never);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
