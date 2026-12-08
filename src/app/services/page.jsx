import { Suspense } from "react";
import { connection } from "next/server";

import { getDatabase } from "@/lib/mongodb";
import PageLoading from "@/app/components/PageLoading";
import ServicesClient from "@/app/components/services/ServicesClient";

export default function ServicesPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ServicesContent />
    </Suspense>
  );
}

async function ServicesContent() {
  await connection();

  const db = await getDatabase();

  const services = await db
    .collection("services")
    .find({
      status: "approved",
      isActive: true,
    })
    .sort({ createdAt: -1 })
    .toArray();

  const serializedServices = services.map((service) => ({
    ...service,
    _id: service._id.toString(),
    createdAt: service.createdAt?.toISOString() || null,
  }));

  return <ServicesClient services={serializedServices} />;
}