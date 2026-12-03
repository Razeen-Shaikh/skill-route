"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { BookOpen } from "lucide-react";

type Status = "loading" | "success" | "error" | "missing";

function VerifyEmailContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token")?.trim() ?? "";
    const [status, setStatus] = useState<Status>(token ? "loading" : "missing");
    const [message, setMessage] = useState(
        token ? "Checking your verification link." : "This page needs the link from your email."
    );
    const [email, setEmail] = useState("");
    const [resendMessage, setResendMessage] = useState("");
    const [resending, setResending] = useState(false);

    useEffect(() => {
        if (!token) return;

        let cancelled = false;

        async function verify() {
            try {
                const response = await fetch(`/api/auth/verify-email?token=${encodeURIComponent(token)}`);
                const data = await response.json();
                if (cancelled) return;

                if (!response.ok) {
                    setStatus("error");
                    setMessage(data.error || "This verification link could not be used.");
                    return;
                }

                setStatus("success");
                setMessage(data.message || "Email verified. You can sign in.");
            } catch {
                if (!cancelled) {
                    setStatus("error");
                    setMessage("Could not reach the server. Try the link again.");
                }
            }
        }

        verify();
        return () => {
            cancelled = true;
        };
    }, [token]);

    const resend = async (event: FormEvent) => {
        event.preventDefault();
        setResending(true);
        setResendMessage("");

        try {
            const response = await fetch("/api/auth/verify-email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });
            const data = await response.json();
            setResendMessage(data.error || data.message || "Request finished.");
        } catch {
            setResendMessage("Could not reach the server.");
        } finally {
            setResending(false);
        }
    };

    return (
        <div className="flex min-h-full items-center justify-center overflow-y-auto bg-background px-4 py-10 text-foreground">
            <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-lg sm:p-8">
                <div className="mb-6 text-center">
                    <div className="mx-auto mb-4 flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                        <BookOpen className="size-5" />
                    </div>
                    <p className="text-sm font-semibold text-primary">SkillRoute</p>
                    <h1 className="mt-2 text-2xl font-semibold tracking-tight">Verify your email</h1>
                </div>

                <p
                    role="status"
                    className={`rounded-xl border p-3 text-center text-sm ${
                        status === "success"
                            ? "border-primary/30 bg-primary/10 text-foreground"
                            : status === "error" || status === "missing"
                              ? "border-destructive/30 bg-destructive/10 text-destructive"
                              : "border-border bg-muted text-muted-foreground"
                    }`}
                >
                    {status === "loading" ? "Checking your verification link." : message}
                </p>

                {status === "success" ? (
                    <Link
                        href="/auth/login?verified=1"
                        className="mt-6 flex items-center justify-center rounded-xl bg-primary py-3 font-semibold text-primary-foreground transition hover:opacity-90"
                    >
                        Continue to sign in
                    </Link>
                ) : status !== "loading" ? (
                    <form onSubmit={resend} className="mt-6 space-y-3">
                        <p className="text-sm text-muted-foreground">
                            Enter the email you registered with and we will send a new link.
                        </p>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="Email"
                            autoComplete="email"
                            className="w-full rounded-xl border border-input bg-background px-3 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        <button
                            type="submit"
                            disabled={resending}
                            className="flex w-full items-center justify-center rounded-xl bg-primary py-3 font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
                        >
                            {resending ? "Sending…" : "Resend verification email"}
                        </button>
                        {resendMessage ? (
                            <p role="status" className="text-center text-sm text-muted-foreground">
                                {resendMessage}
                            </p>
                        ) : null}
                    </form>
                ) : null}
            </div>
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-full items-center justify-center bg-background p-6 text-muted-foreground">
                    Checking your verification link.
                </div>
            }
        >
            <VerifyEmailContent />
        </Suspense>
    );
}
