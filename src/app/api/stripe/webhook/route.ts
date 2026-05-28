import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { ApiError, errorResponse } from "@/server/api/errors";
import { env, requireEnv } from "@/server/config/env";
import { applySubscriptionEvent, stripe } from "@/server/billing/stripe";

export async function POST(request: Request) {
  try {
    if (!stripe) {
      throw new ApiError("Stripe is not configured.", 503, "STRIPE_NOT_CONFIGURED");
    }

    const signature = (await headers()).get("stripe-signature");
    if (!signature) {
      throw new ApiError("Missing Stripe signature.", 400, "STRIPE_SIGNATURE_MISSING");
    }

    const payload = await request.text();
    const event = stripe.webhooks.constructEvent(payload, signature, requireEnv("STRIPE_WEBHOOK_SECRET"));

    if (
      event.type === "customer.subscription.created" ||
      event.type === "customer.subscription.updated" ||
      event.type === "customer.subscription.deleted"
    ) {
      await applySubscriptionEvent(event.data.object);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      if (session.subscription && session.customer && session.client_reference_id) {
        const subscription = await stripe.subscriptions.retrieve(String(session.subscription), {
          expand: ["customer"]
        });
        await applySubscriptionEvent(subscription, session.client_reference_id);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    if (env.NODE_ENV === "production") {
      return errorResponse(error);
    }
    console.error(error);
    return errorResponse(error);
  }
}
