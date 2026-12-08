import { Suspense } from "react";

import DashboardShell from "@/app/components/DashboardShell";
import PageLoading from "@/app/components/PageLoading";
import ServiceList from "@/app/api/vendor/ServiceList";
import { requireUser } from "@/lib/require-user";

export default function VendorServicesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <VendorServicesContent />
    </Suspense>
  );
}

async function VendorServicesContent() {
  const user = await requireUser(["vendor"]);

  return (
    <DashboardShell
      user={user}
      title="My Services"
      description="Review, manage and remove the wedding services you offer."
    >
      <ServiceList />
    </DashboardShell>
  );
}
