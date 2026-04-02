import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-03-31.basil",
});

export const PLANS = {
  FREE: { invoicesPerMonth: 5 },
  PRO: { invoicesPerMonth: Infinity },
} as const;

export const PRO_PRICE_ID = process.env.STRIPE_PRO_PRICE_ID!;
