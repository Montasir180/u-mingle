import { Suspense } from "react";
import DashboardShell from "@/app/components/DashboardShell";
import PageLoading from "@/app/components/PageLoading";
import { requireUser } from "@/lib/require-user";
import { getDatabase } from "@/lib/mongodb";
import { Check, Crown } from "lucide-react";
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

  return (
    <DashboardShell
      user={user}
      title="Subscription"
      description="Manage your U Mingle vendor subscription."
    >
      <div className="max-w-3xl">

        <div className="rounded-3xl border border-rose-100 bg-white p-8 shadow-sm">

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

          <div className="mt-8 rounded-2xl bg-rose-50 p-6">

            <p className="text-sm font-medium text-rose-500">
              Your Plan
            </p>

            <h3 className="mt-2 text-3xl font-bold capitalize text-gray-900">
              {plan}
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              {plan.toLowerCase() === "premium"
                ? "You have access to unlimited service publishing."
                : "You can publish up to 3 active approved services."}
            </p>

          </div>

          <div className="mt-8 space-y-4">

            {[
              "Create wedding services",
              "Manage customer requests",
              "Manage your business profile",
              plan.toLowerCase() === "premium"
                ? "Unlimited active services"
                : "Up to 3 active approved services",
            ].map((feature) => (
              <div
                key={feature}
                className="flex items-center gap-3 text-sm text-gray-700"
              >
                <Check size={18} className="text-green-500" />
                {feature}
              </div>
            ))}

          </div>

          {plan.toLowerCase() !== "premium" && (
            <div className="mt-8 rounded-xl border border-amber-100 bg-amber-50 p-4 text-sm leading-6 text-amber-700">
              Premium subscription checkout will be connected with Stripe in the next stage.
            </div>
          )}

        </div>

      </div>
    </DashboardShell>
  );
}