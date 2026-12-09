"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  UserRound,
  Store,
  ShieldCheck,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  Sparkles,
  Heart,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { isValidPhone } from "@/lib/phone";

const roles = [
  {
    value: "customer",
    label: "Customer",
    description: "Find wedding services",
    icon: UserRound,
  },
  {
    value: "vendor",
    label: "Vendor",
    description: "Provide wedding services",
    icon: Store,
  },
  {
    value: "admin",
    label: "Admin",
    description: "Manage the platform",
    icon: ShieldCheck,
  },
];

export default function RegisterPage() {
  const router = useRouter();

  const [role, setRole] = useState("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [showAdminCode, setShowAdminCode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    adminCode: "",
  });

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError("");
  };

  // Handle role selection
  const handleRoleChange = (selectedRole) => {
    setRole(selectedRole);
    setError("");

    setFormData((prev) => ({
      ...prev,
      adminCode: "",
    }));
  };

  // Form validation
  const validateForm = () => {
    if (formData.name.trim().length < 2) {
      return "Please enter your full name.";
    }

    if (!formData.email.trim()) {
      return "Please enter your email address.";
    }

    const phone = formData.phone.trim();

    if (!isValidPhone(phone)) {
      return "Please enter a valid phone number.";
    }

    // Length is checked first so a short password reports the actual
    // problem instead of a missing uppercase letter.
    if (formData.password.length < 6) {
      return "Password must be at least 6 characters.";
    }

    if (!/[A-Z]/.test(formData.password)) {
      return "Password must contain at least one uppercase letter.";
    }

    if (!/[a-z]/.test(formData.password)) {
      return "Password must contain at least one lowercase letter.";
    }

    if (role === "admin" && !formData.adminCode.trim()) {
      return "Please enter the admin secret code.";
    }

    return null;
  };

  // Registration handler
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);

      const { data, error: signupError } =
        await authClient.signUp.email({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          password: formData.password,
          role: role,

          ...(role === "admin" && {
            adminCode: formData.adminCode.trim(),
          }),
        });

      if (signupError) {
        throw new Error(
          signupError.message || "Registration failed."
        );
      }

      if (!data?.user) {
        throw new Error(
          "Account created, but the session could not be established. Please sign in."
        );
      }

      // Role-based dashboard redirection
      const dashboardRoutes = {
        customer: "/customer-dashboard",
        vendor: "/vendor-dashboard",
        admin: "/admin-dashboard",
      };

      router.replace(dashboardRoutes[role]);

    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#faf8f6] px-4 py-10">

      <div className="w-full max-w-lg">

        {/* Registration Card */}
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-xl shadow-rose-100/40 sm:p-9">

          {/* Header */}
          <div className="mb-8 text-center">

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
              <Heart size={27} fill="currentColor" />
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              Join U <span className="text-rose-500">Mingle</span>
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Create your account and start your journey with us.
            </p>

          </div>

          {/* Role Selection */}
          <div className="mb-7">

            <label className="mb-3 block text-sm font-semibold text-gray-800">
              Choose Your Account Type
            </label>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">

              {roles.map((item) => {
                const Icon = item.icon;
                const active = role === item.value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleRoleChange(item.value)}
                    className={`flex flex-col items-center rounded-2xl border p-3 text-center transition-all duration-200 sm:p-4 ${
                      active
                        ? "border-rose-500 bg-rose-50 text-rose-600 shadow-sm"
                        : "border-gray-200 bg-white text-gray-600 hover:border-rose-300 hover:bg-rose-50/30"
                    }`}
                  >
                    <Icon size={24} className="mb-2" />

                    <span className="text-xs font-bold sm:text-sm">
                      {item.label}
                    </span>

                    <span className="mt-1 text-[10px] leading-tight text-gray-400 sm:text-xs">
                      {item.description}
                    </span>

                  </button>
                );
              })}

            </div>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleRegister} className="space-y-4">

            {/* Full Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Full Name
              </label>

              <div className="relative">

                <User
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/50 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:bg-white focus:ring-2 focus:ring-rose-100"
                />

              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Phone Number
              </label>

              <div className="relative">

                <Phone
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="tel"
                  name="phone"
                  required
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+8801XXXXXXXXX"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/50 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:bg-white focus:ring-2 focus:ring-rose-100"
                />

              </div>

              <p className="mt-2 text-xs text-gray-400">
                Your phone number will be shared with the other party when you make or receive a booking.
              </p>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email Address
              </label>

              <div className="relative">

                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/50 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:bg-white focus:ring-2 focus:ring-rose-100"
                />

              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>

              <div className="relative">

                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/50 py-3 pl-11 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:bg-white focus:ring-2 focus:ring-rose-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-rose-500"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

              <p className="mt-2 text-xs text-gray-400">
                Minimum 6 characters, including uppercase and lowercase letters.
              </p>
            </div>

            {/* Admin Secret Code */}
            {role === "admin" && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Admin Secret Code
                </label>

                <div className="relative">

                  <ShieldCheck
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-400"
                  />

                  <input
                    type={showAdminCode ? "text" : "password"}
                    name="adminCode"
                    required
                    autoComplete="off"
                    value={formData.adminCode}
                    onChange={handleChange}
                    placeholder="Enter admin authorization code"
                    className="w-full rounded-xl border border-rose-200 bg-rose-50/40 py-3 pl-11 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:bg-white focus:ring-2 focus:ring-rose-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowAdminCode(!showAdminCode)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-rose-500"
                    aria-label="Toggle admin code visibility"
                  >
                    {showAdminCode ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>

                </div>

                <p className="mt-2 text-xs text-rose-500">
                  Admin registration requires a valid authorization code.
                </p>

              </div>
            )}

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-rose-500/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-rose-600 hover:shadow-rose-500/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >

              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}

            </button>

          </form>

          {/* Login Link */}
          <div className="mt-7 border-t border-gray-100 pt-6 text-center">

            <p className="text-sm text-gray-500">
              Already have an account?{" "}

              <Link
                href="/login"
                className="font-bold text-rose-500 transition hover:text-rose-600"
              >
                Sign In
              </Link>
            </p>

          </div>

        </div>

        {/* Bottom Text */}
        <p className="mt-6 text-center text-xs text-gray-400">
          <Sparkles size={12} className="mr-1 inline-block" />
          Make your special moments unforgettable with U Mingle.
        </p>

      </div>

    </main>
  );
}