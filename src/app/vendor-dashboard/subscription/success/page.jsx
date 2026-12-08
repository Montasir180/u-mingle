import Link from "next/link";
import { requireUser } from "@/lib/require-user";
import { getStripe } from "@/lib/stripe";
import DashboardShell from "@/app/components/DashboardShell";

import {
  CheckCircle2,
  Crown,
  ShieldCheck,
  ArrowRight,
  Clock,
  Sparkles,
} from "lucide-react";

// This page is auth-gated and verifies the Stripe session on every request,
// so there is no static shell to prerender.
export const instant = false;

export default async function PaymentSuccessPage({ searchParams }) {
  const user = await requireUser(["vendor"]);

  const params = await searchParams;
  const sessionId = params?.session_id;

  let paymentVerified = false;
  let paymentAmount = null;
  let paymentCurrency = "usd";
  let verificationMessage =
    "Your payment is being verified by Stripe.";

  if (sessionId) {
    try {
      const stripe = getStripe();

      const session = await stripe.checkout.sessions.retrieve(sessionId);

      // Ensure the Checkout Session belongs to the logged-in vendor.
      if (
        session.client_reference_id === String(user.id) &&
        session.mode === "subscription"
      ) {
        if (session.payment_status === "paid") {
          paymentVerified = true;
          paymentAmount = session.amount_total;
          paymentCurrency = session.currency || "usd";

          verificationMessage =
            "Your payment has been received. We are confirming your Premium subscription.";
        } else {
          verificationMessage =
            "Your payment is still processing. Please wait for Stripe confirmation.";
        }
      } else {
        verificationMessage =
          "We could not verify this payment session for your account.";
      }
    } catch (error) {
      console.error("Payment verification error:", error);

      verificationMessage =
        "We are currently unable to retrieve your payment details. Please check your subscription shortly.";
    }
  }

  const formattedAmount =
    paymentAmount !== null
      ? new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: paymentCurrency.toUpperCase(),
        }).format(paymentAmount / 100)
      : null;

  return (
    <DashboardShell
      user={user}
      title="Payment Confirmation"
      description="Your U Mingle Premium subscription."
    >
      <div className="mx-auto max-w-3xl py-8">

        {/* Success Card */}

        <div className="overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-xl shadow-rose-100/50">

          {/* Header */}

          <div className="relative overflow-hidden bg-gradient-to-br from-rose-500 to-pink-600 px-6 py-12 text-center text-white md:px-12">

            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />

            <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-white/10" />

            <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-lg">
              {paymentVerified ? (
                <CheckCircle2
                  size={42}
                  className="text-green-500"
                />
              ) : (
                <Clock
                  size={42}
                  className="text-rose-500"
                />
              )}
            </div>

            <h1 className="relative mt-6 text-3xl font-bold md:text-4xl">
              {paymentVerified
                ? "Payment Received!"
                : "Payment Submitted!"}
            </h1>

            <p className="relative mt-3 text-sm leading-6 text-white/90 md:text-base">
              {paymentVerified
                ? "Thank you for choosing U Mingle Premium."
                : "Thank you! Your payment is awaiting confirmation."}
            </p>

          </div>

          {/* Content */}

          <div className="p-6 md:p-10">

            {/* Subscription Information */}

            <div className="rounded-2xl border border-rose-100 bg-rose-50 p-6">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-white p-3 text-rose-500 shadow-sm">
                  <Crown size={25} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    U Mingle Premium
                  </h2>

                  <p className="text-sm text-gray-500">
                    Monthly subscription
                  </p>
                </div>

              </div>

              {formattedAmount && (
                <div className="mt-6 border-t border-rose-200 pt-5">
                  <p className="text-sm text-gray-500">
                    Payment amount
                  </p>

                  <p className="mt-1 text-3xl font-bold text-gray-900">
                    {formattedAmount}
                  </p>
                </div>
              )}

            </div>

            {/* Verification Status */}

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-5">

              <ShieldCheck
                size={23}
                className="mt-0.5 shrink-0 text-blue-500"
              />

              <div>
                <h3 className="font-semibold text-gray-900">
                  Secure Payment Verification
                </h3>

                <p className="mt-1 text-sm leading-6 text-gray-600">
                  {verificationMessage}
                </p>

                <p className="mt-2 text-xs leading-5 text-gray-500">
                  Premium access is activated only after successful
                  Stripe webhook verification.
                </p>
              </div>

            </div>

            {/* Premium Benefits */}

            <div className="mt-8">

              <div className="flex items-center gap-2">
                <Sparkles size={19} className="text-rose-500" />

                <h3 className="font-bold text-gray-900">
                  Your Premium Benefits
                </h3>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">

                {[
                  "Unlimited active wedding services",
                  "Premium Vendor Badge",
                  "Priority business visibility",
                  "Unlimited customer requests",
                ].map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-3 text-sm text-gray-600"
                  >
                    <CheckCircle2
                      size={18}
                      className="shrink-0 text-green-500"
                    />

                    {feature}
                  </div>
                ))}

              </div>

            </div>

            {/* Buttons */}

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">

              <Link
                href="/vendor-dashboard"
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-500 px-6 py-4 font-semibold text-white transition hover:bg-rose-600"
              >
                Go to Dashboard
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/vendor-dashboard/subscription"
                className="flex flex-1 items-center justify-center rounded-xl border border-gray-200 px-6 py-4 font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                View Subscription
              </Link>

            </div>

          </div>

        </div>

      </div>
    </DashboardShell>
  );
}