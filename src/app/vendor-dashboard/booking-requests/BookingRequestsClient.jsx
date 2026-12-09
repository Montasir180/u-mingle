"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/app/components/DashboardShell";
import { CalendarDays, Check, X, Loader2 } from "lucide-react";

export default function BookingRequestsClient({ user }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  async function loadData({ silent = false } = {}) {
    try {
      const response = await fetch("/api/vendor/bookings");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setBookings(data);
      setError("");

    } catch (err) {
      // A failed background refresh must not replace a list that is
      // already on screen — surface it without clearing the bookings.
      if (silent) {
        alert(
          "Your change was saved, but the list could not be refreshed. Please reload the page."
        );
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    async function initialize() {
      await loadData();
    }

    initialize();
  }, []);

  async function updateBooking(bookingId, status) {
    // Ignore repeat clicks while a decision is in flight; the API only
    // accepts pending bookings, so a second request would 404.
    if (updatingId) return;

    setUpdatingId(bookingId);

    try {
      const response = await fetch("/api/vendor/bookings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ bookingId, status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      await loadData({ silent: true });

    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  if (!user) {
    return (
      <div className="p-10 text-center">
        {loading ? "Loading..." : error || "Unable to load account."}
      </div>
    );
  }

  return (
    <DashboardShell
      user={user}
      title="Booking Requests"
      description="Manage booking requests from your customers."
    >
      {loading ? (
        <div className="flex min-h-60 items-center justify-center">
          <Loader2 className="animate-spin text-rose-500" size={32} />
        </div>
      ) : error ? (
        <p className="rounded-xl bg-red-50 p-4 text-red-600">{error}</p>
      ) : bookings.length === 0 ? (
        <div className="rounded-3xl bg-white p-16 text-center">
          <CalendarDays size={40} className="mx-auto text-rose-400" />

          <h3 className="mt-4 text-lg font-bold">
            No Booking Requests
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Customer requests will appear here.
          </p>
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
                    {booking.serviceName || "Wedding Service"}
                  </h3>

                  <p className="mt-2 text-sm font-medium text-gray-700">
                    {booking.customerName || "Unknown customer"}
                  </p>

                  {(booking.customerEmail || booking.customerPhone) && (
                    <p className="mt-1 text-sm text-gray-500">
                      {[booking.customerEmail, booking.customerPhone]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}

                  <p className="mt-1 text-sm text-gray-500">
                    Event Date:{" "}
                    {booking.eventDate
                      ? new Date(booking.eventDate).toLocaleDateString()
                      : "Not provided"}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Location: {booking.eventLocation || "Not provided"}
                  </p>
                </div>

                <div>
                  <span
                    className={`rounded-full px-3 py-2 text-xs font-semibold capitalize ${
                      booking.status === "accepted"
                        ? "bg-green-50 text-green-600"
                        : booking.status === "rejected"
                        ? "bg-red-50 text-red-600"
                        : booking.status === "cancelled"
                        ? "bg-gray-100 text-gray-500"
                        : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
              </div>

              {booking.status === "cancelled" && (
                <p className="mt-5 border-t border-gray-100 pt-4 text-sm text-gray-500">
                  This request was cancelled by the customer.
                </p>
              )}

              {booking.status === "pending" && (
                <div className="mt-5 flex gap-3 border-t border-gray-100 pt-4">
                  <button
                    onClick={() => updateBooking(booking._id, "accepted")}
                    disabled={updatingId === booking._id}
                    className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2 text-sm font-semibold text-green-600 hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Check size={16} />
                    Accept
                  </button>

                  <button
                    onClick={() => updateBooking(booking._id, "rejected")}
                    disabled={updatingId === booking._id}
                    className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <X size={16} />
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}