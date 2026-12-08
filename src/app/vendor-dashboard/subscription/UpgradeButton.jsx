"use client";

import { useState } from "react";
import { Crown, Loader2, ArrowRight } from "lucide-react";

export default function UpgradeButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUpgrade = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/vendor/subscription/checkout", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to start checkout.");
      }

      if (!data.checkoutUrl) {
        throw new Error("Stripe checkout URL was not returned.");
      }

      window.location.assign(data.checkoutUrl);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleUpgrade}
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-6 py-4 font-semibold text-white shadow-lg shadow-rose-200 transition-all duration-300 hover:-translate-y-1 hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 size={19} className="animate-spin" />
            Redirecting to Stripe...
          </>
        ) : (
          <>
            <Crown size={19} />
            Upgrade to Premium
            <ArrowRight size={18} />
          </>
        )}
      </button>

      {error && (
        <p className="mt-3 text-center text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}