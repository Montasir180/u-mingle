import { Suspense } from "react";
import Link from "next/link";
import {
  Store,
  CalendarDays,
  CheckCircle,
  Clock,
  Crown,
  Plus,
  ArrowRight,
} from "lucide-react";

import DashboardShell from "@/app/components/DashboardShell";
import PageLoading from "@/app/components/PageLoading";
import { requireUser } from "@/lib/require-user";
import { getDatabase } from "@/lib/mongodb";

export default function VendorDashboard() {
  return (
    <Suspense fallback={<PageLoading />}>
      <VendorDashboardContent />
    </Suspense>
  );
}

async function VendorDashboardContent() {
  const user = await requireUser(["vendor"]);

  const db = await getDatabase();

  const servicesCollection = db.collection("services");
  const bookingsCollection = db.collection("bookings");

  const [
    totalServices,
    activeServices,
    pendingBookings,
    acceptedBookings,
  ] = await Promise.all([
    servicesCollection.countDocuments({
      vendorId: user.id,
    }),

    servicesCollection.countDocuments({
      vendorId: user.id,
      status: "approved",
      isActive: true,
    }),

    bookingsCollection.countDocuments({
      vendorId: user.id,
      status: "pending",
    }),

    bookingsCollection.countDocuments({
      vendorId: user.id,
      status: "accepted",
    }),
  ]);

  const plan = user.subscriptionPlan || "free";

  const stats = [
    {
      label: "Total Services",
      value: totalServices,
      icon: Store,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Active Services",
      value: activeServices,
      icon: CheckCircle,
      color: "bg-green-50 text-green-600",
    },
    {
      label: "Pending Requests",
      value: pendingBookings,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Accepted Bookings",
      value: acceptedBookings,
      icon: CalendarDays,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <DashboardShell
      user={user}
      title={`Welcome, ${user.name}!`}
      description="Manage your wedding business with U Mingle."
    >

      <div className="mb-7 rounded-3xl bg-gradient-to-r from-rose-500 to-pink-400 p-7 text-white shadow-lg">

        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">

          <div>
            <p className="text-sm font-medium text-rose-100">
              VENDOR WORKSPACE
            </p>

            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Grow Your Wedding Business
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-rose-50">
              Manage your services, receive booking requests and
              connect with customers through U Mingle.
            </p>

            <Link
              href="/vendor-dashboard/add-service"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-50"
            >
              <Plus size={18} />
              Add New Service
            </Link>
          </div>

          <div className="hidden rounded-2xl bg-white/15 p-6 sm:block">
            <Store size={55} />
          </div>

        </div>

      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {stat.label}
                  </p>

                  <h3 className="mt-3 text-3xl font-bold text-gray-900">
                    {stat.value}
                  </h3>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>

              </div>
            </div>
          );
        })}

      </div>

      <div className="mt-7 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div>
            <div className="flex items-center gap-2">
              <Crown className="text-rose-500" size={21} />

              <h3 className="text-lg font-bold text-gray-900">
                Subscription Plan
              </h3>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Your current plan is{" "}
              <span className="font-bold capitalize text-rose-500">
                {plan}
              </span>
            </p>
          </div>

          <Link
            href="/vendor-dashboard/subscription"
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 px-5 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            Manage Subscription
            <ArrowRight size={17} />
          </Link>

        </div>

      </div>

      <div className="mt-7 grid gap-5 md:grid-cols-2">

        <Link
          href="/vendor-dashboard/services"
          className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:border-rose-200 hover:shadow-md"
        >
          <div className="flex items-center justify-between">

            <Store className="text-rose-500" size={25} />

            <ArrowRight className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-rose-500" />
          </div>

          <h3 className="mt-5 font-bold text-gray-900">
            Manage My Services
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            View, update and manage your wedding services.
          </p>
        </Link>

        <Link
          href="/vendor-dashboard/booking-requests"
          className="group rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:border-rose-200 hover:shadow-md"
        >
          <div className="flex items-center justify-between">

            <CalendarDays className="text-rose-500" size={25} />

            <ArrowRight className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-rose-500" />
          </div>

          <h3 className="mt-5 font-bold text-gray-900">
            Booking Requests
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Review and manage your customer bookings.
          </p>
        </Link>

      </div>

    </DashboardShell>
  );
}