"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import {
  FaEnvelope,
  FaLock,
  FaGoogle,
  FaGithub,
  FaSpinner,
} from "react-icons/fa";
import Link from "next/link";
import { getAuthAlternateLink } from "@/lib/authNav";
import { BookOpen } from "lucide-react";

const LoginForm = () => {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const justVerified = searchParams.get("verified") === "1";
  const alternateAuthLink = getAuthAlternateLink("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const result = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });

    if (result?.error) {
      setError(result.error);
      setIsLoading(false);
    } else {
      window.location.href = callbackUrl;
    }
  };

  const handleOAuthLogin = async (provider: "google" | "github") => {
    setIsLoading(true);
    await signIn(provider, { callbackUrl });
  };

  return (
    <div className="flex min-h-full items-center justify-center overflow-y-auto bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-lg sm:p-8">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <BookOpen className="size-5" />
          </div>
          <p className="text-sm font-semibold text-primary">SkillRoute</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">Welcome back</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Pick up where you left off and keep moving forward.
          </p>
        </div>

        {justVerified && !error && (
          <p role="status" className="mb-4 rounded-xl border border-primary/30 bg-primary/10 p-3 text-center text-sm">
            Email verified. Sign in with the password you chose.
          </p>
        )}

        {error && (
          <p role="alert" className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-center text-sm text-destructive">
            {error}
          </p>
        )}

        {/* OAuth Buttons */}
        <div className="flex flex-col space-y-3">
          <button
            onClick={() => handleOAuthLogin("google")}
            className="flex items-center justify-center rounded-xl border border-border bg-card py-3 font-medium transition hover:bg-muted"
            aria-label="Login with Google"
          >
            <FaGoogle className="mr-2" /> Login with Google
          </button>
          <button
            onClick={() => handleOAuthLogin("github")}
            className="flex items-center justify-center rounded-xl border border-border bg-slate-950 py-3 font-medium text-white transition hover:bg-slate-800"
            aria-label="Login with GitHub"
          >
            <FaGithub className="mr-2" /> Login with GitHub
          </button>
        </div>

        <div className="flex items-center my-4">
          <hr className="flex-grow border-border" />
          <span className="px-2 text-muted-foreground">OR</span>
          <hr className="flex-grow border-border" />
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="flex flex-col space-y-4">
          {/* Email Input */}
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

          {/* Password Input */}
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

          {/* Forgot Password Link */}
          <div className="text-right">
            <Link
              href="/forgot-password"
              className="text-sm text-primary hover:underline"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="flex items-center justify-center rounded-xl bg-primary py-3 font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isLoading}
            aria-label="Login"
          >
            {isLoading ? <FaSpinner className="animate-spin" /> : "Login"}
          </button>
        </form>

        {/* Bottom Text */}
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

const Login = () => (
  <Suspense fallback={null}>
    <LoginForm />
  </Suspense>
);

export default Login;
