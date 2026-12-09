"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Loader2, MapPin, Send } from "lucide-react";

// Local calendar date, so the picker's minimum matches the user's "today"
// (toISOString() returns the UTC date, which disagrees with the server's
// validation for users east or west of UTC).
function getLocalToday() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const today = getLocalToday();

export default function BookingForm({ service }) {
  const router = useRouter();

  const [form, setForm] = useState({
    eventDate: "",
    eventLocation: service.location || "",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serviceId: service._id,
          ...form,
        }),
      });

      // A proxy error page returns non-JSON; don't crash on parsing it.
      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          `Request failed (${response.status}). Please try again.`
        );
      }

      if (!response.ok) {
        throw new Error(data.message);
      }

      setMessage(data.message);

      setTimeout(() => {
        router.push("/customer-dashboard/bookings");
        router.refresh();
      }, 1200);

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
    >

      <div className="mb-7">
        <h2 className="text-xl font-bold text-gray-900">
          Event Details
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Tell the vendor when and where your event takes place.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Event Date
          </label>

          <input
            type="date"
            name="eventDate"
            value={form.eventDate}
            onChange={handleChange}
            min={today}
            required
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-rose-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Event Location
          </label>

          <input
            name="eventLocation"
            value={form.eventLocation}
            onChange={handleChange}
            placeholder="Venue, city or full address"
            required
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-rose-400"
          />
        </div>

      </div>

      <div className="mt-6">
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Additional Notes
        </label>

        <textarea
          name="notes"
          value={form.notes}
          onChange={handleChange}
          rows={5}
          placeholder="Guest count, special requests, preferred timing..."
          className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-rose-400"
        />
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-xl bg-rose-50 p-4 text-sm text-rose-600">
        <MapPin size={17} className="mt-0.5 shrink-0" />
        <p>
          Booking <span className="font-semibold">{service.serviceName}</span>{" "}
          for ৳{service.price.toLocaleString("en-BD")}. The vendor receives
          your request and confirms availability.
        </p>
      </div>

      {error && (
        <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {message && (
        <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-600">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-6 py-4 font-semibold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-600 disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 size={19} className="animate-spin" />
            Sending Request...
          </>
        ) : (
          <>
            <Send size={19} />
            Send Booking Request
          </>
        )}
      </button>

      <p className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
        <CalendarDays size={14} />
        No payment is taken at this stage.
      </p>

    </form>
  );
}
