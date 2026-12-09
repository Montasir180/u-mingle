import { Suspense } from "react";
import Link from "next/link";
import { Crown } from "lucide-react";

import DashboardShell from "@/app/components/DashboardShell";
import ServiceForm from "@/app/api/vendor/ServiceForm";
import PageLoading from "@/app/components/PageLoading";
import { requireUser } from "@/lib/require-user";
import { getDatabase } from "@/lib/mongodb";
import {
  SERVICE_LIMIT_MESSAGE,
  PREMIUM_SUBSCRIPTION_URL,
  countServicesTowardsLimit,
  hasReachedServiceLimit,
} from "@/lib/service-limit";

export default function AddServicePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <AddServiceContent />
    </Suspense>
  );
}

async function AddServiceContent() {
  const user = await requireUser(["vendor"]);

  const db = await getDatabase();

  const serviceCount = await countServicesTowardsLimit(db, user.id);
  const limitReached = hasReachedServiceLimit(user, serviceCount);

  return (
    <DashboardShell
      user={user}
      title="Add New Service"
      description="Create a new wedding service for your customers."
    >
      <div className="mx-auto max-w-4xl">
        {limitReached ? (
          <div className="rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-sm sm:p-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50">
              <Crown size={26} className="text-rose-500" />
            </div>

            <h3 className="mt-5 text-xl font-bold text-gray-900">
              Service Limit Reached
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              {SERVICE_LIMIT_MESSAGE}
            </p>

            <Link
              href={PREMIUM_SUBSCRIPTION_URL}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-rose-600"
            >
              <Crown size={17} />
              Upgrade to Premium
            </Link>

            <p className="mt-4 text-xs text-gray-400">
              Premium vendors can add unlimited services.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-6 rounded-2xl border border-rose-100 bg-rose-50 p-5">
              <h3 className="font-bold text-rose-700">
                Admin Approval Required
              </h3>

              <p className="mt-2 text-sm leading-6 text-rose-600">
                Your service will remain pending until an administrator
                reviews and approves it.
              </p>
            </div>

            <ServiceForm />
          </>
        )}
      </div>
    </DashboardShell>
  );
}
