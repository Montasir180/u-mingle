
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  ArrowUpDown,
  Heart,
  ArrowRight,
  PackageSearch,
} from "lucide-react";

import { SERVICE_CATEGORY_FILTERS } from "@/lib/categories";

const categories = SERVICE_CATEGORY_FILTERS;

export default function ServicesClient({ services = [] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("newest");

  const filteredServices = useMemo(() => {
    let result = [...services];

    if (search.trim()) {
      result = result.filter((service) =>
        service.serviceName
          ?.toLowerCase()
          .includes(search.toLowerCase())
      );
    }

    if (category !== "All Categories") {
      result = result.filter(
        (service) => service.category === category
      );
    }

    if (location.trim()) {
      result = result.filter((service) =>
        service.location
          ?.toLowerCase()
          .includes(location.toLowerCase())
      );
    }

    if (sort === "low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else {
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    }

    return result;
  }, [services, search, category, location, sort]);

  return (
    <main className="min-h-screen bg-[#fffafa]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-rose-100 via-white to-pink-50 px-5 py-20">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-rose-200/40 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-pink-200/40 blur-3xl" />

        <div className="relative mx-auto max-w-7xl text-center">
          <span className="inline-flex rounded-full border border-rose-200 bg-white/70 px-4 py-2 text-sm font-semibold text-rose-600">
            Discover Your Perfect Wedding
          </span>

          <h1 className="mt-6 text-4xl font-bold tracking-tight text-gray-900 md:text-6xl">
            Find Everything for Your{" "}
            <span className="text-rose-500">Special Day</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-gray-600">
            Explore trusted wedding professionals and discover
            services that make your celebration unforgettable.
          </p>

          <div className="mx-auto mt-9 flex max-w-2xl items-center gap-3 rounded-2xl border border-rose-100 bg-white p-3 shadow-xl shadow-rose-100/50">
            <Search className="ml-2 h-5 w-5 shrink-0 text-rose-400" />

            <input
              type="text"
              placeholder="Search wedding services..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent px-2 py-3 text-sm text-gray-800 outline-none"
            />

            <button
              type="button"
              className="rounded-xl bg-rose-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
              onClick={() =>
                document
                  .getElementById("service-results")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              Search
            </button>
          </div>
        </div>
      </section>

      {/* Marketplace */}
      <section
        id="service-results"
        className="mx-auto max-w-7xl px-5 py-16"
      >
        <div className="mb-9 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-rose-500">
              Explore Services
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              Wedding Services
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Discover the right professionals for your celebration.
            </p>
          </div>

          <p className="text-sm font-medium text-gray-500">
            {filteredServices.length} services found
          </p>
        </div>

        {/* Filters */}
        <div className="mb-9 grid gap-4 rounded-2xl border border-rose-100 bg-white p-5 shadow-sm md:grid-cols-3">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <SlidersHorizontal size={16} />
              Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-rose-400"
            >
              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <MapPin size={16} />
              Location
            </label>

            <input
              type="text"
              placeholder="Enter city or location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-rose-400"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
              <ArrowUpDown size={16} />
              Sort By
            </label>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-rose-400"
            >
              <option value="newest">Newest First</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Service Cards */}
        {filteredServices.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredServices.map((service) => (
              <article
                key={service._id}
                className="group overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-rose-100/60"
              >
                <div className="relative h-56 overflow-hidden bg-rose-50">
                  {service.images?.[0] ? (
                    <Image
                      src={service.images[0]}
                      alt={service.serviceName || "Wedding service"}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover transition duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-rose-300">
                      <PackageSearch size={48} />
                    </div>
                  )}

                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-rose-600 shadow">
                    {service.category}
                  </span>

                  <button
                    type="button"
                    aria-label="Save service"
                    disabled
                    title="Save feature coming soon"
                    className="absolute right-4 top-4 rounded-full bg-white/95 p-2 text-gray-400 shadow"
                  >
                    <Heart size={17} />
                  </button>
                </div>

                <div className="p-5">
                  <h3 className="truncate text-lg font-bold text-gray-900">
                    {service.serviceName}
                  </h3>

                  <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                    <MapPin size={15} className="text-rose-400" />
                    <span className="truncate">
                      {service.location}
                    </span>
                  </p>

                  <div className="my-5 flex items-center justify-between border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-xs text-gray-400">Starting from</p>
                      <p className="text-xl font-bold text-rose-500">
                        ৳{Number(service.price).toLocaleString("en-BD")}
                      </p>
                    </div>

                    <Link
                      href={`/services/${service._id}`}
                      className="flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-500 hover:text-white"
                    >
                      Details
                      <ArrowRight size={15} />
                    </Link>
                  </div>

                  <p className="truncate text-xs text-gray-400">
                    Provided by {service.vendorName || "Wedding Professional"}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-rose-200 bg-white py-20 text-center">
            <PackageSearch className="mx-auto h-12 w-12 text-rose-300" />

            <h3 className="mt-5 text-xl font-bold text-gray-800">
              No services found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Try changing your search or filter options.
            </p>

            <button
              onClick={() => {
                setSearch("");
                setCategory("All Categories");
                setLocation("");
                setSort("newest");
              }}
              className="mt-6 rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-600"
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
