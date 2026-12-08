
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Store,
  CalendarDays,
  CreditCard,
  UserRound,
  Settings,
  ArrowLeft,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

const roleLinks = {
  customer: [
    {
      name: "Overview",
      href: "/customer-dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "My Bookings",
      href: "/customer-dashboard/bookings",
      icon: CalendarDays,
    },
  ],

  vendor: [
    {
      name: "Overview",
      href: "/vendor-dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "My Services",
      href: "/vendor-dashboard/services",
      icon: Store,
    },
    {
      name: "Add Service",
      href: "/vendor-dashboard/add-service",
      icon: Store,
    },
    {
      name: "Booking Requests",
      href: "/vendor-dashboard/booking-requests",
      icon: CalendarDays,
    },
    {
      name: "Subscription",
      href: "/vendor-dashboard/subscription",
      icon: CreditCard,
    },
  ],

  admin: [
    {
      name: "Overview",
      href: "/admin-dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Manage Users",
      href: "/admin-dashboard/users",
      icon: UserRound,
    },
    {
      name: "Manage Services",
      href: "/admin-dashboard/services",
      icon: Store,
    },
    {
      name: "Transactions",
      href: "/admin-dashboard/transactions",
      icon: CreditCard,
    },
  ],
};

function Profile({ user }) {
  return (
    <div className="flex items-center gap-3">
      {user.image ? (
        <Image
          src={user.image}
          alt={user.name || "User"}
          width={44}
          height={44}
          unoptimized
          className="h-11 w-11 rounded-full border border-rose-100 object-cover"
        />
      ) : (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100 text-lg font-bold text-rose-600">
          {user.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
      )}

      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-gray-900">
          {user.name || "User"}
        </p>
        <p className="text-xs capitalize text-rose-500">{user.role}</p>
      </div>
    </div>
  );
}

function SidebarContent({ user, links, isActive, onClose, mobile = false }) {
  return (
    <div className="flex h-full flex-col bg-white">
      {/* Logo */}
      <div className="flex h-20 shrink-0 items-center justify-between border-b border-gray-100 px-6">
        <Link
          href="/"
          onClick={mobile ? onClose : undefined}
          className="text-2xl font-extrabold tracking-tight text-gray-900"
        >
          U <span className="text-rose-500">Mingle</span>
        </Link>

        {mobile && (
          <button
            onClick={onClose}
            aria-label="Close navigation"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-50 text-gray-600 transition hover:bg-rose-50 hover:text-rose-600"
          >
            <X size={21} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 overflow-y-auto p-4">
        <p className="mb-4 px-3 pt-2 text-xs font-bold uppercase tracking-[0.15em] text-gray-400">
          Workspace
        </p>

        {links.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href);

          return (
            <Link
              key={link.name}
              href={link.href}
              onClick={mobile ? onClose : undefined}
              className={`group flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-200 ${
                active
                  ? "bg-rose-50 text-rose-600"
                  : "text-gray-600 hover:bg-rose-50 hover:text-rose-600"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  size={20}
                  className={`transition-transform duration-200 ${
                    active
                      ? "text-rose-500"
                      : "text-gray-500 group-hover:text-rose-500"
                  }`}
                />
                {link.name}
              </span>

              {active && <ChevronRight size={17} className="text-rose-400" />}
            </Link>
          );
        })}

        <div className="my-5 border-t border-gray-100" />

        <p className="mb-3 px-3 text-xs font-bold uppercase tracking-[0.15em] text-gray-400">
          Account
        </p>

        <Link
          href="/profile"
          onClick={mobile ? onClose : undefined}
          className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium transition ${
            isActive("/profile")
              ? "bg-rose-50 text-rose-600"
              : "text-gray-600 hover:bg-rose-50 hover:text-rose-600"
          }`}
        >
          <Settings size={20} />
          My Profile
        </Link>

        <Link
          href="/"
          onClick={mobile ? onClose : undefined}
          className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
        >
          <ArrowLeft size={20} />
          Back to Website
        </Link>
      </nav>

      {/* Profile */}
      <div className="shrink-0 border-t border-gray-100 p-5">
        <Profile user={user} />
      </div>
    </div>
  );
}

export default function DashboardShell({
  user,
  title,
  description,
  children,
}) {
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);

  const links = roleLinks[user.role] || [];

  // Prevent body scrolling while drawer is open
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    function handleEscape(e) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  function isActive(href) {
    if (href === `/${user.role}-dashboard`) {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="min-h-screen bg-[#faf8f6] md:flex">

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-gray-100 bg-white md:sticky md:top-0 md:flex md:h-screen md:flex-col">
        <SidebarContent user={user} links={links} isActive={isActive} />
      </aside>

      {/* Mobile Drawer Overlay */}
      <div
        className={`fixed inset-0 z-100 bg-gray-950/40 backdrop-blur-[2px] transition-opacity duration-300 md:hidden ${
          isOpen
            ? "visible opacity-100"
            : "invisible opacity-0"
        }`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* Mobile Drawer */}
      <aside
        id="mobile-dashboard-drawer"
        aria-label="Dashboard navigation"
        aria-hidden={!isOpen}
        className={`fixed inset-y-0 left-0 z-110 flex w-71.25 max-w-[85vw] flex-col shadow-2xl transition-transform duration-300 ease-out md:hidden ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent
          user={user}
          links={links}
          isActive={isActive}
          onClose={() => setIsOpen(false)}
          mobile
        />
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">

        {/* Mobile Dashboard Header */}
        <header className="sticky top-0 z-40 flex h-17 items-center justify-between border-b border-gray-100 bg-white/95 px-5 backdrop-blur-xl md:hidden">

          <Link
            href="/"
            className="text-xl font-extrabold tracking-tight text-gray-900"
          >
            U <span className="text-rose-500">Mingle</span>
          </Link>

          <button
            onClick={() => setIsOpen(true)}
            aria-label="Open dashboard navigation"
            aria-expanded={isOpen}
            aria-controls="mobile-dashboard-drawer"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-gray-100 bg-white text-gray-800 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-95"
          >
            <Menu size={24} />
          </button>
        </header>

        {/* Page Content */}
        <div className="p-5 sm:p-8 lg:p-10">

          <div className="mb-8">
            <p className="mb-2 text-sm font-medium text-rose-500">
              U Mingle / Dashboard
            </p>

            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
              {title}
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {description}
            </p>
          </div>

          {children}

        </div>
      </main>
    </div>
  );
}
