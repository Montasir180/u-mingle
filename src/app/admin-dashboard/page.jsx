import { Suspense } from "react";
import {
  Users,
  UserRound,
  Store,
  ShieldCheck,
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

const roleBadges = {
  customer: "bg-rose-50 text-rose-600",
  vendor: "bg-sky-50 text-sky-600",
  admin: "bg-violet-50 text-violet-600",
};

export default function AdminDashboard() {
  return (
    <Suspense fallback={<PageLoading />}>
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  const user = await requireUser(["admin"]);

  const db = await getDatabase();
  const users = db.collection("user");

  const [totalUsers, customers, vendors, admins, recentUsers] =
    await Promise.all([
      users.countDocuments(),
      users.countDocuments({ role: "customer" }),
      users.countDocuments({ role: "vendor" }),
      users.countDocuments({ role: "admin" }),
      users
        .find(
          {},
          { projection: { name: 1, email: 1, role: 1, createdAt: 1 } }
        )
        .sort({ createdAt: -1 })
        .limit(5)
        .toArray(),
    ]);

  const stats = [
    { label: "Total Users", value: totalUsers, icon: Users },
    { label: "Customers", value: customers, icon: UserRound },
    { label: "Vendors", value: vendors, icon: Store },
    { label: "Admins", value: admins, icon: ShieldCheck },
  ];

  return (
    <DashboardShell
      user={user}
      title={`Welcome, ${user.name}!`}
      description="Manage and monitor the U Mingle platform."
    >

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-bold text-gray-900">
          Administration Workspace
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Manage platform users, wedding services and transactions
          from your administration dashboard.
        </p>

        <div className="mt-6 inline-flex rounded-xl bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-600">
          Administrator Access
        </div>

      </div>

      {/* Platform statistics loaded from MongoDB */}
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

      {/* Recent sign-ups loaded from MongoDB */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="border-b border-gray-100 px-6 py-4">
          <h3 className="text-sm font-bold text-gray-900">
            Recent Sign-ups
          </h3>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Email</th>
                <th className="px-6 py-3 font-medium">Role</th>
                <th className="px-6 py-3 font-medium">Joined</th>
              </tr>
            </thead>

            <tbody>
              {recentUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-6 text-center text-gray-400"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                recentUsers.map((recent) => (
                  <tr
                    key={String(recent._id)}
                    className="border-b border-gray-50 last:border-0"
                  >
                    <td className="px-6 py-3 font-semibold text-gray-800">
                      {recent.name}
                    </td>

                    <td className="px-6 py-3 text-gray-500">
                      {recent.email}
                    </td>

                    <td className="px-6 py-3">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-bold capitalize ${
                          roleBadges[recent.role] || "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {recent.role || "customer"}
                      </span>
                    </td>

                    <td className="px-6 py-3 text-gray-500">
                      {formatDate(recent.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>

        </div>

      </div>

    </DashboardShell>
  );
}
