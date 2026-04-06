"use client";

import { Suspense, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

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
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-sm text-muted">Loading...</div>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}

type AuthStep = "email" | "terms";

function LoginContent() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<AuthStep>("email");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Try to sign in as existing user first (shouldCreateUser: false)
    const { error: loginError } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    });

    if (loginError) {
      // If the error indicates user doesn't exist, show terms for signup
      const msg = loginError.message.toLowerCase();
      if (
        msg.includes("signups not allowed") ||
        msg.includes("user not found") ||
        msg.includes("not allowed") ||
        msg.includes("otp") ||
        msg.includes("sign up")
      ) {
        setStep("terms");
        setLoading(false);
        return;
      }
      // Some other error (rate limit, network, etc.)
      setError(loginError.message);
      setLoading(false);
      return;
    }

    // Existing user — OTP sent successfully
    router.push(`/verify-otp?email=${encodeURIComponent(email)}&type=email`);
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!acceptedTerms) {
      setError("You must accept the Terms of Use & Privacy Policy to continue.");
      return;
    }

    setLoading(true);

    const { error: signupError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        data: { accepted_terms_at: new Date().toISOString() },
      },
    });

    if (signupError) {
      setError(signupError.message);
      setLoading(false);
      return;
    }

    router.push(`/verify-otp?email=${encodeURIComponent(email)}&type=email`);
  }

  return (
    <PageShell>
      <div className="w-full max-w-sm space-y-6 p-8 bg-card rounded-2xl border border-border shadow-sm">
        <div className="text-center space-y-1.5">
          <h1 className="text-2xl font-serif font-bold text-foreground tracking-tight">
            {step === "email" ? "Welcome to OUMAA" : "Create your account"}
          </h1>
          <p className="text-sm text-muted">
            {step === "email"
              ? "Enter your email to continue"
              : "Accept the terms below to get started"}
          </p>
        </div>

        {step === "email" ? (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl border border-red-200">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="text-sm font-medium text-foreground/70"
              >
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-foreground text-primary-foreground rounded-full text-sm font-medium tracking-wide
                         hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed
                         transition-all duration-300 hover:shadow-[0_0_20px_rgba(212,168,67,0.15)]"
            >
              {loading ? "Checking..." : "Continue"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignup} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl border border-red-200">
                {error}
              </div>
            )}

            <div className="text-sm text-muted text-center py-1 px-3 bg-background rounded-xl border border-border/60">
              {email}
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-background border border-border/60">
              <input
                id="terms"
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-border text-foreground focus:ring-foreground/30 cursor-pointer accent-foreground"
              />
              <label
                htmlFor="terms"
                className="text-xs leading-relaxed text-muted cursor-pointer"
              >
                I have read and agree to the OUMAA{" "}
                <Link
                  href="/terms"
                  target="_blank"
                  onClick={(e) => e.stopPropagation()}
                  className="text-foreground font-medium underline underline-offset-2 hover:text-foreground/70"
                >
                  Terms of Use &amp; Privacy Policy
                </Link>
                ,{" "}
                <Link
                  href="/legal"
                  target="_blank"
                  onClick={(e) => e.stopPropagation()}
                  className="text-foreground font-medium underline underline-offset-2 hover:text-foreground/70"
                >
                  Legal Terms
                </Link>
                , and{" "}
                <Link
                  href="/confidentiality"
                  target="_blank"
                  onClick={(e) => e.stopPropagation()}
                  className="text-foreground font-medium underline underline-offset-2 hover:text-foreground/70"
                >
                  Confidentiality &amp; DPA
                </Link>
                . I confirm I am 18 years or older and understand that OUMAA is
                an educational tool, not a substitute for professional therapy or
                medical care.
              </label>
            </div>

            <button
              type="submit"
              disabled={loading || !acceptedTerms}
              className="w-full py-2.5 bg-foreground text-primary-foreground rounded-full text-sm font-medium tracking-wide
                         hover:bg-foreground/90 disabled:opacity-40 disabled:cursor-not-allowed
                         transition-all duration-300 hover:shadow-[0_0_20px_rgba(212,168,67,0.15)]"
            >
              {loading ? "Sending code..." : "Create account"}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("email");
                setError("");
                setAcceptedTerms(false);
              }}
              className="w-full text-sm text-muted hover:text-foreground transition-colors"
            >
              &larr; Use a different email
            </button>
          </form>
        )}
      </div>
    </PageShell>
  );
}
