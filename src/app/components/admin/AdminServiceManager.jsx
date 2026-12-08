
"use client";

import { useMemo, useState, useTransition } from "react";
import {
  Search,
  Store,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  Loader2,
  Eye,
  X,
  ImageOff,
} from "lucide-react";

const tabs = [
  { label: "All Services", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

const statusStyles = {
  pending: "bg-amber-50 text-amber-600",
  approved: "bg-green-50 text-green-600",
  rejected: "bg-red-50 text-red-600",
};

export default function AdminServiceManager({ initialServices }) {
  const [services, setServices] = useState(initialServices);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedService, setSelectedService] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const matchesStatus =
        activeTab === "all" || service.status === activeTab;

      const matchesSearch =
        service.serviceName?.toLowerCase().includes(search.toLowerCase()) ||
        service.category?.toLowerCase().includes(search.toLowerCase()) ||
        service.vendorName?.toLowerCase().includes(search.toLowerCase());

      return matchesStatus && matchesSearch;
    });
  }, [services, activeTab, search]);

  const counts = {
    all: services.length,
    pending: services.filter((s) => s.status === "pending").length,
    approved: services.filter((s) => s.status === "approved").length,
    rejected: services.filter((s) => s.status === "rejected").length,
  };

  async function updateService(id, status) {
    const action = status === "approved" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this service?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    startTransition(async () => {
      try {
        const response = await fetch(`/api/admin/services/${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        setServices((previous) =>
          previous.map((service) =>
            service._id === id
              ? { ...service, status, isActive: status === "approved" }
              : service
          )
        );

        setSelectedService((previous) =>
          previous?._id === id
            ? { ...previous, status, isActive: status === "approved" }
            : previous
        );

        setMessage(data.message);

      } catch (err) {
        setError(err.message || "Something went wrong.");
      }
    });
  }

  async function deleteService(id) {
    const confirmed = window.confirm(
      "This service will be permanently deleted. Continue?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    startTransition(async () => {
      try {
        const response = await fetch(`/api/admin/services/${id}`, {
          method: "DELETE",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message);
        }

        setServices((previous) =>
          previous.filter((service) => service._id !== id)
        );

        setSelectedService(null);
        setMessage(data.message);

      } catch (err) {
        setError(err.message || "Failed to delete service.");
      }
    });
  }

  return (
    <div>
      {/* Summary Cards */}
      <div className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setActiveTab(tab.value)}
            className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition ${
              activeTab === tab.value
                ? "border-rose-300 ring-2 ring-rose-100"
                : "border-gray-100 hover:border-rose-200"
            }`}
          >
            <p className="text-sm font-medium text-gray-500">
              {tab.label}
            </p>

            <p className="mt-3 text-3xl font-bold text-gray-900">
              {counts[tab.value]}
            </p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Service Management
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Review and manage vendor service submissions.
          </p>
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search services or vendors..."
            className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-rose-400"
          />
        </div>
      </div>

      {/* Feedback */}
      {message && (
        <div className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Service Cards */}
      {filteredServices.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-gray-200 bg-white py-20 text-center">
          <Store size={42} className="mx-auto text-rose-400" />

          <h3 className="mt-4 text-lg font-bold text-gray-800">
            No Services Found
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            There are no services matching your selection.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredServices.map((service) => (
            <div
              key={service._id}
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative">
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

                <span
                  className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                    statusStyles[service.status] || "bg-gray-100 text-gray-600"
                  }`}
                >
                  {service.status}
                </span>
              </div>

              <div className="p-5">
                <p className="text-xs font-semibold text-rose-500">
                  {service.category}
                </p>

                <h3 className="mt-2 text-lg font-bold text-gray-900">
                  {service.serviceName}
                </h3>

                <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
                  {service.description}
                </p>

                <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
                  <MapPin size={16} />
                  {service.location}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                  <div>
                    <p className="text-xs text-gray-400">Vendor</p>
                    <p className="mt-1 text-sm font-semibold text-gray-800">
                      {service.vendorName || "Unknown Vendor"}
                    </p>
                  </div>

                  <p className="text-lg font-bold text-rose-500">
                    ৳{Number(service.price).toLocaleString("en-BD")}
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setSelectedService(service)}
                    className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-gray-100 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
                  >
                    <Eye size={16} />
                    View Details
                  </button>

                  {service.status !== "approved" && (
                    <button
                      disabled={isPending}
                      onClick={() => updateService(service._id, "approved")}
                      className="flex items-center justify-center gap-2 rounded-xl bg-green-50 py-2.5 text-sm font-semibold text-green-600 transition hover:bg-green-100 disabled:opacity-50"
                    >
                      <CheckCircle2 size={16} />
                      Approve
                    </button>
                  )}

                  {service.status !== "rejected" && (
                    <button
                      disabled={isPending}
                      onClick={() => updateService(service._id, "rejected")}
                      className="flex items-center justify-center gap-2 rounded-xl bg-red-50 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                    >
                      <XCircle size={16} />
                      Reject
                    </button>
                  )}

                  <button
                    disabled={isPending}
                    onClick={() => deleteService(service._id)}
                    className="col-span-2 flex items-center justify-center gap-2 rounded-xl border border-gray-200 py-2.5 text-sm font-semibold text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                    Delete Service
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Service Details Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <h3 className="text-lg font-bold text-gray-900">
                Service Details
              </h3>

              <button
                onClick={() => setSelectedService(null)}
                className="rounded-full bg-gray-100 p-2 text-gray-500 hover:bg-gray-200"
                aria-label="Close details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="p-6">
              {selectedService.images?.[0] ? (
                <img
                  src={selectedService.images[0]}
                  alt={selectedService.serviceName}
                  className="h-56 w-full rounded-2xl object-cover"
                />
              ) : (
                <div className="flex h-56 w-full items-center justify-center rounded-2xl bg-rose-50 text-rose-300">
                  <ImageOff size={44} />
                </div>
              )}

              <h2 className="mt-5 text-2xl font-bold text-gray-900">
                {selectedService.serviceName}
              </h2>

              <p className="mt-2 text-sm font-medium text-rose-500">
                {selectedService.category}
              </p>

              <p className="mt-4 text-sm leading-7 text-gray-600">
                {selectedService.description}
              </p>

              <div className="mt-5 space-y-3 rounded-2xl bg-gray-50 p-5 text-sm">
                <p>
                  <strong>Vendor:</strong>{" "}
                  {selectedService.vendorName || "Unknown"}
                </p>

                <p>
                  <strong>Location:</strong>{" "}
                  {selectedService.location}
                </p>

                <p>
                  <strong>Price:</strong>{" "}
                  ৳{Number(selectedService.price).toLocaleString("en-BD")}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  <span className="capitalize">
                    {selectedService.status}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {isPending && (
        <div className="fixed bottom-6 right-6 flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm text-white shadow-lg">
          <Loader2 size={17} className="animate-spin" />
          Updating service...
        </div>
      )}
    </div>
  );
}
