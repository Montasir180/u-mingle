
import { ObjectId } from "mongodb";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  MapPin,
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
} from "lucide-react";

import { Suspense } from "react";

import { getDatabase } from "@/lib/mongodb";
import { requireUser } from "@/lib/require-user";
import PageLoading from "@/app/components/PageLoading";



export default function ServiceDetailsPage({ params }) {
  return (
    <Suspense fallback={<PageLoading />}>
      <ServiceDetailsContent params={params} />
    </Suspense>
  );
}

async function ServiceDetailsContent({ params }) {
  // Only signed-in users can view full details.
  const user = await requireUser(["customer", "vendor", "admin"]);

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

  const isOwnService =
    user.role === "vendor" && user.id === service.vendorId;

  const canBook =
    user.role === "customer" && !isOwnService;

  const images = service.images || [];

  return (
    <main className="min-h-screen bg-[#fffafa] px-5 py-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/services"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-rose-500 hover:text-rose-700"
        >
          <ArrowLeft size={17} />
          Back to Services
        </Link>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Images */}
          <div>
            <div className="relative h-[350px] overflow-hidden rounded-3xl bg-rose-100 shadow-lg">
              {images[0] ? (
                <Image
                  src={images[0]}
                  alt={service.serviceName}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-rose-300">
                  No Image Available
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {images.slice(1, 4).map((image, index) => (
                  <div
                    key={index}
                    className="relative h-28 overflow-hidden rounded-xl"
                  >
                    <Image
                      src={image}
                      alt={`${service.serviceName} ${index + 2}`}
                      fill
                      sizes="150px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <span className="inline-flex rounded-full bg-rose-100 px-4 py-2 text-xs font-bold uppercase tracking-wider text-rose-600">
              {service.category}
            </span>

            <h1 className="mt-5 text-3xl font-bold leading-tight text-gray-900 md:text-4xl">
              {service.serviceName}
            </h1>

            <p className="mt-5 flex items-center gap-2 text-gray-500">
              <MapPin size={19} className="text-rose-500" />
              {service.location}
            </p>

            <div className="mt-7 rounded-2xl border border-rose-100 bg-white p-6">
              <p className="text-sm text-gray-500">Service Price</p>

              <p className="mt-1 text-3xl font-bold text-rose-500">
                ৳{Number(service.price).toLocaleString("en-BD")}
              </p>

              <div className="my-5 border-t border-gray-100" />

              <p className="text-sm font-semibold text-gray-800">
                About This Service
              </p>

              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
                {service.description}
              </p>
            </div>

            {/* Vendor */}
            <div className="mt-6 rounded-2xl border border-rose-100 bg-white p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 font-bold text-rose-600">
                  {(service.vendorName || "V").charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="font-bold text-gray-900">
                    {service.vendorName || "Wedding Professional"}
                  </p>

                  <p className="mt-1 flex items-center gap-1 text-xs text-green-600">
                    <BadgeCheck size={14} />
                    Approved Vendor
                  </p>
                </div>
              </div>
            </div>

            {/* Booking action */}
            <div className="mt-7">
              {canBook ? (
                <Link
                  href={`/services/${id}/book`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-6 py-4 font-semibold text-white shadow-lg shadow-rose-200 transition hover:bg-rose-600"
                >
                  <CalendarDays size={19} />
                  Book This Service
                </Link>
              ) : user.role === "vendor" ? (
                <div className="rounded-xl bg-amber-50 p-4 text-center text-sm font-medium text-amber-700">
                  {isOwnService
                    ? "You cannot book your own service."
                    : "Vendor accounts cannot submit customer bookings."}
                </div>
              ) : (
                <div className="rounded-xl bg-gray-100 p-4 text-center text-sm font-medium text-gray-600">
                  Admin accounts cannot submit customer bookings.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
