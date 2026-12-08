"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import PageLoading from "@/app/components/PageLoading";

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();

  // Blocked accounts are redirected here with ?error=account-blocked,
  // otherwise the reason for the redirect is silently swallowed.
  const searchParams = useSearchParams();
  const blockedMessage =
    searchParams.get("error") === "account-blocked"
      ? "Your account has been blocked. Please contact support."
      : "";

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const displayError = error || blockedMessage;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const { error } = await authClient.signIn.email({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        throw new Error(error.message);
      }

      // Get authenticated user information.
      const sessionResult = await authClient.getSession();

      if (sessionResult.error) {
        throw new Error("Unable to retrieve your account.");
      }

      const user = sessionResult.data?.user;

      if (!user) {
        throw new Error("User session not found.");
      }

      // Role-based redirection.
      switch (user.role) {
        case "admin":
          router.replace("/admin-dashboard");
          break;

        case "vendor":
          router.replace("/vendor-dashboard");
          break;

        case "customer":
          router.replace("/customer-dashboard");
          break;

        default:
          throw new Error("Your account has an invalid role.");
      }

    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f6] px-4 py-10">

      <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-7 shadow-xl shadow-rose-100/40 sm:p-10">

        {/* Header */}
        <div className="mb-9 text-center">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <Sparkles size={27} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Welcome Back!
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Sign in to continue your U Mingle journey.
          </p>

        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />

              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com"
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Password
            </label>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-12 text-sm outline-none transition focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {displayError && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {displayError}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 py-3.5 text-sm font-bold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}

            {!loading && (
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            )}
          </button>

        </form>

        <p className="mt-8 text-center text-sm text-gray-500">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-bold text-rose-500 hover:text-rose-600">
            Create Account
          </Link>
        </p>

      </div>
    </main>
  );
}