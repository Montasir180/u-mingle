"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, LockOpen, Loader2 } from "lucide-react";

export default function BlockUserButton({ userId, isBlocked }) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function toggleBlock() {
    const action = isBlocked ? "unblock" : "block";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this user?`
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isBlocked: !isBlocked }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      router.refresh();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={toggleBlock}
        disabled={loading}
        className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-60 ${
          isBlocked
            ? "bg-green-50 text-green-600 hover:bg-green-100"
            : "bg-red-50 text-red-500 hover:bg-red-100"
        }`}
      >
        {loading ? (
          <Loader2 size={14} className="animate-spin" />
        ) : isBlocked ? (
          <LockOpen size={14} />
        ) : (
          <Ban size={14} />
        )}
        {isBlocked ? "Unblock" : "Block"}
      </button>

      {error && <span className="text-[11px] text-red-500">{error}</span>}
    </div>
  );
}
