import { Suspense } from "react";
import DashboardShell from "@/app/components/DashboardShell";
import PageLoading from "@/app/components/PageLoading";
import UpgradeButton from "./UpgradeButton";

import { requireUser } from "@/lib/require-user";
import { getDatabase } from "@/lib/mongodb";

import {
  Check,
  Crown,
  Sparkles,
  ShieldCheck,
  Infinity,
  Star,
} from "lucide-react";

import { ObjectId } from "mongodb";

export default function SubscriptionPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <SubscriptionContent />
    </Suspense>
  );
}

async function SubscriptionContent() {
  const user = await requireUser(["vendor"]);

  const db = await getDatabase();

  const dbUser = await db.collection("user").findOne({
    _id: new ObjectId(user.id),
  });

  const plan = dbUser?.subscriptionPlan || "free";
  const isPremium = plan.toLowerCase() === "premium";

  const freeFeatures = [
    "Create wedding services",
    "Manage customer requests",
    "Manage your business profile",
    "Up to 3 services",
  ];

  const premiumFeatures = [
    "Everything included in Free",
    "Unlimited active wedding services",
    "Premium Vendor Badge",
    "Priority business visibility",
    "Manage unlimited customer requests",
    "All vendor dashboard features",
  ];

  return (
    <DashboardShell
      user={user}
      title="Subscription"
      description="Choose the right plan to grow your wedding business."
    >
      <div className="space-y-8">

        {/* Current Plan */}

        <section className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm md:p-8">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-rose-50 p-3 text-rose-500">
              <Crown size={25} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Current Plan
              </h2>

              <p className="text-sm text-gray-500">
                Your subscription information
              </p>
            </div>
          </div>

          <div className="mt-7 rounded-2xl bg-rose-50 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">

              <div>
                <p className="text-sm font-medium text-rose-500">
                  Your Plan
                </p>

                <h3 className="mt-2 text-3xl font-bold capitalize text-gray-900">
                  {plan}
                </h3>
              </div>

              {isPremium && (
                <span className="flex items-center gap-2 rounded-full bg-rose-500 px-4 py-2 text-sm font-semibold text-white">
                  <Crown size={16} />
                  Premium Member
                </span>
              )}
            </div>

            <p className="mt-3 text-sm text-gray-600">
              {isPremium
                ? "You have access to unlimited service publishing."
                : "You can add up to 3 services. Upgrade to Premium for unlimited services."}
            </p>
          </div>

        </section>

        {/* Pricing Plans */}

        <section>
          <div className="mb-7 text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-500">
              <Sparkles size={16} />
              Flexible Pricing
            </span>

            <h2 className="mt-4 text-2xl font-bold text-gray-900 md:text-3xl">
              Choose Your Subscription
            </h2>

            <p className="mt-2 text-gray-500">
              Grow your wedding business with the right plan.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">

            {/* Free Plan */}

            <div className="relative flex flex-col rounded-3xl border border-gray-200 bg-white p-7 shadow-sm">

              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-gray-900">
                    Free Plan
                  </h3>

                  {!isPremium && (
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                      Current Plan
                    </span>
                  )}
                </div>

                <p className="mt-2 text-sm text-gray-500">
                  Perfect for getting started.
                </p>

                <div className="mt-6">
                  <span className="text-4xl font-bold text-gray-900">
                    $0
                  </span>

                  <span className="text-gray-500"> / month</span>
                </div>
              </div>

              <div className="my-7 h-px bg-gray-100" />

              <div className="flex-1 space-y-4">
                {freeFeatures.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-start gap-3 text-sm text-gray-600"
                  >
                    <Check
                      size={18}
                      className="mt-0.5 shrink-0 text-green-500"
                    />

                    {feature}
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50 p-4 text-center text-sm font-medium text-gray-600">
                {isPremium
                  ? "Your previous Free Plan"
                  : "You are currently using this plan"}
              </div>

            </div>

            {/* Premium Plan */}

            <div className="relative flex flex-col overflow-hidden rounded-3xl border-2 border-rose-400 bg-white p-7 shadow-xl shadow-rose-100">

              <div className="absolute right-0 top-0 rounded-bl-2xl bg-rose-500 px-5 py-2 text-xs font-bold text-white">
                RECOMMENDED
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <div className="rounded-xl bg-rose-50 p-2 text-rose-500">
                    <Crown size={22} />
                  </div>

                  <h3 className="text-xl font-bold text-gray-900">
                    Premium Plan
                  </h3>
                </div>

                <p className="mt-4 text-sm text-gray-500">
                  Everything you need to grow your business.
                </p>

                <div className="mt-6">
                  <span className="text-4xl font-bold text-gray-900">
                    $9.99
                  </span>

                  <span className="text-gray-500"> / month</span>
                </div>

                <p className="mt-2 text-xs text-gray-400">
                  Billed monthly. Cancel according to your subscription terms.
                </p>
              </div>

              <div className="my-7 h-px bg-rose-100" />

              <div className="flex-1 space-y-4">
                {premiumFeatures.map((feature, index) => (
                  <div
                    key={feature}
                    className="flex items-start gap-3 text-sm text-gray-700"
                  >
                    {index === 1 ? (
                      <Infinity
                        size={19}
                        className="mt-0.5 shrink-0 text-rose-500"
                      />
                    ) : index === 2 ? (
                      <ShieldCheck
                        size={18}
                        className="mt-0.5 shrink-0 text-rose-500"
                      />
                    ) : (
                      <Check
                        size={18}
                        className="mt-0.5 shrink-0 text-green-500"
                      />
                    )}

                    {feature}
                  </div>
                ))}
              </div>

              <div className="mt-8">
                {isPremium ? (
                  <div className="flex items-center justify-center gap-2 rounded-xl bg-green-50 px-5 py-4 font-semibold text-green-600">
                    <Star size={18} />
                    You are a Premium Member
                  </div>
                ) : (
                  <>
                    <UpgradeButton />

                    <p className="mt-3 text-center text-xs text-gray-400">
                      Secure payment powered by Stripe.
                    </p>
                  </>
                )}
              </div>

            </div>

          </div>
        </section>

        {/* Security Information */}

        <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <ShieldCheck
            size={22}
            className="mt-0.5 shrink-0 text-blue-500"
          />

          <div>
            <h4 className="font-semibold text-gray-800">
              Secure Subscription
            </h4>

            <p className="mt-1 text-sm leading-6 text-gray-600">
              Payments are securely processed through Stripe.
              Your Premium access will be activated only after
              verified payment confirmation.
            </p>
          </div>
        </div>

      </div>
    </DashboardShell>
  );
}