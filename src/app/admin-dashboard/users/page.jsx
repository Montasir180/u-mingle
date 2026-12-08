import { Suspense } from "react";
import { ShieldCheck, UserRound, Users, Store } from "lucide-react";

import DashboardShell from "@/app/components/DashboardShell";
import PageLoading from "@/app/components/PageLoading";
import { requireUser } from "@/lib/require-user";
import { getDatabase } from "@/lib/mongodb";
import BlockUserButton from "./BlockUserButton";

const roleBadges = {
  customer: "bg-rose-50 text-rose-600",
  vendor: "bg-sky-50 text-sky-600",
  admin: "bg-violet-50 text-violet-600",
};

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <AdminUsersContent />
    </Suspense>
  );
}

async function AdminUsersContent() {
  const user = await requireUser(["admin"]);

  const db = await getDatabase();

  const users = await db
    .collection("user")
    .find(
      {},
      {
        projection: {
          name: 1,
          email: 1,
          role: 1,
          isBlocked: 1,
          createdAt: 1,
        },
      }
    )
    .sort({ createdAt: -1 })
    .toArray();

  const serializedUsers = users.map((entry) => ({
    _id: entry._id.toString(),
    name: entry.name || "Unnamed",
    email: entry.email || "",
    role: entry.role || "customer",
    isBlocked: Boolean(entry.isBlocked),
    createdAt: entry.createdAt || null,
  }));

  const stats = [
    { label: "Total Users", value: serializedUsers.length, icon: Users },
    {
      label: "Customers",
      value: serializedUsers.filter((entry) => entry.role === "customer").length,
      icon: UserRound,
    },
    {
      label: "Vendors",
      value: serializedUsers.filter((entry) => entry.role === "vendor").length,
      icon: Store,
    },
    {
      label: "Blocked",
      value: serializedUsers.filter((entry) => entry.isBlocked).length,
      icon: ShieldCheck,
    },
  ];

  return (
    <DashboardShell
      user={user}
      title="Manage Users"
      description="Review every account on the platform and block anyone who misbehaves."
    >

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

      <div className="mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        <div className="border-b border-gray-100 px-6 py-4">
          <h3 className="text-sm font-bold text-gray-900">
            All Accounts
          </h3>
        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-400">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Email</th>
                <th className="px-6 py-3 font-medium">Role</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Joined</th>
                <th className="px-6 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>

            <tbody>
              {serializedUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-6 text-center text-gray-400"
                  >
                    No users found.
                  </td>
                </tr>
              ) : (
                serializedUsers.map((entry) => (
                  <tr
                    key={entry._id}
                    className="border-b border-gray-50 last:border-0"
                  >
                    <td className="px-6 py-3 font-semibold text-gray-800">
                      {entry.name}

                      {entry._id === user.id && (
                        <span className="ml-2 text-[11px] font-medium text-gray-400">
                          (you)
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-3 text-gray-500">
                      {entry.email}
                    </td>

                    <td className="px-6 py-3">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-bold capitalize ${
                          roleBadges[entry.role] || "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {entry.role}
                      </span>
                    </td>

                    <td className="px-6 py-3">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                          entry.isBlocked
                            ? "bg-red-50 text-red-600"
                            : "bg-green-50 text-green-600"
                        }`}
                      >
                        {entry.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>

                    <td className="px-6 py-3 text-gray-500">
                      {formatDate(entry.createdAt)}
                    </td>

                    <td className="px-6 py-3">
                      {entry._id === user.id || entry.role === "admin" ? (
                        <span className="block text-right text-xs text-gray-400">
                          —
                        </span>
                      ) : (
                        <div className="flex justify-end">
                          <BlockUserButton
                            userId={entry._id}
                            isBlocked={entry.isBlocked}
                          />
                        </div>
                      )}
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
