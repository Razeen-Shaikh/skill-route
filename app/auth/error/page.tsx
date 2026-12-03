"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

const ERROR_MESSAGES: Record<string, string> = {
  Configuration: "Auth is misconfigured. Check NEXTAUTH_SECRET and OAuth client id/secret on Vercel.",
  AccessDenied: "Sign-in was denied. The database may be unreachable, or the account could not be created.",
  Verification: "The sign-in link is no longer valid.",
  OAuthSignin: "Could not start OAuth. Check the provider client id/secret in Vercel.",
  OAuthCallback: "OAuth callback failed. Confirm the callback URL and that DATABASE_URL points at a hosted Postgres.",
  OAuthCreateAccount: "Could not create the account after OAuth.",
  Callback: "Auth callback failed.",
  OAuthAccountNotLinked: "This email is already used with a different sign-in method.",
  Default: "Something went wrong during sign-in.",
};

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error") || "Default";
  const message = ERROR_MESSAGES[error] || ERROR_MESSAGES.Default;

  return (
    <main className="flex h-full items-center justify-center p-6">
      <div className="max-w-md space-y-4 text-center">
        <h1 className="text-2xl font-semibold">Sign-in failed</h1>
        <p className="text-sm text-muted-foreground">{message}</p>
        <p className="text-xs text-muted-foreground">Error code: {error}</p>
        <Link href="/auth/login" className="inline-block underline">
          Back to login
        </Link>
      </div>
    </main>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<main className="flex h-full items-center justify-center p-6">Loading…</main>}>
      <AuthErrorContent />
    </Suspense>
  );
}
