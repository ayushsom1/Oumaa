"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import { api } from "@/lib/api";

type View = "login" | "forgot" | "update-password";

function PageShell({ children }: { children: React.ReactNode }) {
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
      {children}
      <Link
        href="/"
        className="mt-6 text-xs text-muted hover:text-foreground transition-colors tracking-wide"
      >
        &larr; Back to home
      </Link>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-sm text-muted">Loading...</div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [view, setView] = useState<View>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  // Handle ?reset=1 (middleware exchanged code) and ?error= params
  useEffect(() => {
    const isReset = searchParams.get("reset");
    const errorParam = searchParams.get("error");

    if (errorParam) {
      setError(errorParam);
      window.history.replaceState({}, "", "/login");
      return;
    }

    if (isReset === "1") {
      setView("update-password");
      window.history.replaceState({}, "", "/login");
    }
  }, [searchParams]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    // Check if user has MFA enabled
    try {
      const mfaStatus = await api.get<{ mfa_enabled: boolean; mfa_verified: boolean }>(
        "/api/v1/auth/mfa/status"
      );
      if (mfaStatus.mfa_enabled && !mfaStatus.mfa_verified) {
        // Send OTP and redirect to verify page
        await api.post("/api/v1/auth/mfa/send-otp");
        router.push("/verify-otp");
        router.refresh();
        return;
      }
    } catch {
      // If MFA check fails, proceed to dashboard
    }

    router.push("/dashboard");
    router.refresh();
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setResetLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
      redirectTo: `${window.location.origin}/login`,
    });

    if (error) {
      setError(error.message);
      setResetLoading(false);
      return;
    }

    setSuccess("Password reset link sent to your email. Please check your inbox. If you don't see it, check your spam or junk folder.");
    setResetLoading(false);
  }

  async function handleUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess("Password updated successfully! Redirecting...");
    setLoading(false);
    setTimeout(() => {
      router.push("/dashboard");
      router.refresh();
    }, 1500);
  }

  // Update password view
  if (view === "update-password") {
    return (
      <PageShell>
        <div className="w-full max-w-sm space-y-6 p-8 bg-card rounded-2xl border border-border shadow-sm">
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight">
              Set New Password
            </h1>
            <p className="text-sm text-muted">
              Choose a new password for your account
            </p>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            {/* Hidden username field for accessibility / password managers */}
            <input type="text" name="username" autoComplete="username" className="hidden" aria-hidden="true" tabIndex={-1} readOnly />

            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl border border-red-200">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-50 text-green-700 text-sm p-3 rounded-xl border border-green-200">
                {success}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="new-password" className="text-sm font-medium text-foreground/70">
                New Password
              </label>
              <input
                id="new-password"
                name="new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder-muted/50
                           focus:outline-none focus:ring-2 focus:ring-foreground/20 focus:border-foreground/30 transition-all"
                placeholder="Enter new password"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="confirm-password" className="text-sm font-medium text-foreground/70">
                Confirm Password
              </label>
              <input
                id="confirm-password"
                name="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder-muted/50
                           focus:outline-none focus:ring-2 focus:ring-foreground/20 focus:border-foreground/30 transition-all"
                placeholder="Confirm new password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-foreground text-primary-foreground rounded-full text-sm font-medium tracking-wide
                         hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed
                         transition-all duration-300 hover:shadow-[0_0_20px_rgba(212,168,67,0.15)]"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      </PageShell>
    );
  }

  // Forgot password view
  if (view === "forgot") {
    return (
      <PageShell>
        <div className="w-full max-w-sm space-y-6 p-8 bg-card rounded-2xl border border-border shadow-sm">
          <div className="text-center space-y-1.5">
            <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight">
              Reset Password
            </h1>
            <p className="text-sm text-muted">
              Enter your email and we&apos;ll send you a reset link
            </p>
          </div>

          <form onSubmit={handleForgotPassword} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl border border-red-200">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-50 text-green-700 text-sm p-3 rounded-xl border border-green-200">
                {success}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="reset-email" className="text-sm font-medium text-foreground/70">
                Email
              </label>
              <input
                id="reset-email"
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder-muted/50
                           focus:outline-none focus:ring-2 focus:ring-foreground/20 focus:border-foreground/30 transition-all"
                placeholder="you@example.com"
              />
            </div>

            <button
              type="submit"
              disabled={resetLoading}
              className="w-full py-2.5 bg-foreground text-primary-foreground rounded-full text-sm font-medium tracking-wide
                         hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed
                         transition-all duration-300 hover:shadow-[0_0_20px_rgba(212,168,67,0.15)]"
            >
              {resetLoading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <p className="text-center text-sm text-muted">
            Remember your password?{" "}
            <button
              onClick={() => {
                setView("login");
                setError("");
                setSuccess("");
              }}
              className="text-foreground font-medium hover:underline underline-offset-2"
            >
              Sign in
            </button>
          </p>
        </div>
      </PageShell>
    );
  }

  // Login view (default)
  return (
    <PageShell>
      <div className="w-full max-w-sm space-y-6 p-8 bg-card rounded-2xl border border-border shadow-sm">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight">
            Welcome back
          </h1>
          <p className="text-sm text-muted">
            Sign in to your space
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {/* Hidden username field for password managers */}
          <input type="text" name="username" autoComplete="username" defaultValue="" className="hidden" aria-hidden="true" tabIndex={-1} />

          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl border border-red-200">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-medium text-foreground/70">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder-muted/50
                         focus:outline-none focus:ring-2 focus:ring-foreground/20 focus:border-foreground/30 transition-all"
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium text-foreground/70">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setView("forgot");
                  setResetEmail(email);
                  setError("");
                }}
                className="text-xs text-muted hover:text-foreground transition-colors"
              >
                Forgot password?
              </button>
            </div>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2.5 bg-background border border-border rounded-xl text-sm text-foreground placeholder-muted/50
                         focus:outline-none focus:ring-2 focus:ring-foreground/20 focus:border-foreground/30 transition-all"
              placeholder="********"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-foreground text-primary-foreground rounded-full text-sm font-medium tracking-wide
                       hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed
                       transition-all duration-300 hover:shadow-[0_0_20px_rgba(212,168,67,0.15)]"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="text-center text-sm text-muted">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-foreground font-medium hover:underline underline-offset-2">
            Sign up
          </Link>
        </p>
      </div>
    </PageShell>
  );
}
