import "server-only";
import Stripe from "stripe";
import { ApiError } from "@/server/api/errors";
import { env, requireEnv } from "@/server/config/env";
import { one, query } from "@/server/db/pool";
import type { PublicUser } from "@/server/auth/types";

export const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY)
  : null;

export async function createCheckoutSession(user: PublicUser, plan: "monthly" | "yearly") {
  if (!stripe) {
    throw new ApiError("Stripe is not configured.", 503, "STRIPE_NOT_CONFIGURED");
  }

  const price =
    plan === "monthly" ? requireEnv("STRIPE_PRICE_PRO_MONTHLY") : requireEnv("STRIPE_PRICE_PRO_YEARLY");

  const existing = await one<{ stripe_customer_id: string | null }>(
    "select stripe_customer_id from users where id = $1",
    [user.id]
  );

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: existing?.stripe_customer_id ?? undefined,
    customer_email: existing?.stripe_customer_id ? undefined : user.email,
    client_reference_id: user.id,
    line_items: [{ price, quantity: 1 }],
    success_url: `${env.APP_URL}/dashboard?checkout=success`,
    cancel_url: `${env.APP_URL}/pricing?checkout=cancelled`,
    metadata: { userId: user.id }
  });

  return { url: session.url, sessionId: session.id };
}

export async function createPortalSession(user: PublicUser) {
  if (!stripe) {
    throw new ApiError("Stripe is not configured.", 503, "STRIPE_NOT_CONFIGURED");
  }

  const row = await one<{ stripe_customer_id: string | null }>(
    "select stripe_customer_id from users where id = $1",
    [user.id]
  );

  if (!row?.stripe_customer_id) {
    throw new ApiError("No billing customer exists for this account.", 404, "CUSTOMER_NOT_FOUND");
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: row.stripe_customer_id,
    return_url: `${env.APP_URL}/dashboard`
  });

  return { url: session.url };
}

export async function applySubscriptionEvent(subscription: Stripe.Subscription, userId?: string | null) {
  const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;
  const isActive = ["active", "trialing"].includes(subscription.status);

  await query(
    `update users
        set plan = $1,
            stripe_customer_id = $2,
            stripe_subscription_id = $3,
            updated_at = now()
      where stripe_customer_id = $2
         or id = $4`,
    [
      isActive ? "pro" : "free",
      customerId,
      subscription.id,
      userId ?? subscription.metadata.userId ?? null
    ]
  );
}
