import { Suspense } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  CalendarDays,
  BadgeCheck,
  UserCheck,
} from "lucide-react";

import DashboardShell from "@/app/components/DashboardShell";
import PageLoading from "@/app/components/PageLoading";
import { requireUser } from "@/lib/require-user";
import { getDatabase } from "@/lib/mongodb";

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function CustomerDashboard() {
  return (
    <Suspense fallback={<PageLoading />}>
      <CustomerDashboardContent />
    </Suspense>
  );
}

async function CustomerDashboardContent() {
  const user = await requireUser(["customer"]);

  const db = await getDatabase();

  const bookings = await db
    .collection("bookings")
    .countDocuments({ customerId: user.id });

  const profileChecks = [
    Boolean(user.name),
    Boolean(user.image),
    Boolean(user.emailVerified),
  ];
  const profileComplete = Math.round(
    (profileChecks.filter(Boolean).length / profileChecks.length) * 100
  );

  const stats = [
    { label: "My Bookings", value: bookings, icon: CalendarCheck },
    { label: "Profile Complete", value: `${profileComplete}%`, icon: UserCheck },
    {
      label: "Email Verified",
      value: user.emailVerified ? "Yes" : "No",
      icon: BadgeCheck,
    },
    { label: "Member Since", value: formatDate(user.createdAt), icon: CalendarDays },
  ];

  return (
    <DashboardShell
      user={user}
      title={`Welcome, ${user.name}!`}
      description="Manage your wedding planning journey from here."
    >

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-bold text-gray-900">
          Welcome to Your Dashboard
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Discover wedding services, connect with vendors and
          manage your bookings from one place.
        </p>

        <Link
          href="/services"
          className="mt-6 inline-flex rounded-xl bg-rose-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
        >
          Explore Services
        </Link>

      </div>

      {/* Account stats loaded from MongoDB */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                <stat.icon size={19} />
              </span>

              <p className="text-sm font-medium text-gray-500">
                {stat.label}
              </p>
            </div>

            <p className="mt-3 text-2xl font-bold text-gray-900">
              {stat.value}
            </p>
          </div>
        ))}

      </div>

    </DashboardShell>
  );
}
