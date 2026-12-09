"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  MapPin,
  Store,
  X,
  Loader2,
  TriangleAlert,
} from "lucide-react";

import DashboardShell from "@/app/components/DashboardShell";

const statusStyles = {
  pending: "bg-amber-50 text-amber-600",
  accepted: "bg-green-50 text-green-600",
  rejected: "bg-red-50 text-red-600",
  cancelled: "bg-gray-100 text-gray-500",
};

function formatDate(value) {
  const date = value ? new Date(value) : null;

  if (!date || Number.isNaN(date.getTime())) return "Not provided";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function CustomerBookingsClient({ user, initialBookings }) {
  const [bookings, setBookings] = useState(initialBookings);
  // Booking the customer is about to cancel (drives the confirmation dialog).
  const [pendingCancellation, setPendingCancellation] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");

  // Close the confirmation dialog with Escape, mirroring DashboardShell.
  useEffect(() => {
    if (!pendingCancellation) return;

    function handleEscape(e) {
      if (e.key === "Escape" && !cancelling) {
        setPendingCancellation(null);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [pendingCancellation, cancelling]);

  async function cancelBooking() {
    if (!pendingCancellation || cancelling) return;

    setCancelling(true);
    setError("");

    try {
      const response = await fetch("/api/bookings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bookingId: pendingCancellation._id }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Could not cancel this booking. Please try again."
        );
      }

      setBookings((prev) =>
        prev.map((booking) =>
          booking._id === pendingCancellation._id
            ? { ...booking, status: "cancelled" }
            : booking
        )
      );
      setPendingCancellation(null);
    } catch (err) {
      setError(err.message);
      setPendingCancellation(null);
    } finally {
      setCancelling(false);
    }
  }

  return (
    <DashboardShell
      user={user}
      title="My Bookings"
      description="Track the status of every service you have requested."
    >
      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {bookings.length === 0 ? (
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
          {bookings.map((booking) => (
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
                <>
                  <p className="mt-5 border-t border-gray-100 pt-4 text-sm text-gray-500">
                    Waiting for the vendor to accept or decline this request.
                  </p>

                  <div className="mt-4 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setPendingCancellation(booking)}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                    >
                      <X size={16} />
                      Cancel Request
                    </button>
                  </div>
                </>
              )}

              {booking.status === "rejected" && (
                <p className="mt-5 border-t border-gray-100 pt-4 text-sm text-gray-500">
                  The vendor declined this request. You can book another
                  service instead.
                </p>
              )}

              {booking.status === "cancelled" && (
                <p className="mt-5 border-t border-gray-100 pt-4 text-sm text-gray-500">
                  You cancelled this request. You can book this service again
                  if you change your mind.
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Cancellation confirmation dialog */}
      {pendingCancellation && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-[2px]"
          onClick={() => {
            if (!cancelling) setPendingCancellation(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-booking-title"
            aria-describedby="cancel-booking-description"
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
              <TriangleAlert size={22} className="text-red-500" />
            </div>

            <h3
              id="cancel-booking-title"
              className="mt-4 text-lg font-bold text-gray-900"
            >
              Cancel this booking request?
            </h3>

            <p
              id="cancel-booking-description"
              className="mt-2 text-sm leading-6 text-gray-500"
            >
              Your request for{" "}
              <span className="font-semibold text-gray-700">
                {pendingCancellation.serviceName}
              </span>{" "}
              on {formatDate(pendingCancellation.eventDate)} will be
              cancelled and the vendor will no longer be able to accept it.
              This cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setPendingCancellation(null)}
                disabled={cancelling}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Keep Request
              </button>

              <button
                type="button"
                onClick={cancelBooking}
                disabled={cancelling}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {cancelling ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <X size={16} />
                )}
                {cancelling ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
