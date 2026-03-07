"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { api } from "@/lib/api";
import { supabase } from "@/lib/supabase";

export default function VerifyOTPPage() {
  const router = useRouter();
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  function handleChange(index: number, value: string) {
    // Only allow digits
    const digit = value.replace(/\D/g, "").slice(-1);
    const newCode = [...code];
    newCode[index] = digit;
    setCode(newCode);

    // Auto-focus next input
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const newCode = [...code];
    for (let i = 0; i < 6; i++) {
      newCode[i] = pasted[i] || "";
    }
    setCode(newCode);
    // Focus last filled or the next empty
    const focusIndex = Math.min(pasted.length, 5);
    inputRefs.current[focusIndex]?.focus();
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const fullCode = code.join("");
    if (fullCode.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/v1/auth/mfa/verify-otp", { code: fullCode });
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
      setLoading(false);
    }
  }

  async function handleResend() {
    if (resendCooldown > 0) return;
    setResending(true);
    setError("");
    try {
      await api.post("/api/v1/auth/mfa/send-otp");
      setResendCooldown(60);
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
            We sent a 6-digit verification code to your email.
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

          {/* 6 digit inputs */}
          <div className="flex justify-center gap-2.5" onPaste={handlePaste}>
            {code.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                autoComplete="one-time-code"
                className="w-11 h-13 text-center text-xl font-bold bg-background border border-border rounded-xl text-foreground
                           focus:outline-none focus:ring-2 focus:ring-foreground/20 focus:border-foreground/30 transition-all"
              />
            ))}
          </div>

          <button
            type="submit"
            disabled={loading || code.join("").length !== 6}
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
