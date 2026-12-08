"use client";

import Link from "next/link";
import {
  Heart,
  Users,
  Sparkles,
  ShieldCheck,
  CalendarDays,
  ArrowRight,
  CheckCircle2,
  Star,
  Handshake,
  Target,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const features = [
  {
    icon: Users,
    title: "Trusted Vendors",
    description:
      "Discover reliable wedding professionals who are ready to make your special day unforgettable.",
  },
  {
    icon: CalendarDays,
    title: "Easy Planning",
    description:
      "Find and organize your wedding services in one convenient place without unnecessary stress.",
  },
  {
    icon: ShieldCheck,
    title: "Reliable Experience",
    description:
      "We aim to make finding and connecting with wedding service providers simple and comfortable.",
  },
  {
    icon: Heart,
    title: "Made With Love",
    description:
      "Every wedding is unique. We help you find the services that match your vision and style.",
  },
];

const stats = [
  { number: "Easy", label: "Wedding Planning" },
  { number: "Trusted", label: "Service Providers" },
  { number: "One", label: "Convenient Platform" },
  { number: "Endless", label: "Possibilities" },
];

export default function About() {
  // Get authentication session
  const { data: session, isPending } = authClient.useSession();

  const isLoggedIn = !!session?.user;

  return (
    <main className="min-h-screen bg-[#fffaf8] text-gray-800">

      {/* ================= HERO SECTION ================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-white to-pink-50 px-5 py-20 sm:py-28">
        <div className="absolute -left-20 top-10 h-64 w-64 rounded-full bg-rose-200/30 blur-3xl" />
        <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-pink-200/30 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/70 px-5 py-2 text-sm font-semibold text-rose-500 shadow-sm backdrop-blur">
            <Sparkles size={16} />
            ABOUT U MINGLE
          </span>

          <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-7xl">
            Every Love Story
            <span className="block text-rose-500">
              Deserves a Perfect Beginning.
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-gray-600 sm:text-lg">
            U Mingle is your wedding planning companion. We connect couples
            with trusted wedding service providers and help turn their dream
            celebrations into beautiful memories.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
            {/* Everyone can explore services */}
            <Link
              href="/services"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-500 px-8 py-3.5 font-semibold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-1 hover:bg-rose-600"
            >
              Explore Services
              <ArrowRight size={18} />
            </Link>

            {/* Show Join U Mingle only to logged-out users */}
            {!isPending && !isLoggedIn && (
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-full border border-rose-200 bg-white px-8 py-3.5 font-semibold text-rose-500 transition hover:bg-rose-50"
              >
                Join U Mingle
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ================= OUR STORY ================= */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:px-8">
        <div className="relative">
          <div className="overflow-hidden rounded-3xl shadow-xl shadow-rose-100">
            <img
              src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=85"
              alt="Beautiful wedding celebration"
              className="h-[350px] w-full object-cover sm:h-[450px]"
            />
          </div>

          <div className="absolute -bottom-6 -right-3 rounded-2xl bg-white p-5 shadow-xl sm:-right-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-rose-100 p-3 text-rose-500">
                <Heart size={25} />
              </div>

              <div>
                <p className="font-bold text-gray-800">Made for Love</p>
                <p className="text-sm text-gray-500">
                  Designed for your big day
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-5 md:pt-0">
          <span className="text-sm font-bold uppercase tracking-[3px] text-rose-500">
            Our Story
          </span>

          <h2 className="mt-4 text-3xl font-bold leading-tight sm:text-4xl">
            Making Wedding Planning
            <span className="text-rose-500"> Simple & Beautiful.</span>
          </h2>

          <p className="mt-6 leading-8 text-gray-600">
            Planning a wedding is one of life&apos;s most exciting experiences,
            but finding the right services can sometimes feel overwhelming.
            That&apos;s where U Mingle comes in.
          </p>

          <p className="mt-4 leading-8 text-gray-600">
            We created a platform where couples can explore wedding services,
            discover talented vendors, and connect with professionals who
            understand their vision.
          </p>

          <p className="mt-4 leading-8 text-gray-600">
            From the first idea to the final celebration, our goal is to make
            your wedding planning journey more organized, convenient, and
            enjoyable.
          </p>

          <div className="mt-7 space-y-3">
            {[
              "Discover wedding services easily",
              "Connect with service providers",
              "Explore options for your celebration",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2
                  className="shrink-0 text-rose-500"
                  size={20}
                />
                <span className="text-sm font-medium text-gray-700">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="bg-rose-500 px-5 py-14 text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 text-center md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label}>
              <h3 className="text-3xl font-extrabold sm:text-4xl">
                {stat.number}
              </h3>

              <p className="mt-2 text-sm text-rose-100 sm:text-base">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= MISSION & VISION ================= */}
      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
        <div className="mb-12 text-center">
          <span className="text-sm font-bold uppercase tracking-[3px] text-rose-500">
            What Drives Us
          </span>

          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
            Our Mission & Vision
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-gray-500">
            Everything we do is focused on making wedding planning a better
            experience for everyone.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-2">
          {/* Mission */}
          <div className="rounded-3xl border border-rose-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className="mb-6 inline-flex rounded-2xl bg-rose-100 p-4 text-rose-500">
              <Target size={30} />
            </div>

            <h3 className="text-2xl font-bold">Our Mission</h3>

            <p className="mt-4 leading-8 text-gray-600">
              To simplify wedding planning by bringing couples and trusted
              service providers together through one convenient platform.
              We want to reduce the stress of planning and help people focus
              on celebrating their love.
            </p>
          </div>

          {/* Vision */}
          <div className="rounded-3xl border border-rose-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className="mb-6 inline-flex rounded-2xl bg-rose-100 p-4 text-rose-500">
              <Star size={30} />
            </div>

            <h3 className="text-2xl font-bold">Our Vision</h3>

            <p className="mt-4 leading-8 text-gray-600">
              To become a trusted wedding services marketplace where every
              couple can discover the right professionals, explore creative
              possibilities, and create celebrations worth remembering.
            </p>
          </div>
        </div>
      </section>

      {/* ================= WHY CHOOSE US ================= */}
      <section className="bg-white px-5 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <span className="text-sm font-bold uppercase tracking-[3px] text-rose-500">
              Why U Mingle
            </span>

            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Everything You Need in One Place
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-gray-500">
              We bring together the tools and connections that make wedding
              planning easier.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="group rounded-3xl border border-gray-100 bg-[#fffaf8] p-7 transition duration-300 hover:-translate-y-2 hover:border-rose-200 hover:shadow-xl hover:shadow-rose-100"
                >
                  <div className="mb-6 inline-flex rounded-2xl bg-rose-100 p-4 text-rose-500 transition group-hover:bg-rose-500 group-hover:text-white">
                    <Icon size={27} />
                  </div>

                  <h3 className="text-lg font-bold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="px-5 py-20">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-rose-500 to-pink-500 px-6 py-14 text-center text-white shadow-xl shadow-rose-200 sm:px-12 sm:py-20">
          <div className="mx-auto mb-6 inline-flex rounded-full bg-white/20 p-4 backdrop-blur">
            <Handshake size={35} />
          </div>

          <h2 className="text-3xl font-extrabold sm:text-5xl">
            Let&apos;s Make Your Dream Wedding Happen.
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-rose-50">
            Your perfect celebration starts with the right connections.
            Discover wedding services and start planning today.
          </p>

          <Link
            href="/services"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 font-bold text-rose-500 transition hover:-translate-y-1 hover:bg-rose-50"
          >
            Start Exploring
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}