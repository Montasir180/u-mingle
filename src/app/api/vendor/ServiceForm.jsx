
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Upload,
  ImagePlus,
  Loader2,
  CheckCircle2,
  X,
  Crown,
} from "lucide-react";

import { SERVICE_CATEGORIES } from "@/lib/categories";
import {
  SERVICE_LIMIT_MESSAGE,
  SERVICE_LIMIT_CODE,
  PREMIUM_SUBSCRIPTION_URL,
} from "@/lib/service-limit";

const categories = SERVICE_CATEGORIES;

export default function ServiceForm() {
  const router = useRouter();

  const [form, setForm] = useState({
    serviceName: "",
    category: "",
    description: "",
    price: "",
    location: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [limitReached, setLimitReached] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Price validation
  function handlePriceChange(e) {
    const value = e.target.value;

    if (/^\d*$/.test(value)) {
      setForm((prev) => ({
        ...prev,
        price: value,
      }));
    }
  }

  // Image selection
  function handleImage(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");
    setMessage("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  }

  // Remove image
  function removeImage() {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(null);
    setPreview("");

    const fileInput = document.getElementById("service-image");

    if (fileInput) {
      fileInput.value = "";
    }
  }

  // Submit service
  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");
    setLimitReached(false);

    try {
      const price = Number(form.price);

      // Validate fields
      if (
        !form.serviceName.trim() ||
        !form.category ||
        !form.description.trim() ||
        !form.location.trim()
      ) {
        throw new Error("Please fill in all required fields.");
      }

      if (
        !form.price.trim() ||
        !Number.isSafeInteger(price) ||
        price <= 0
      ) {
        throw new Error("Please enter a valid service price.");
      }

      if (!image) {
        throw new Error("Please upload a service image.");
      }

      // STEP 1: Upload image to ImgBB
      const uploadData = new FormData();

      uploadData.append("image", image);

      const uploadResponse = await fetch(
        "/api/vendor/services/upload",
        {
          method: "POST",
          body: uploadData,
        }
      );

      const uploadResult = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(
          uploadResult.message || "Image upload failed."
        );
      }

      if (!uploadResult.url) {
        throw new Error("Image URL was not returned.");
      }

      // STEP 2: Save service in MongoDB
      const response = await fetch("/api/vendor/services", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          serviceName: form.serviceName.trim(),
          category: form.category,
          description: form.description.trim(),
          price,
          location: form.location.trim(),
          image: uploadResult.url,
        }),
      });

      const data = await response.json();

      // The add-service page hides this form at the limit, but the count
      // can change between page load and submit — the API is authoritative.
      if (response.status === 403 && data.code === SERVICE_LIMIT_CODE) {
        setLimitReached(true);
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to submit service."
        );
      }

      setMessage(
        data.message || "Service submitted successfully!"
      );

      // Reset form
      setForm({
        serviceName: "",
        category: "",
        description: "",
        price: "",
        location: "",
      });

      removeImage();

      // Redirect after success
      setTimeout(() => {
        router.push("/vendor-dashboard/services");
        router.refresh();
      }, 1200);

    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8"
    >
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-xl font-bold text-gray-900">
          Service Information
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Provide details about your wedding service.
        </p>
      </div>

      {/* Basic Information */}
      <div className="grid gap-6 md:grid-cols-2">

        {/* Service Name */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Service Name
          </label>

          <input
            type="text"
            name="serviceName"
            value={form.serviceName}
            onChange={handleChange}
            placeholder="Wedding Photography"
            required
            maxLength={100}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-rose-400"
          />
        </div>

        {/* Category */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Category
          </label>

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            required
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-rose-400"
          >
            <option value="">Select Category</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Price */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Price (BDT)
          </label>

          <input
            type="text"
            inputMode="numeric"
            name="price"
            value={form.price}
            onChange={handlePriceChange}
            placeholder="25000"
            required
            autoComplete="off"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-rose-400"
          />

          <p className="mt-2 text-xs text-gray-400">
            Enter your service price in Bangladeshi Taka.
          </p>
        </div>

        {/* Location */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Location
          </label>

          <input
            type="text"
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="Dhaka, Bangladesh"
            required
            maxLength={150}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-rose-400"
          />
        </div>
      </div>

      {/* Description */}
      <div className="mt-6">
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Description
        </label>

        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={5}
          placeholder="Describe your wedding service..."
          required
          maxLength={2000}
          className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none transition focus:border-rose-400"
        />
      </div>

      {/* Image Upload */}
      <div className="mt-6">
        <label className="mb-3 block text-sm font-semibold text-gray-700">
          Service Image
        </label>

        <div className="rounded-2xl border-2 border-dashed border-rose-200 bg-rose-50/40 p-5">

          {preview ? (
            <div className="relative mx-auto w-full max-w-sm">

              {/* 1:1 Preview */}
              <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-white">
                <img
                  src={preview}
                  alt="Service preview"
                  className="h-full w-full object-cover"
                />
              </div>

              <button
                type="button"
                onClick={removeImage}
                className="absolute -right-3 -top-3 flex h-9 w-9 items-center justify-center rounded-full bg-red-500 text-white shadow-lg transition hover:bg-red-600"
                aria-label="Remove image"
              >
                <X size={18} />
              </button>

              <p className="mt-3 text-center text-xs font-medium text-green-600">
                Image selected successfully
              </p>
            </div>
          ) : (
            <label
              htmlFor="service-image"
              className="flex min-h-48 cursor-pointer flex-col items-center justify-center"
            >
              <ImagePlus size={40} className="text-rose-500" />

              <p className="mt-3 text-sm font-semibold text-gray-700">
                Upload Service Image
              </p>

              <p className="mt-2 text-xs text-gray-400">
                JPG, PNG or WEBP
              </p>

              <p className="mt-1 text-xs text-gray-400">
                Maximum file size: 5MB
              </p>

              <span className="mt-4 rounded-lg bg-rose-500 px-5 py-2.5 text-xs font-bold text-white">
                Choose Image
              </span>
            </label>
          )}

          <input
            id="service-image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImage}
            className="hidden"
          />
        </div>
      </div>

      {/* Service limit reached (free plan) */}
      {limitReached && (
        <div className="mt-5 rounded-2xl border border-rose-100 bg-rose-50 p-5 text-center">
          <p className="text-sm font-medium text-rose-600">
            {SERVICE_LIMIT_MESSAGE}
          </p>

          <Link
            href={PREMIUM_SUBSCRIPTION_URL}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-rose-600"
          >
            <Crown size={16} />
            Upgrade to Premium
          </Link>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Success */}
      {message && (
        <p className="mt-5 flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {message}
        </p>
      )}

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500 px-6 py-4 text-sm font-bold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin" size={18} />
            Uploading & Submitting...
          </>
        ) : (
          <>
            <Upload size={18} />
            Submit for Approval
          </>
        )}
      </button>
    </form>
  );
}
