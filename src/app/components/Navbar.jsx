
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  Menu,
  X,
  ArrowUpRight,
  UserRound,
  Settings,
  LayoutDashboard,
  LogOut,
  ChevronDown,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Explore Services", href: "/services" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/" },
];

const dashboardRoutes = {
  customer: "/customer-dashboard",
  vendor: "/vendor-dashboard",
  admin: "/admin-dashboard",
};

export default function Navbar() {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Get current authentication session
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const isLoggedIn = !!user;

  const dashboardLink =
    dashboardRoutes[user?.role] || "/profile";

  // Logout
  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await authClient.signOut();

      setProfileOpen(false);
      setIsOpen(false);

      router.replace("/");
      router.refresh();

    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  // User initials
  const getInitials = (name = "") => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200/70 bg-white/90 backdrop-blur-xl">

      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 md:px-8">

        {/* Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3"
        >
          <Image
            src="/Glossy Red Ü-Inspired Icon.png"
            alt="U Mingle Logo"
            width={48}
            height={48}
            priority
            className="h-11 w-auto object-contain"
          />

          <span className="text-2xl font-bold tracking-tight text-gray-900">
            U <span className="text-rose-500">Mingle</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 lg:flex">

          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-gray-600 transition-colors duration-200 hover:text-rose-500"
            >
              {link.name}
            </Link>
          ))}

        </div>

        {/* Right Side */}
        <div className="hidden items-center gap-3 md:flex">

          {isPending ? (

            // Loading Skeleton
            <div className="h-10 w-28 animate-pulse rounded-full bg-gray-100" />

          ) : isLoggedIn ? (

            // Logged In Profile
            <div className="relative">

              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-3 rounded-full border border-gray-200 bg-white py-1.5 pl-2 pr-3 transition hover:border-rose-300 hover:shadow-sm"
                aria-expanded={profileOpen}
              >

                {/* Profile Image */}
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || "Profile"}
                    className="h-9 w-9 rounded-full border border-gray-100 object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-100 text-sm font-bold text-rose-600">
                    {getInitials(user.name)}
                  </div>
                )}

                <div className="hidden text-left sm:block">
                  <p className="max-w-28 truncate text-sm font-semibold text-gray-800">
                    {user.name}
                  </p>

                  <p className="text-[11px] capitalize text-gray-400">
                    {user.role || "User"}
                  </p>
                </div>

                <ChevronDown
                  size={16}
                  className={`text-gray-500 transition-transform ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />

              </button>

              {/* Profile Dropdown */}
              {profileOpen && (
                <div className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl shadow-gray-200/50">

                  {/* User Information */}
                  <div className="border-b border-gray-100 bg-gray-50/70 p-4">

                    <p className="truncate text-sm font-bold text-gray-900">
                      {user.name}
                    </p>

                    <p className="mt-1 truncate text-xs text-gray-500">
                      {user.email}
                    </p>

                    <span className="mt-3 inline-block rounded-full bg-rose-100 px-3 py-1 text-[11px] font-semibold capitalize text-rose-600">
                      {user.role || "User"} Account
                    </span>

                  </div>

                  {/* Dropdown Links */}
                  <div className="p-2">

                    <Link
                      href={dashboardLink}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-700 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <LayoutDashboard size={18} />
                      Dashboard
                    </Link>

                    <Link
                      href="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-700 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <UserRound size={18} />
                      My Profile
                    </Link>

                    <Link
                      href="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-700 transition hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Settings size={18} />
                      Profile Settings
                    </Link>

                  </div>

                  {/* Logout */}
                  <div className="border-t border-gray-100 p-2">

                    <button
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <LogOut size={18} />

                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>

                  </div>

                </div>
              )}

            </div>

          ) : (

            // Logged Out Buttons
            <>
              <Link
                href="/login"
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:text-rose-500"
              >
                Sign In
              </Link>

              <Link
                href="/register"
                className="group flex items-center gap-2 rounded-full bg-rose-500 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-rose-600 hover:shadow-lg hover:shadow-rose-500/20"
              >
                Get Started

                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            </>

          )}

        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 text-gray-800 transition hover:bg-gray-100 md:hidden"
          aria-label="Toggle navigation"
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="border-t border-gray-100 bg-white px-5 py-6 shadow-lg md:hidden">

          <div className="flex flex-col gap-5">

            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-base font-medium text-gray-700 transition hover:text-rose-500"
              >
                {link.name}
              </Link>
            ))}

            <div className="border-t border-gray-100 pt-5">

              {isPending ? (

                <div className="h-10 animate-pulse rounded-full bg-gray-100" />

              ) : isLoggedIn ? (

                <div className="space-y-3">

                  {/* Mobile Profile */}
                  <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-3">

                    {user.image ? (
                      <img
                        src={user.image}
                        alt={user.name || "Profile"}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-100 font-bold text-rose-600">
                        {getInitials(user.name)}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-gray-900">
                        {user.name}
                      </p>

                      <p className="truncate text-xs text-gray-500">
                        {user.email}
                      </p>

                      <p className="text-xs capitalize text-rose-500">
                        {user.role}
                      </p>
                    </div>

                  </div>

                  <Link
                    href={dashboardLink}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-700 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>

                  <Link
                    href="/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-700 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <UserRound size={18} />
                    My Profile
                  </Link>

                  <Link
                    href="/profile"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-gray-700 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Settings size={18} />
                    Profile Settings
                  </Link>

                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-500 hover:bg-red-50"
                  >
                    <LogOut size={18} />
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>

                </div>

              ) : (

                <div className="flex flex-col gap-3">

                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="rounded-full border border-gray-200 py-3 text-center text-sm font-semibold text-gray-700"
                  >
                    Sign In
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setIsOpen(false)}
                    className="rounded-full bg-rose-500 py-3 text-center text-sm font-semibold text-white transition hover:bg-rose-600"
                  >
                    Get Started
                  </Link>

                </div>

              )}

            </div>

          </div>

        </div>
      )}

    </header>
  );
}
