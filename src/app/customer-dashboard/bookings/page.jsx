import { Suspense } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Store } from "lucide-react";

import DashboardShell from "@/app/components/DashboardShell";
import PageLoading from "@/app/components/PageLoading";
import { requireUser } from "@/lib/require-user";
import { getDatabase } from "@/lib/mongodb";

const statusStyles = {
  pending: "bg-amber-50 text-amber-600",
  accepted: "bg-green-50 text-green-600",
  rejected: "bg-red-50 text-red-600",
};

function toIsoString(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function formatDate(value) {
  const date = value ? new Date(value) : null;

  if (!date || Number.isNaN(date.getTime())) return "Not provided";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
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
    <DashboardShell
      user={user}
      title="My Bookings"
      description="Track the status of every service you have requested."
    >
      {serializedBookings.length === 0 ? (
        <div className="rounded-3xl bg-white p-16 text-center shadow-sm">
          <CalendarDays size={40} className="mx-auto text-rose-400" />

          <h3 className="mt-4 text-lg font-bold text-gray-900">
            No Bookings Yet
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Find a wedding service and send your first booking request.
          </p>

          <Link
            href="/services"
            className="mt-6 inline-flex rounded-xl bg-rose-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
          >
            Explore Services
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {serializedBookings.map((booking) => (
            <div
              key={booking._id}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row">
                <div>
                  <h3 className="font-bold text-gray-900">
                    {booking.serviceName}
                  </h3>

                  {booking.vendorName && (
                    <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <Store size={15} />
                      {booking.vendorName}
                    </p>
                  )}

                  <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                    <CalendarDays size={15} />
                    {formatDate(booking.eventDate)}
                  </p>

                  <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                    <MapPin size={15} />
                    {booking.eventLocation || "Not provided"}
                  </p>

                  <p className="mt-3 text-lg font-bold text-rose-500">
                    ৳{booking.price.toLocaleString("en-BD")}
                  </p>
                </div>

                <div className="sm:text-right">
                  <span
                    className={`inline-block rounded-full px-4 py-2 text-xs font-semibold capitalize ${
                      statusStyles[booking.status] || "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {booking.status}
                  </span>

                  <p className="mt-3 text-xs text-gray-400">
                    {booking.createdAt
                      ? `Requested ${formatDate(booking.createdAt)}`
                      : "Booking request sent"}
                  </p>
                </div>
              </div>

              {booking.status === "pending" && (
                <p className="mt-5 border-t border-gray-100 pt-4 text-sm text-gray-500">
                  Waiting for the vendor to accept or decline this request.
                </p>
              )}

              {booking.status === "rejected" && (
                <p className="mt-5 border-t border-gray-100 pt-4 text-sm text-gray-500">
                  The vendor declined this request. You can book another
                  service instead.
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
