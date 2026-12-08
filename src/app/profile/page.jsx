import { Suspense } from "react";
import Link from "next/link";

import PageLoading from "@/app/components/PageLoading";
import { requireUser } from "@/lib/require-user";
import ProfileForm from "./ProfileForm";

const dashboardRoutes = {
  customer: "/customer-dashboard",
  vendor: "/vendor-dashboard",
  admin: "/admin-dashboard",
};

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ProfileContent />
    </Suspense>
  );
}

async function ProfileContent() {
  const user = await requireUser([
    "customer",
    "vendor",
    "admin",
  ]);

  return (
    <main className="min-h-screen bg-[#faf8f6] px-4 py-12">

      <div className="mx-auto max-w-2xl">

        <Link
          href={dashboardRoutes[user.role]}
          className="text-sm font-semibold text-rose-500 hover:text-rose-600"
        >
          ← Back to Dashboard
        </Link>

        <div className="mt-6 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">

          {/* Profile Header */}
          <div className="bg-rose-50 px-6 py-10 text-center">

            {user.image ? (
              <img
                src={user.image}
                alt={user.name}
                className="mx-auto h-24 w-24 rounded-full border-4 border-white object-cover shadow-sm"
              />
            ) : (
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-rose-200 text-3xl font-bold text-rose-600">
                {user.name?.charAt(0)?.toUpperCase()}
              </div>
            )}

            <h1 className="mt-4 text-2xl font-bold text-gray-900">
              {user.name}
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              {user.email}
            </p>

            <span className="mt-4 inline-block rounded-full bg-white px-5 py-2 text-xs font-bold capitalize text-rose-600">
              {user.role} Account
            </span>

          </div>

          {/* Profile Information */}
          <div className="p-6 sm:p-8">

            <h2 className="mb-6 text-lg font-bold text-gray-900">
              Personal Information
            </h2>

            <div className="space-y-5">

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                  Full Name
                </p>
                <p className="mt-2 text-sm font-semibold text-gray-800">
                  {user.name}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                  Email Address
                </p>
                <p className="mt-2 text-sm font-semibold text-gray-800">
                  {user.email}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                  Account Role
                </p>
                <p className="mt-2 text-sm font-semibold capitalize text-gray-800">
                  {user.role}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                  Email Verification
                </p>
                <p className="mt-2 text-sm font-semibold text-gray-800">
                  {user.emailVerified ? "Verified" : "Not Verified"}
                </p>
              </div>

            </div>

            {/* Edit name, avatar and password — writes back to MongoDB */}
            <ProfileForm user={user} />

          </div>

        </div>

      </div>

    </main>
  );
}
