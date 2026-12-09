"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Pencil,
  MapPin,
  Loader2,
  Store,
  ImageOff,
} from "lucide-react";

export default function ServiceList() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function fetchServices() {
      try {
        const response = await fetch("/api/vendor/services");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        if (!ignore) setServices(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchServices();

    return () => {
      ignore = true;
    };
  }, []);

  async function deleteService(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this service?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/vendor/services/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setServices((previous) =>
        previous.filter((service) => service._id !== id)
      );

    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center">
        <Loader2 className="animate-spin text-rose-500" size={32} />
      </div>
    );
  }

  return (
    <div>

      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Your Services
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage all your wedding services.
          </p>
        </div>

        <Link
          href="/vendor-dashboard/add-service"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
        >
          <Plus size={18} />
          Add New Service
        </Link>

      </div>

      {error && (
        <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {error ? null : services.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-200 bg-white py-20 text-center">

          <Store className="mx-auto text-rose-400" size={45} />

          <h3 className="mt-4 text-lg font-bold text-gray-800">
            No Services Yet
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Start by adding your first wedding service.
          </p>

          <Link
            href="/vendor-dashboard/add-service"
            className="mt-6 inline-flex rounded-xl bg-rose-500 px-6 py-3 text-sm font-semibold text-white"
          >
            Create Your First Service
          </Link>

        </div>
      ) : (

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">

          {services.map((service) => (

            <div
              key={service._id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >

              {service.images?.[0] ? (
                <img
                  src={service.images[0]}
                  alt={service.serviceName}
                  className="h-48 w-full object-cover"
                />
              ) : (
                <div className="flex h-48 w-full items-center justify-center bg-rose-50 text-rose-300">
                  <ImageOff size={42} />
                </div>
              )}

              <div className="p-5">

                <div className="flex items-start justify-between gap-3">

                  <h3 className="font-bold text-gray-900">
                    {service.serviceName}
                  </h3>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      service.status === "approved"
                        ? "bg-green-50 text-green-600"
                        : service.status === "rejected"
                        ? "bg-red-50 text-red-600"
                        : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    {service.status}
                  </span>

                </div>

                <p className="mt-2 text-sm text-gray-500">
                  {service.category}
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                  <MapPin size={16} />
                  {service.location}
                </div>

                <p className="mt-4 text-xl font-bold text-rose-500">
                  ৳{Number(service.price).toLocaleString("en-BD")}
                </p>

                <div className="mt-5 flex gap-3 border-t border-gray-100 pt-4">

                  <button
                    disabled
                    title="Edit functionality will be added next"
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gray-100 py-2 text-sm font-medium text-gray-500"
                  >
                    <Pencil size={16} />
                    Edit
                  </button>

                  <button
                    onClick={() => deleteService(service._id)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 py-2 text-sm font-medium text-red-500 transition hover:bg-red-100"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>

                </div>

              </div>

            </div>

          ))}

        </div>
      )}

    </div>
  );
}