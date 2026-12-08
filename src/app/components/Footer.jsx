import Link from "next/link";
import { cacheLife } from "next/cache";
import {
  Heart,
  ArrowRight,
  Camera,
  Globe,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

const footerLinks = {
  Explore: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Contact", href: "/contact" },
  ],

  Account: [
    { label: "Sign In", href: "/login" },
    { label: "Create Account", href: "/register" },
    { label: "My Dashboard", href: "/dashboard" },
  ],

  Services: [
    { label: "Wedding Photography", href: "/services" },
    { label: "Wedding Venues", href: "/services" },
    { label: "Catering Services", href: "/services" },
    { label: "Decoration", href: "/services" },
  ],
};

// The copyright year is a stable value, so it is cached instead of being
// read with `new Date()` on every render (which breaks prerendering).
async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export default async function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#211b20] text-white">
      {/* Background Effects */}
      <div className="pointer-events-none absolute -left-40 top-0 h-80 w-80 rounded-full bg-rose-500/10 blur-[100px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-80 w-80 rounded-full bg-pink-500/10 blur-[100px]" />

      <div className="relative mx-auto max-w-7xl px-5">

        {/* Top CTA */}
        <div className="border-b border-white/10 py-14 md:py-16">
          <div className="flex flex-col items-center justify-between gap-8 rounded-3xl border border-white/10 bg-white/[0.04] p-7 text-center backdrop-blur-xl md:flex-row md:p-10 md:text-left">
            <div>
              <div className="mb-3 flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-[3px] text-rose-300 md:justify-start">
                <Sparkles size={16} />
                Your Special Journey
              </div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                Ready to Plan Your Dream Wedding?
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-gray-400">
                Discover trusted wedding professionals and bring your dream
                celebration to life with U Mingle.
              </p>
            </div>

            <Link
              href="/services"
              className="group inline-flex shrink-0 items-center gap-3 rounded-full bg-rose-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-rose-500/20 transition-all duration-300 hover:-translate-y-1 hover:bg-rose-600"
            >
              Explore Services
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        {/* Main Footer */}
        <div className="grid grid-cols-1 gap-12 py-16 sm:grid-cols-2 lg:grid-cols-5">

          {/* Brand */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500 shadow-lg shadow-rose-500/20">
                <Heart size={25} fill="white" />
              </div>

              <div>
                <h2 className="text-2xl font-extrabold tracking-tight">
                  U <span className="text-rose-400">Mingle</span>
                </h2>
                <p className="text-[10px] font-medium uppercase tracking-[3px] text-gray-400">
                  Celebrate Your Love
                </p>
              </div>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-8 text-gray-400">
              Every love story deserves a beautiful beginning. U Mingle
              connects couples with trusted wedding professionals to make
              wedding planning easier, happier, and more memorable.
            </p>

            {/* Social Links */}
            <div className="mt-7 flex items-center gap-3">
              <a
                href="#"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-300 transition hover:border-rose-500 hover:bg-rose-500 hover:text-white"
              >
                <Camera size={18} />
              </a>

              <a
                href="#"
                aria-label="Website"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-300 transition hover:border-rose-500 hover:bg-rose-500 hover:text-white"
              >
                <Globe size={18} />
              </a>

              <a
                href="mailto:hello@umingle.com"
                aria-label="Email"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-300 transition hover:border-rose-500 hover:bg-rose-500 hover:text-white"
              >
                <Mail size={18} />
              </a>
            </div>
          </div>

          {/* Navigation Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="mb-6 text-base font-bold">
                {title}
                <span className="ml-2 text-rose-400">.</span>
              </h3>

              <ul className="space-y-4">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-rose-300"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight
                        size={13}
                        className="opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact Information */}
        <div className="grid gap-5 border-t border-white/10 py-8 sm:grid-cols-2 lg:grid-cols-3">

          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
              <Mail size={19} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Email Us</p>
              <p className="text-sm font-medium text-gray-200">
                hello@umingle.com
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
              <MapPin size={19} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Our Location</p>
              <p className="text-sm font-medium text-gray-200">
                Bangladesh
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
              <Phone size={19} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Customer Support</p>
              <Link
                href="/contact"
                className="text-sm font-medium text-gray-200 transition hover:text-rose-300"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col items-center justify-between gap-5 border-t border-white/10 py-7 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-gray-500">
            © {await getCurrentYear()} U Mingle. All rights reserved.
          </p>

          <div className="flex flex-wrap justify-center gap-6 text-xs text-gray-500">
            <Link
              href="/privacy-policy"
              className="transition hover:text-rose-300"
            >
              Privacy Policy
            </Link>

            <Link
              href="/terms"
              className="transition hover:text-rose-300"
            >
              Terms & Conditions
            </Link>
          </div>

          <p className="flex items-center gap-1.5 text-xs text-gray-500">
            Made with
            <Heart size={13} className="fill-rose-500 text-rose-500" />
            for every love story.
          </p>
        </div>
      </div>
    </footer>
  );
}