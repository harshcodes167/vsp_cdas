"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { authApi } from "@/lib/api";

const DEMO_ACCOUNTS = ["1001", "1002", "1003", "9999"];

export default function ChangePasswordPage() {
  const { user, logout, refreshUser } = useAuth();
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!user) {
    return (
      <div className="paper-bg min-h-[70vh] px-4 py-16 text-center">
        <h1 className="font-doodle text-4xl text-steel-900">Authentication Required</h1>
        <p className="mt-3 text-steel-500">Please login to change your password.</p>
      </div>
    );
  }

  // Demo accounts cannot change their password
  if (DEMO_ACCOUNTS.includes(user.empNo)) {
    return (
      <div className="paper-bg min-h-screen px-4 py-12 md:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border-2 border-dashed border-steel-200 bg-white p-8 shadow-sm">
          <div className="mb-8 text-center">
            <h1 className="font-doodle text-4xl text-steel-900">Demo Account</h1>
            <p className="mt-2 text-steel-500">Demo accounts cannot change their password.</p>
          </div>

          <div className="rounded-xl bg-blue-50 px-6 py-4 text-center">
            <p className="text-sm text-blue-700">
              Your demo account uses the default password <strong>vsp123</strong> and is meant for testing purposes.
            </p>
          </div>

          <button
            onClick={() => router.push("/maintenance")}
            className="mt-6 inline-flex items-center justify-center rounded-full bg-orange-500 px-6 py-3 text-lg font-doodle text-white hover:bg-orange-600"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password must match.");
      setLoading(false);
      return;
    }

    try {
      await authApi.changePassword({ currentPassword, newPassword, confirmPassword });
      setMessage("Password changed successfully. Redirecting...");
      await refreshUser();
      setTimeout(() => router.push("/maintenance"), 800);
    } catch (err: any) {
      setError(err.response?.data?.error || "Unable to change password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="paper-bg min-h-screen px-4 py-12 md:px-8">
      <div className="mx-auto max-w-xl rounded-3xl border-2 border-dashed border-steel-200 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="font-doodle text-4xl text-steel-900">Change Password</h1>
          <p className="mt-2 text-steel-500">Set a new password before accessing the dashboard.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm text-steel-600">Current Password</span>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm text-steel-600">New Password</span>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
              required
              minLength={6}
            />
          </label>

          <label className="block">
            <span className="text-sm text-steel-600">Confirm Password</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
              required
              minLength={6}
            />
          </label>

          {message && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-full bg-orange-500 px-6 py-3 text-lg font-doodle text-white hover:bg-orange-600 disabled:opacity-50"
          >
            {loading ? "Updating password..." : "Change Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
