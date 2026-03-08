"use client";

import { Suspense, useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
// import { api } from "@/lib/api"; // Custom MFA disabled

export default function VerifyOTPPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-sm text-muted">Loading...</div>
      </div>
    }>
      <VerifyOTPContent />
    </Suspense>
  );
}

function VerifyOTPContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setError("Please enter the verification code.");
      return;
    }

    if (!email) {
      setError("Email not found. Please go back and try again.");
      return;
    }

    setLoading(true);
    try {
      // Try "email" type first (login), then "signup" type (new user)
      let result = await supabase.auth.verifyOtp({
        email,
        token: trimmedCode,
        type: "email",
      });

      if (result.error) {
        result = await supabase.auth.verifyOtp({
          email,
          token: trimmedCode,
          type: "signup",
        });
      }

      const { error } = result;

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
      setLoading(false);
    }
  }

  async function handleResend() {
    if (resendCooldown > 0 || !email) return;
    setResending(true);
    setError("");
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
      });
      if (error) {
        setError(error.message);
      } else {
        setResendCooldown(60);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resend code");
    } finally {
      setResending(false);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6">
      <Link href="/" className="mb-8 flex flex-col items-center gap-3">
        <Image
          src="/images/logo.png"
          alt="OUMAA"
          width={72}
          height={72}
          className="rounded-full"
          priority
        />
        <span className="font-serif text-lg tracking-widest text-foreground/70">
          OUMAA
        </span>
      </Link>

      <div className="w-full max-w-sm space-y-6 p-8 bg-card rounded-2xl border border-border shadow-sm">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight">
            Check your email
          </h1>
          <p className="text-sm text-muted">
            We sent a verification code to{" "}
            {email ? <strong>{email}</strong> : "your email"}.
            <br />
            <span className="text-xs text-muted/70">
              Don&apos;t see it? Check your spam or junk folder.
            </span>
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-5">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl border border-red-200">
              {error}
            </div>
          )}

          <div className="flex justify-center">
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              autoComplete="one-time-code"
              placeholder="Enter code"
              className="w-full text-center text-2xl font-bold tracking-[0.5em] bg-background border border-border rounded-xl text-foreground
                         px-4 py-3 focus:outline-none focus:ring-2 focus:ring-foreground/20 focus:border-foreground/30 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="w-full py-2.5 bg-foreground text-primary-foreground rounded-full text-sm font-medium tracking-wide
                       hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed
                       transition-all duration-300 hover:shadow-[0_0_20px_rgba(212,168,67,0.15)]"
          >
            {loading ? "Verifying..." : "Verify"}
          </button>
        </form>

        <div className="text-center space-y-2">
          <button
            onClick={handleResend}
            disabled={resending || resendCooldown > 0}
            className="text-sm text-muted hover:text-foreground disabled:opacity-50 transition-colors"
          >
            {resending
              ? "Sending..."
              : resendCooldown > 0
                ? `Resend code in ${resendCooldown}s`
                : "Resend code"}
          </button>
          <div>
            <button
              onClick={handleSignOut}
              className="text-xs text-muted hover:text-foreground transition-colors"
            >
              Sign in with a different account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
