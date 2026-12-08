import Stripe from "stripe";

let stripeInstance;

export function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is missing.");
  }

  if (!stripeInstance) {
    stripeInstance = new Stripe(
      process.env.STRIPE_SECRET_KEY
    );
  }

  return stripeInstance;
}