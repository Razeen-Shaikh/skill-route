"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { changePassword, fetchPasswordStatus } from "@/lib/api";

export default function Settings() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const { data: passwordStatus } = useQuery({
    queryKey: ["password-status"],
    queryFn: fetchPasswordStatus,
  });
  const hasPassword = passwordStatus?.hasPassword ?? true;

  const { mutate, isPending } = useMutation({
    mutationFn: () => changePassword(currentPassword, newPassword),
    onSuccess: (result) => {
      setError("");
      setMessage(result.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    },
    onError: (mutationError: Error) => {
      setMessage("");
      setError(mutationError.message);
    },
  });

  const handleSave = () => {
    setMessage("");
    setError("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (hasPassword && !currentPassword) {
      setError("Enter your current password.");
      return;
    }

    mutate();
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-10">
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        ← Back to Profile
      </button>

      <div className="mb-6">
        <p className="text-sm font-semibold text-primary">Account</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-2 text-muted-foreground">
          {hasPassword
            ? "Change the password you use to sign in."
            : "Add a password so you can also sign in with email."}
        </p>
      </div>

      <form
        className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          handleSave();
        }}
      >
        {hasPassword && (
          <label className="block">
            <span className="text-sm font-medium">Current password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="mt-2 block w-full rounded-xl border border-input bg-background px-3 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
        )}

        <label className="block">
          <span className="text-sm font-medium">New password</span>
          <input
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="mt-2 block w-full rounded-xl border border-input bg-background px-3 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">Confirm new password</span>
          <input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="mt-2 block w-full rounded-xl border border-input bg-background px-3 py-2.5 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </label>

        {error && <p className="text-sm text-destructive">{error}</p>}
        {message && <p className="text-sm text-primary">{message}</p>}

        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          {isPending ? "Saving..." : hasPassword ? "Update password" : "Set password"}
        </button>
      </form>
    </div>
  );
}
