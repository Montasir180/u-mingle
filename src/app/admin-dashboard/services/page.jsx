
import { Suspense } from "react";

import DashboardShell from "@/app/components/DashboardShell";
import AdminServiceManager from "@/app/components/admin/AdminServiceManager";

import PageLoading from "@/app/components/PageLoading";
import { requireUser } from "@/lib/require-user";
import { getDatabase } from "@/lib/mongodb";

export default function AdminServicesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <AdminServicesContent />
    </Suspense>
  );
}

async function AdminServicesContent() {
  const user = await requireUser(["admin"]);

  const db = await getDatabase();

  const services = await db
    .collection("services")
    .find({})
    .sort({ createdAt: -1 })
    .toArray();

  // Convert MongoDB values into serializable values.
  const serializedServices = services.map((service) => ({
    ...service,
    _id: service._id.toString(),
    createdAt: service.createdAt
      ? new Date(service.createdAt).toISOString()
      : null,
    updatedAt: service.updatedAt
      ? new Date(service.updatedAt).toISOString()
      : null,
  }));

  return (
    <DashboardShell
      user={user}
      title="Manage Services"
      description="Review, approve and manage wedding services submitted by vendors."
    >
      <AdminServiceManager initialServices={serializedServices} />
    </DashboardShell>
  );
}
