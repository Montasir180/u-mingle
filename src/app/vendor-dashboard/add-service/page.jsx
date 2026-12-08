import { Suspense } from "react";
import DashboardShell from "@/app/components/DashboardShell";
import ServiceForm from "@/app/api/vendor/ServiceForm";
import PageLoading from "@/app/components/PageLoading";
import { requireUser } from "@/lib/require-user";

export default function AddServicePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <AddServiceContent />
    </Suspense>
  );
}

async function AddServiceContent() {
  const user = await requireUser(["vendor"]);

  return (
    <DashboardShell
      user={user}
      title="Add New Service"
      description="Create a new wedding service for your customers."
    >
      <div className="mx-auto max-w-4xl">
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
      </div>
    </DashboardShell>
  );
}