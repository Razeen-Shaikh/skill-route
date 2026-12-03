"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaGoogle,
  FaGithub,
  FaSpinner,
} from "react-icons/fa";
import Link from "next/link";
import { getAuthAlternateLink } from "@/lib/authNav";
import { BookOpen } from "lucide-react";

const Register = () => {
  const alternateAuthLink = getAuthAlternateLink("register");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [registered, setRegistered] = useState<{ emailSent: boolean; message: string } | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.message || "Registration failed");

      setRegistered({
        emailSent: data.emailSent !== false,
        message: data.message || "Account created. Check your email before signing in.",
      });
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthRegister = async (provider: "google" | "github") => {
    setIsLoading(true);
    try {
      await signIn(provider, { callbackUrl: "/dashboard" });
    } catch {
      setError("OAuth login failed. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-full items-center justify-center overflow-y-auto bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-lg sm:p-8">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <BookOpen className="size-5" />
          </div>
          <p className="text-sm font-semibold text-primary">SkillRoute</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">Create your account</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Set a goal, find your path, and start learning today.
          </p>
        </div>

        {registered ? (
          <div className="space-y-4">
            <p
              role="status"
              className={`rounded-xl border p-3 text-center text-sm ${
                registered.emailSent
                  ? "border-primary/30 bg-primary/10"
                  : "border-destructive/30 bg-destructive/10 text-destructive"
              }`}
            >
              {registered.message}
            </p>
            <Link
              href="/auth/login"
              className="flex items-center justify-center rounded-xl bg-primary py-3 font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Go to sign in
            </Link>
            {!registered.emailSent ? (
              <Link href="/auth/verify-email" className="block text-center text-sm text-primary underline">
                Resend the verification email
              </Link>
            ) : null}
          </div>
        ) : null}

        {error && !registered && (
          <p role="alert" className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-center text-sm text-destructive">
            {error}
          </p>
        )}

        {!registered && (
          <>
        <div className="flex flex-col space-y-3">
          <button
            onClick={() => handleOAuthRegister("google")}
            className="flex items-center justify-center rounded-xl border border-border bg-card py-3 font-medium transition hover:bg-muted"
            aria-label="Register with Google"
          >
            <FaGoogle className="mr-2" /> Register with Google
          </button>
          <button
            onClick={() => handleOAuthRegister("github")}
            className="flex items-center justify-center rounded-xl border border-border bg-slate-950 py-3 font-medium text-white transition hover:bg-slate-800"
            aria-label="Register with GitHub"
          >
            <FaGithub className="mr-2" /> Register with GitHub
          </button>
        </div>

        <div className="flex items-center my-4">
          <hr className="flex-grow border-border" />
          <span className="px-2 text-muted-foreground">OR</span>
          <hr className="flex-grow border-border" />
        </div>

        <form onSubmit={handleRegister} className="flex flex-col space-y-4">
          <div className="relative">
            <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              className="w-full rounded-xl border border-input bg-background py-3 pl-10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div className="relative">
            <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-input bg-background py-3 pl-10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <div className="relative">
            <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-input bg-background py-3 pl-10 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>

          <button
            type="submit"
            className="flex items-center justify-center rounded-xl bg-primary py-3 font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isLoading}
            aria-label="Register"
          >
            {isLoading ? <FaSpinner className="animate-spin" /> : "Register"}
          </button>
        </form>
          </>
        )}

        <p className="text-center text-muted-foreground mt-4">
          {alternateAuthLink.prompt}{" "}
          <Link
            href={alternateAuthLink.href}
            className="underline text-primary hover:text-primary/80"
          >
            {alternateAuthLink.label}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
