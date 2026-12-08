import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { getDatabase } from "@/lib/mongodb";
import { getStripe } from "@/lib/stripe";

const PREMIUM_PLAN = "premium";
const FREE_PLAN = "free";

function getVendorFilter(vendorId) {
  if (!vendorId) return null;

  return ObjectId.isValid(vendorId)
    ? {
        $or: [
          { _id: new ObjectId(vendorId) },
          { _id: vendorId },
        ],
      }
    : { _id: vendorId };
}

function getDateFromTimestamp(timestamp) {
  return timestamp ? new Date(timestamp * 1000) : null;
}

async function updateVendorPremium(db, vendorId, subscription) {
  const filter = getVendorFilter(vendorId);
  if (!filter) return;

  const currentPeriodEnd = getDateFromTimestamp(
    subscription.current_period_end
  );

  const isActive = ["active", "trialing"].includes(
    subscription.status
  );

  const isPastDue = subscription.status === "past_due";

  const hasGracePeriod =
    isPastDue &&
    currentPeriodEnd &&
    currentPeriodEnd > new Date();

  const hasPremiumAccess = isActive || hasGracePeriod;

  await db.collection("user").updateOne(filter, {
    $set: {
      subscriptionPlan: hasPremiumAccess
        ? PREMIUM_PLAN
        : FREE_PLAN,

      subscriptionStatus: subscription.status,

      subscriptionCurrentPeriodEnd: currentPeriodEnd,

      stripeSubscriptionId: subscription.id,

      stripeCustomerId:
        typeof subscription.customer === "string"
          ? subscription.customer
          : subscription.customer?.id,

      subscriptionCancelAtPeriodEnd:
        subscription.cancel_at_period_end || false,

      subscriptionUpdatedAt: new Date(),
    },
  });
}

async function handleCheckoutCompleted(db, session) {
  if (session.mode !== "subscription") return;

  const vendorId = session.metadata?.vendorId;

  if (!vendorId || !session.subscription) return;

  const stripe = getStripe();

  const subscription = await stripe.subscriptions.retrieve(
    session.subscription
  );

  await updateVendorPremium(db, vendorId, subscription);

  await db.collection("transactions").updateOne(
    { stripeSessionId: session.id },
    {
      $set: {
        stripeSubscriptionId: subscription.id,
        stripeCustomerId: session.customer,
        status: session.payment_status === "paid"
          ? "paid"
          : "pending",
        updatedAt: new Date(),
      },
    }
  );
}

async function handleSubscriptionUpdated(db, subscription) {
  const vendorId = subscription.metadata?.vendorId;

  if (!vendorId) return;

  await updateVendorPremium(db, vendorId, subscription);
}

async function handleSubscriptionDeleted(db, subscription) {
  const vendorId = subscription.metadata?.vendorId;

  if (!vendorId) return;

  const filter = getVendorFilter(vendorId);
  if (!filter) return;

  await db.collection("user").updateOne(filter, {
    $set: {
      subscriptionPlan: FREE_PLAN,
      subscriptionStatus: "canceled",
      subscriptionCurrentPeriodEnd: null,
      subscriptionCancelAtPeriodEnd: false,
      subscriptionUpdatedAt: new Date(),
    },
  });

  await db.collection("transactions").updateMany(
    { stripeSubscriptionId: subscription.id },
    {
      $set: {
        subscriptionStatus: "canceled",
        updatedAt: new Date(),
      },
    }
  );
}

async function handleInvoicePaid(db, invoice) {
  const subscriptionId =
    typeof invoice.subscription === "string"
      ? invoice.subscription
      : invoice.parent?.subscription_details?.subscription;

  if (!subscriptionId) return;

  const stripe = getStripe();

  const subscription = await stripe.subscriptions.retrieve(
    subscriptionId
  );

  const vendorId = subscription.metadata?.vendorId;

  if (!vendorId) return;

  await updateVendorPremium(db, vendorId, subscription);

  await db.collection("transactions").updateOne(
    { stripeInvoiceId: invoice.id },
    {
      $set: {
        vendorId,
        plan: PREMIUM_PLAN,
        amount: invoice.amount_paid,
        currency: invoice.currency,
        stripeSubscriptionId: subscriptionId,
        stripeInvoiceId: invoice.id,
        status: "paid",
        createdAt: new Date(
          invoice.created * 1000
        ),
      },
    },
    { upsert: true }
  );
}

async function handleInvoicePaymentFailed(db, invoice) {
  const subscriptionId =
    typeof invoice.subscription === "string"
      ? invoice.subscription
      : invoice.parent?.subscription_details?.subscription;

  if (!subscriptionId) return;

  const stripe = getStripe();

  const subscription = await stripe.subscriptions.retrieve(
    subscriptionId
  );

  const vendorId = subscription.metadata?.vendorId;

  if (!vendorId) return;

  await updateVendorPremium(db, vendorId, subscription);

  await db.collection("transactions").updateOne(
    { stripeInvoiceId: invoice.id },
    {
      $set: {
        vendorId,
        plan: PREMIUM_PLAN,
        amount: invoice.amount_due,
        currency: invoice.currency,
        stripeSubscriptionId: subscriptionId,
        stripeInvoiceId: invoice.id,
        status: "failed",
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );
}

export async function POST(request) {
  try {
    const stripe = getStripe();

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      throw new Error("STRIPE_WEBHOOK_SECRET is missing.");
    }

    const rawBody = await request.text();

    const signature = request.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { message: "Missing Stripe signature." },
        { status: 400 }
      );
    }

    let event;

    try {
      event = stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret
      );
    } catch (error) {
      console.error("Stripe signature verification failed:", error.message);

      return NextResponse.json(
        { message: "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(
          db,
          event.data.object
        );
        break;

      case "invoice.paid":
        await handleInvoicePaid(
          db,
          event.data.object
        );
        break;

      case "invoice.payment_failed":
        await handleInvoicePaymentFailed(
          db,
          event.data.object
        );
        break;

      case "customer.subscription.updated":
        await handleSubscriptionUpdated(
          db,
          event.data.object
        );
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(
          db,
          event.data.object
        );
        break;

      default:
        console.log("Unhandled Stripe event:", event.type);
    }

    return NextResponse.json({
      received: true,
    });

  } catch (error) {
    console.error("Stripe webhook processing error:", error);

    return NextResponse.json(
      { message: "Webhook processing failed." },
      { status: 500 }
    );
  }
}