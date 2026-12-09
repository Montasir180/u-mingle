"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Phone,
  Image as ImageIcon,
  Lock,
  Save,
  KeyRound,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { isValidPhone } from "@/lib/phone";

export default function ProfileForm({ user }) {
  const router = useRouter();

  const [profile, setProfile] = useState({
    name: user.name || "",
    phone: user.phone || "",
    image: user.image || "",
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState(null);

  // Handle profile input changes
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (profileMsg) setProfileMsg(null);
  };

  // Handle password input changes
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswords((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (passwordMsg) setPasswordMsg(null);
  };

  // Update profile
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg(null);

    if (profile.name.trim().length < 2) {
      setProfileMsg({
        type: "error",
        text: "Please enter your full name.",
      });
      return;
    }

    const phone = profile.phone.trim();

    // Phone is optional, but when provided it must be valid.
    if (phone && !isValidPhone(phone)) {
      setProfileMsg({
        type: "error",
        text: "Please enter a valid phone number.",
      });
      return;
    }

    try {
      setSavingProfile(true);

      const { error } = await authClient.updateUser({
        name: profile.name.trim(),
        phone: profile.phone.trim(),
        image: profile.image.trim() || null,
      });

      if (error) {
        throw new Error(error.message);
      }

      setProfileMsg({
        type: "success",
        text: "Profile updated successfully.",
      });

      router.refresh();
    } catch (err) {
      setProfileMsg({
        type: "error",
        text: err.message || "Failed to update profile.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  // Change password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (!passwords.current || !passwords.next || !passwords.confirm) {
      setPasswordMsg({
        type: "error",
        text: "Please fill in all password fields.",
      });
      return;
    }

    if (!/[A-Z]/.test(passwords.next)) {
      setPasswordMsg({
        type: "error",
        text: "New password must contain at least one uppercase letter.",
      });
      return;
    }

    if (!/[a-z]/.test(passwords.next)) {
      setPasswordMsg({
        type: "error",
        text: "New password must contain at least one lowercase letter.",
      });
      return;
    }

    if (passwords.next.length < 6) {
      setPasswordMsg({
        type: "error",
        text: "New password must be at least 6 characters.",
      });
      return;
    }

    if (passwords.next !== passwords.confirm) {
      setPasswordMsg({
        type: "error",
        text: "New passwords do not match.",
      });
      return;
    }

    try {
      setSavingPassword(true);

      const { error } = await authClient.changePassword({
        currentPassword: passwords.current,
        newPassword: passwords.next,
      });

      if (error) {
        throw new Error(error.message);
      }

      setPasswordMsg({
        type: "success",
        text: "Password changed successfully.",
      });

      setPasswords({
        current: "",
        next: "",
        confirm: "",
      });
    } catch (err) {
      setPasswordMsg({
        type: "error",
        text: err.message || "Failed to change password.",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mt-8 border-t border-gray-100 pt-8">

      {/* Edit Profile */}
      <h2 className="mb-6 text-lg font-bold text-gray-900">
        Edit Profile
      </h2>

      <form onSubmit={handleProfileSubmit} className="space-y-5">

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
              value={profile.name}
              onChange={handleProfileChange}
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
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
              autoComplete="tel"
              value={profile.phone}
              onChange={handleProfileChange}
              placeholder="+8801XXXXXXXXX"
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
            />
          </div>

          <p className="mt-2 text-xs text-gray-400">
            Optional. Keep your phone number updated so customers and vendors can contact you about bookings.
          </p>
        </div>

        {/* Profile Image */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Profile Image URL
          </label>

          <div className="flex items-start gap-4">

            <div className="relative flex-1">
              <ImageIcon
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="url"
                name="image"
                value={profile.image}
                onChange={handleProfileChange}
                placeholder="https://example.com/photo.jpg"
                className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
              />
            </div>

            {profile.image.trim() ? (
              <img
                src={profile.image.trim()}
                alt="Profile preview"
                className="h-12 w-12 shrink-0 rounded-full border-2 border-white object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-100 font-bold text-rose-600">
                {profile.name.trim().charAt(0)?.toUpperCase() || "?"}
              </div>
            )}

          </div>
        </div>

        {/* Profile Messages */}
        {profileMsg && (
          <p
            role="alert"
            className={`rounded-xl p-3 text-sm ${
              profileMsg.type === "success"
                ? "bg-green-50 text-green-600"
                : "bg-red-50 text-red-600"
            }`}
          >
            {profileMsg.text}
          </p>
        )}

        {/* Save Profile */}
        <button
          type="submit"
          disabled={savingProfile}
          className="flex items-center gap-2 rounded-xl bg-rose-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={16} />
          {savingProfile ? "Saving..." : "Save Changes"}
        </button>

      </form>

      {/* Change Password */}
      <h2 className="mb-6 mt-10 border-t border-gray-100 pt-8 text-lg font-bold text-gray-900">
        Change Password
      </h2>

      <form onSubmit={handlePasswordSubmit} className="space-y-5">

        {/* Current Password */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Current Password
          </label>

          <div className="relative">
            <Lock
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="password"
              name="current"
              required
              autoComplete="current-password"
              value={passwords.current}
              onChange={handlePasswordChange}
              placeholder="Enter your current password"
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
            />
          </div>
        </div>

        {/* New Password */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            New Password
          </label>

          <div className="relative">
            <KeyRound
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="password"
              name="next"
              required
              autoComplete="new-password"
              value={passwords.next}
              onChange={handlePasswordChange}
              placeholder="Enter a new password"
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
            />
          </div>

          <p className="mt-2 text-xs text-gray-400">
            Minimum 6 characters, including uppercase and lowercase letters.
          </p>
        </div>

        {/* Confirm Password */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Confirm New Password
          </label>

          <div className="relative">
            <Lock
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="password"
              name="confirm"
              required
              autoComplete="new-password"
              value={passwords.confirm}
              onChange={handlePasswordChange}
              placeholder="Re-enter the new password"
              className="w-full rounded-xl border border-gray-200 py-3 pl-11 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
            />
          </div>
        </div>

        {/* Password Messages */}
        {passwordMsg && (
          <p
            role="alert"
            className={`rounded-xl p-3 text-sm ${
              passwordMsg.type === "success"
                ? "bg-green-50 text-green-600"
                : "bg-red-50 text-red-600"
            }`}
          >
            {passwordMsg.text}
          </p>
        )}

        {/* Update Password */}
        <button
          type="submit"
          disabled={savingPassword}
          className="flex items-center gap-2 rounded-xl bg-rose-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <KeyRound size={16} />
          {savingPassword ? "Updating..." : "Update Password"}
        </button>

      </form>

    </div>
  );
}