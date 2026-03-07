"use client";

import { useAppStore } from "@/lib/store";

export default function SettingsPage() {
  const { appRole } = useAppStore();

  if (appRole !== "admin") {
    return (
      <div className="text-center py-16">
        <p className="text-sm text-gray-400">Access denied.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#d4a843] uppercase tracking-widest mb-1.5">
          Admin
        </p>
        <h1 className="text-2xl font-serif text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500 mt-1.5">
          Manage platform security settings.
        </p>
      </div>

      {/* Two-Factor Authentication */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 max-w-xl">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">
              Two-Factor Authentication (Email OTP)
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed mb-4">
              Email OTP is <strong>enabled by default for all users</strong>. Users receive a 6-digit
              verification code via email each time they sign in. Admins bypass MFA automatically.
              Use this toggle to control MFA for your own admin account.
            </p>

            <div className="flex items-center gap-4">
              <span
                className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Active for all users
              </span>

              <span
                className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-full border bg-blue-50 text-blue-700 border-blue-200"
              >
                Admins bypass MFA
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Info card */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6 max-w-xl mt-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">How it works</h3>
        <ul className="space-y-2 text-xs text-gray-500 leading-relaxed">
          <li className="flex items-start gap-2">
            <span className="text-gray-300 mt-0.5">1.</span>
            User signs in with email and password
          </li>
          <li className="flex items-start gap-2">
            <span className="text-gray-300 mt-0.5">2.</span>
            A 6-digit code is sent to their email via Resend
          </li>
          <li className="flex items-start gap-2">
            <span className="text-gray-300 mt-0.5">3.</span>
            User enters the code to complete sign-in
          </li>
          <li className="flex items-start gap-2">
            <span className="text-gray-300 mt-0.5">4.</span>
            Code expires after 5 minutes; session stays verified for 2 hours
          </li>
        </ul>
      </div>
    </div>
  );
}
