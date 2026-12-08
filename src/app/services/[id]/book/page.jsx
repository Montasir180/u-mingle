import { Suspense } from "react";
import { ObjectId } from "mongodb";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays } from "lucide-react";

import { getDatabase } from "@/lib/mongodb";
import { requireUser } from "@/lib/require-user";
import PageLoading from "@/app/components/PageLoading";
import BookingForm from "./BookingForm";

export default function BookServicePage({ params }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <BookServiceContent params={params} />
    </Suspense>
  );
}

async function BookServiceContent({ params }) {
  // Booking is customer-only; vendors and admins are sent to their dashboards.
  const user = await requireUser(["customer"]);

  const { id } = await params;

  if (!ObjectId.isValid(id)) {
    notFound();
  }

  const db = await getDatabase();

  const service = await db.collection("services").findOne({
    _id: new ObjectId(id),
    status: "approved",
    isActive: true,
  });

  if (!service) {
    notFound();
  }

  const bookingService = {
    _id: service._id.toString(),
    serviceName: service.serviceName,
    category: service.category || "",
    price: Number(service.price) || 0,
    location: service.location || "",
    vendorName: service.vendorName || "Wedding Professional",
    image: service.images?.[0] || "",
  };

  return (
    <main className="min-h-screen bg-[#fffafa] px-5 py-12">
      <div className="mx-auto max-w-3xl">

        <Link
          href={`/services/${bookingService._id}`}
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-rose-500 hover:text-rose-700"
        >
          <ArrowLeft size={17} />
          Back to Service
        </Link>

        <div className="mb-6 rounded-3xl border border-rose-100 bg-white p-6 shadow-sm">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-500">
            <CalendarDays size={15} />
            Booking Request
          </p>

          <h1 className="mt-3 text-2xl font-bold text-gray-900">
            Book {bookingService.serviceName}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Sold by {bookingService.vendorName} ·{" "}
            <span className="font-semibold text-rose-500">
              ৳{bookingService.price.toLocaleString("en-BD")}
            </span>
          </p>
        </div>

        <BookingForm service={bookingService} />

        <p className="mt-5 text-center text-xs leading-5 text-gray-500">
          Your booking is sent as a request. The vendor can accept or decline
          it, and you will find it under My Bookings.
        </p>

      </div>
    </main>
  );
}
