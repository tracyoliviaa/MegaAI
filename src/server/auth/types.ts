export type Plan = "free" | "pro";

export type UserRecord = {
  id: string;
  email: string;
  password: string;
  name: string | null;
  plan: Plan;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  created_at: Date;
  updated_at: Date;
};

export type PublicUser = {
  id: string;
  email: string;
  name: string | null;
  plan: Plan;
};

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    plan: user.plan
  };
}
