import { Suspense } from "react";

import PageLoading from "@/app/components/PageLoading";
import { requireUser } from "@/lib/require-user";
import { getDatabase } from "@/lib/mongodb";
import CustomerBookingsClient from "./CustomerBookingsClient";

function toIsoString(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export default function CustomerBookingsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <CustomerBookingsContent />
    </Suspense>
  );
}

async function CustomerBookingsContent() {
  const user = await requireUser(["customer"]);

  const db = await getDatabase();

  const bookings = await db
    .collection("bookings")
    .find({ customerId: user.id })
    .sort({ createdAt: -1 })
    .toArray();

  const serializedBookings = bookings.map((booking) => ({
    _id: booking._id.toString(),
    serviceName: booking.serviceName || "Wedding Service",
    vendorName: booking.vendorName || null,
    price: Number(booking.price) || 0,
    eventDate: toIsoString(booking.eventDate),
    eventLocation: booking.eventLocation || "",
    status: booking.status || "pending",
    createdAt: toIsoString(booking.createdAt),
  }));

  return (
    <CustomerBookingsClient
      user={user}
      initialBookings={serializedBookings}
    />
  );
}
