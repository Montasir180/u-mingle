import { Suspense } from "react";
import { Banknote, CalendarCheck, Clock, Receipt } from "lucide-react";

import DashboardShell from "@/app/components/DashboardShell";
import PageLoading from "@/app/components/PageLoading";
import { requireUser } from "@/lib/require-user";
import { getDatabase } from "@/lib/mongodb";

const statusStyles = {
  pending: "bg-amber-50 text-amber-600",
  accepted: "bg-green-50 text-green-600",
  rejected: "bg-red-50 text-red-600",
};

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminTransactionsPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <AdminTransactionsContent />
    </Suspense>
  );
}

async function AdminTransactionsContent() {
  const user = await requireUser(["admin"]);

  const db = await getDatabase();

  const bookings = await db
    .collection("bookings")
    .find({})
    .sort({ createdAt: -1 })
    .toArray();

  const serializedBookings = bookings.map((booking) => ({
    _id: booking._id.toString(),
    serviceName: booking.serviceName || "Wedding Service",
    customerName: booking.customerName || booking.customerId || "Unknown",
    vendorName: booking.vendorName || booking.vendorId || "Unknown",
    price: Number(booking.price) || 0,
    status: booking.status || "pending",
    eventDate: booking.eventDate || null,
    createdAt: booking.createdAt || null,
  }));

  const accepted = serializedBookings.filter(
    (booking) => booking.status === "accepted"
  );
  const pending = serializedBookings.filter(
    (booking) => booking.status === "pending"
  );
  const rejected = serializedBookings.filter(
    (booking) => booking.status === "rejected"
  );

  const bookedValue = accepted.reduce(
    (total, booking) => total + booking.price,
    0
  );

  const stats = [
    { label: "Total Bookings", value: serializedBookings.length, icon: Receipt },
    { label: "Accepted", value: accepted.length, icon: CalendarCheck },
    { label: "Awaiting Reply", value: pending.length, icon: Clock },
    {
      label: "Accepted Value",
      value: `৳${bookedValue.toLocaleString("en-BD")}`,
      icon: Banknote,
    },
  ];

  return (
    <DashboardShell
      user={user}
      title="Transactions"
      description="Booking value moving through the platform, by service and vendor."
    >

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                <stat.icon size={19} />
              </span>

              <p className="text-sm font-medium text-gray-500">
                {stat.label}
              </p>
            </div>

            <p className="mt-3 text-2xl font-bold text-gray-900">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-700">
        Amounts are the listed price of booked services. Payments are not
        processed through U Mingle yet, so an accepted booking is not a
        captured payment.
      </p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="border-b border-gray-100 px-6 py-4">
          <h3 className="text-sm font-bold text-gray-900">
            Booking Ledger
          </h3>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                <th className="px-6 py-3 font-medium">Requested</th>
                <th className="px-6 py-3 font-medium">Service</th>
                <th className="px-6 py-3 font-medium">Customer</th>
                <th className="px-6 py-3 font-medium">Vendor</th>
                <th className="px-6 py-3 font-medium">Event Date</th>
                <th className="px-6 py-3 font-medium">Amount</th>
                <th className="px-6 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {serializedBookings.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-6 text-center text-gray-400"
                  >
                    No bookings have been made yet.
                  </td>
                </tr>
              ) : (
                serializedBookings.map((booking) => (
                  <tr
                    key={booking._id}
                    className="border-b border-gray-50 last:border-0"
                  >
                    <td className="px-6 py-3 text-gray-500">
                      {formatDate(booking.createdAt)}
                    </td>

                    <td className="px-6 py-3 font-semibold text-gray-800">
                      {booking.serviceName}
                    </td>

                    <td className="px-6 py-3 text-gray-500">
                      {booking.customerName}
                    </td>

                    <td className="px-6 py-3 text-gray-500">
                      {booking.vendorName}
                    </td>

                    <td className="px-6 py-3 text-gray-500">
                      {formatDate(booking.eventDate)}
                    </td>

                    <td className="px-6 py-3 font-semibold text-gray-800">
                      ৳{booking.price.toLocaleString("en-BD")}
                    </td>

                    <td className="px-6 py-3">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-bold capitalize ${
                          statusStyles[booking.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>

        </div>

      </div>

      {rejected.length > 0 && (
        <p className="mt-4 text-xs text-gray-400">
          {rejected.length} declined booking
          {rejected.length === 1 ? "" : "s"} are excluded from the accepted
          value total.
        </p>
      )}

    </DashboardShell>
  );
}
