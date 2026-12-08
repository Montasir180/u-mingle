"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const heroImages = [
  "/7c083e83e89fe05f6dacec4418405e32.jpg.jpeg",
  "/824cdb578472420375d6d6df3886bf60.jpg.jpeg",
  "/8bf241a3161744c590323f65c589f8e3.jpg.jpeg",
  "/aba297b76df0f6f3571bfa9fe3d0ced3.jpg.jpeg",
  "/e93e80e646487bcf0c1f2557b2097267.jpg.jpeg",
];

export default function Hero() {
  const [currentImage, setCurrentImage] = useState(0);

  // Get logged-in user session
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const role = user?.role?.toLowerCase();

  // Determine dashboard based on user role
  const dashboard =
    role === "admin"
      ? {
          label: "Admin Dashboard",
          href: "/admin-dashboard",
        }
      : role === "vendor"
        ? {
            label: "Vendor Dashboard",
            href: "/vendor-dashboard",
          }
        : role === "customer"
          ? {
              label: "Customer Dashboard",
              href: "/customer-dashboard",
            }
          : null;

  // Background image slider
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % heroImages.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative mx-auto mt-4 h-[480px] w-full max-w-[1400px] overflow-hidden rounded-2xl sm:h-[520px] md:mt-6 md:w-[95%]">

      {/* Background Images */}
      {heroImages.map((image, index) => (
        <div
          key={image}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            currentImage === index ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src={image}
            alt={`U Mingle Wedding Background ${index + 1}`}
            fill
            priority={index === 0}
            sizes="100vw"
            className="object-cover"
          />
        </div>
      ))}

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/45" />

      {/* Hero Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-5 text-center text-white">

        {/* Badge */}
        <div className="mb-5 flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-medium tracking-wider backdrop-blur-md sm:text-sm">
          <Sparkles size={15} className="text-rose-300" />
          YOUR DREAM WEDDING STARTS HERE
        </div>

        {/* Heading */}
        <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl">
          Make Your Special Day
          <span className="mt-2 block text-rose-300">
            Truly Unforgettable
          </span>
        </h1>

        {/* Description */}
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
          Discover the perfect wedding services, connect with trusted
          vendors, and bring your dream celebration to life with U Mingle.
        </p>

        {/* Dynamic Buttons */}
        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">

          {/* Explore Services */}
          <Link
            href="/services"
            className="group flex items-center gap-2 rounded-full bg-rose-500 px-7 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-rose-600"
          >
            Explore Services

            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>

          {/* Show button after session loads */}
          {!isPending && (
            <>
              {user ? (
                dashboard ? (
                  <Link
                    href={dashboard.href}
                    className="rounded-full border border-white/70 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-gray-900"
                  >
                    {dashboard.label}
                  </Link>
                ) : (
                  <Link
                    href="/"
                    className="rounded-full border border-white/70 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-gray-900"
                  >
                    Go to Home
                  </Link>
                )
              ) : (
                <Link
                  href="/register"
                  className="rounded-full border border-white/70 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-gray-900"
                >
                  Get Started
                </Link>
              )}
            </>
          )}
        </div>
      </div>

      {/* Slider Indicators */}
      <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {heroImages.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentImage(index)}
            aria-label={`Show slide ${index + 1}`}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              currentImage === index
                ? "w-8 bg-rose-400"
                : "w-2 bg-white/60"
            }`}
          />
        ))}
      </div>
    </section>
  );
}