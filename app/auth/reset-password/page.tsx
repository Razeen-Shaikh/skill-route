"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const handleReset = async () => {
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    const data = await res.json();
    setMessage(data.message);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background text-foreground">
      <div className="bg-card text-card-foreground p-8 rounded-lg shadow-md w-96 text-center border border-border">
        <h2 className="text-2xl font-bold text-foreground">Reset Password</h2>
        <input
          type="password"
          placeholder="New Password"
          className="border border-input bg-background p-2 w-full rounded mt-4 text-foreground placeholder:text-muted-foreground"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          onClick={handleReset}
          className="bg-primary text-primary-foreground py-2 px-4 rounded mt-4"
        >
          Reset Password
        </button>
        {message && <p className="mt-4 text-emerald-800 dark:text-emerald-300">{message}</p>}
      </div>
    </div>
  );
}
