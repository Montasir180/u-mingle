import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { getDatabase } from "@/lib/mongodb";
import { getStripe } from "@/lib/stripe";
import { requireApiUser } from "@/lib/require-user";

export async function POST() {
  try {
    // 1. Verify vendor authentication
    const result = await requireApiUser(["vendor"]);

    if (result.error) {
      return NextResponse.json(
        { message: result.error },
        { status: result.status }
      );
    }

    const user = result.user;
    const userId = String(user.id);

    // 2. Connect database
    const db = await getDatabase();

    // Support ObjectId and string-based user IDs
    const userFilter = ObjectId.isValid(userId)
      ? {
          $or: [
            { _id: new ObjectId(userId) },
            { _id: userId },
          ],
        }
      : { _id: userId };

    const vendor = await db.collection("user").findOne(userFilter);

    if (!vendor) {
      return NextResponse.json(
        { message: "Vendor account not found." },
        { status: 404 }
      );
    }

    // 3. Prevent duplicate Premium purchases
    if (vendor.subscriptionPlan?.toLowerCase() === "premium") {
      return NextResponse.json(
        { message: "You already have a Premium subscription." },
        { status: 409 }
      );
    }

    // 4. Get Stripe instance
    const stripe = getStripe();

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!appUrl) {
      throw new Error("NEXT_PUBLIC_APP_URL is missing.");
    }

    // 5. Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",

      // Stripe Dashboard default payment methods are used.

      customer_email: user.email,

      client_reference_id: userId,

      line_items: [
        {
          price_data: {
            currency: "usd",

            product_data: {
              name: "U Mingle Premium",
              description:
                "Unlimited active wedding services and Premium vendor benefits.",
            },

            unit_amount: 999,

            recurring: {
              interval: "month",
            },
          },

          quantity: 1,
        },
      ],

      metadata: {
        vendorId: userId,
        plan: "premium",
      },

      subscription_data: {
        metadata: {
          vendorId: userId,
          plan: "premium",
        },
      },

      success_url:
        `${appUrl}/vendor-dashboard/subscription/success` +
        "?session_id={CHECKOUT_SESSION_ID}",

      cancel_url:
        `${appUrl}/vendor-dashboard/subscription?payment=cancelled`,
    });

    // 6. Save pending transaction
    await db.collection("transactions").insertOne({
      vendorId: userId,
      plan: "premium",
      amount: 999,
      currency: "usd",
      stripeSessionId: session.id,
      stripeSubscriptionId: null,
      status: "pending",
      createdAt: new Date(),
    });

    // 7. Return Checkout URL
    return NextResponse.json({
      success: true,
      checkoutUrl: session.url,
    });

  } catch (error) {
    console.error("Stripe checkout error:", error);

    return NextResponse.json(
      { message: "Unable to create checkout session." },
      { status: 500 }
    );
  }
}