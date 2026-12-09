import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getDatabase } from "@/lib/mongodb";
import {
  ArrowRight,
  MapPin,
  Sparkles,
  Tag,
  Heart,
  Clock,
} from "lucide-react";

const formatPrice = (price) => {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(Number(price) || 0);
};

// The services grid reads live database data on every request, so it is
// rendered behind a Suspense boundary. This lets Next.js prerender the
// rest of the home page statically.
export default function RecentServices() {
  return (
    <Suspense fallback={<ServicesSectionSkeleton />}>
      <RecentServicesContent />
    </Suspense>
  );
}

async function RecentServicesContent() {
  // Marks this subtree as request-time dynamic. The Mongo driver reads
  // the current time internally, which fails prerendering if it runs
  // before any uncached or request data is accessed.
  await connection();

  let services = [];

  try {
    const db = await getDatabase();

    services = await db
      .collection("services")
      .find({
        status: "approved",
        isActive: true,
      })
      .sort({ createdAt: -1 })
      .limit(6)
      .toArray();

    // Convert MongoDB ObjectId into string
    services = services.map((service) => ({
      ...service,
      _id: service._id.toString(),
    }));
  } catch (error) {
    console.error("Recent services fetch error:", error);
  }

  return (
    <section className="relative overflow-hidden bg-[#fffaf8] px-5 py-20 sm:py-24">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-40 top-20 h-80 w-80 rounded-full bg-rose-200/30 blur-[100px]" />
      <div className="pointer-events-none absolute -right-40 bottom-10 h-80 w-80 rounded-full bg-pink-200/30 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-rose-500">
              <Sparkles size={15} />
              Freshly Added
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl md:text-5xl">
              Recently Added
              <span className="block text-rose-500">
                Wedding Services.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
              Discover the latest wedding services added by our trusted
              vendors. Find everything you need for your special day.
            </p>
          </div>

          <Link
            href="/services"
            className="group inline-flex w-fit items-center gap-2 rounded-full border border-rose-200 bg-white px-6 py-3 text-sm font-semibold text-rose-500 transition-all duration-300 hover:border-rose-500 hover:bg-rose-500 hover:text-white"
          >
            Explore All Services
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Services Grid */}
        {services.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const image =
                Array.isArray(service.images)
                  ? service.images[0]
                  : service.images || service.image;

              return (
                <article
                  key={service._id}
                  className="group overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-sm transition-all duration-500 hover:-translate-y-2 hover:shadow-xl hover:shadow-rose-100/70"
                >
                  {/* Image */}
                  <Link
                    href={`/services/${service._id}`}
                    className="relative block h-60 overflow-hidden bg-rose-50"
                  >
                    {image ? (
                      <img
                        src={image}
                        alt={service.serviceName || "Wedding service"}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Heart
                          size={45}
                          className="text-rose-200"
                        />
                      </div>
                    )}

                    {/* Category Badge */}
                    {service.category && (
                      <span className="absolute left-4 top-4 rounded-full border border-white/40 bg-white/90 px-4 py-2 text-xs font-bold text-rose-500 shadow-sm backdrop-blur-md">
                        {service.category}
                      </span>
                    )}

                    {/* Latest Badge */}
                    <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-rose-500 px-3 py-2 text-xs font-bold text-white shadow-lg">
                      <Sparkles size={12} />
                      New
                    </span>
                  </Link>

                  {/* Content */}
                  <div className="p-6">

                    {/* Vendor Name */}
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-rose-400">
                      {service.vendorName || "U Mingle Vendor"}
                    </p>

                    {/* Service Name */}
                    <Link href={`/services/${service._id}`}>
                      <h3 className="line-clamp-1 text-xl font-bold text-gray-900 transition-colors hover:text-rose-500">
                        {service.serviceName || "Wedding Service"}
                      </h3>
                    </Link>

                    {/* Description */}
                    <p className="mt-3 line-clamp-2 min-h-[48px] text-sm leading-6 text-gray-500">
                      {service.description ||
                        "Discover this wonderful wedding service and make your special day unforgettable."}
                    </p>

                    {/* Location */}
                    <div className="mt-5 flex items-center gap-2 text-sm text-gray-500">
                      <MapPin
                        size={16}
                        className="shrink-0 text-rose-400"
                      />
                      <span className="truncate">
                        {service.location || "Location not specified"}
                      </span>
                    </div>

                    {/* Price and Button */}
                    <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">
                      <div>
                        <p className="mb-1 text-xs text-gray-400">
                          Starting from
                        </p>

                        <p className="text-lg font-extrabold text-rose-500">
                          {formatPrice(service.price)}
                        </p>
                      </div>

                      <Link
                        href={`/services/${service._id}`}
                        className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-5 py-2.5 text-sm font-bold text-rose-500 transition-all duration-300 hover:bg-rose-500 hover:text-white"
                      >
                        View Details
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className="rounded-3xl border border-dashed border-rose-200 bg-white/70 px-6 py-16 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-rose-50">
              <Tag size={28} className="text-rose-400" />
            </div>

            <h3 className="text-xl font-bold text-gray-800">
              No Services Available Yet
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
              Our vendors are preparing amazing wedding services for you.
              Please check back soon!
            </p>

            <Link
              href="/services"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-rose-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
            >
              Explore Services
              <ArrowRight size={16} />
            </Link>
          </div>
        )}

        {/* Bottom Note */}
        {services.length > 0 && (
          <div className="mt-10 flex items-center justify-center gap-2 text-sm text-gray-400">
            <Clock size={15} />
            Showing the latest {services.length} services
          </div>
        )}
      </div>
    </section>
  );
}

// Loading placeholder shown while the live services query streams in.
function ServicesSectionSkeleton() {
  return (
    <section className="relative overflow-hidden bg-[#fffaf8] px-5 py-20 sm:py-24">
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-12 h-12 w-72 animate-pulse rounded-full bg-rose-100" />

        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className="h-96 animate-pulse rounded-3xl bg-white shadow-sm"
            />
          ))}
        </div>
      </div>
    </section>
  );
}