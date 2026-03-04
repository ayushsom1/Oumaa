"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useAppStore } from "@/lib/store";
import { api } from "@/lib/api";
import { useNotificationStream } from "@/hooks/useNotificationStream";
import { InvitationToasts } from "@/components/notifications/InvitationToast";

function HomeIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
    </svg>
  );
}

function CreditCardIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
    </svg>
  );
}

function DatabaseIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 5.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
    </svg>
  );
}

function SlidersIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
    </svg>
  );
}

function SignOutIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

const navItems = [
  { label: "Dashboard", href: "/dashboard", Icon: HomeIcon },
  { label: "Subscriptions", href: "/subscriptions", Icon: CreditCardIcon },
];

const adminItems = [
  { label: "Knowledge Base", href: "/admin/knowledge", Icon: DatabaseIcon },
  { label: "System Prompts", href: "/admin/prompts", Icon: SlidersIcon },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, appRole, setUser, setAppRole, setSubscribedRoomTypes } = useAppStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useNotificationStream();

  useEffect(() => {
    function fetchUserData() {
      api
        .get<{ role: string }>("/api/v1/auth/me")
        .then((data) => setAppRole(data.role as "user" | "admin"))
        .catch(() => {});
      api
        .get<string[]>("/api/v1/subscriptions/my-subscriptions")
        .then((types) => setSubscribedRoomTypes(types))
        .catch(() => {});
    }

    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      if (user) fetchUserData();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) fetchUserData();
    });

    return () => subscription.unsubscribe();
  }, [setUser, setAppRole, setSubscribedRoomTypes]);

  const isAdmin = appRole === "admin";
  const initials = user?.email ? user.email[0].toUpperCase() : "U";

  async function handleSignOut() {
    await supabase.auth.signOut();
    setAppRole("user");
    router.push("/login");
    router.refresh();
  }

  function SidebarContent() {
    return (
      <>
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-white/10">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-base font-bold tracking-widest uppercase text-white">
              Oumaa
            </span>
          </Link>
          <button
            className="md:hidden text-white/40 hover:text-white transition-colors"
            onClick={() => setSidebarOpen(false)}
          >
            <XIcon />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ label, href, Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  active
                    ? "bg-white/10 text-[#d4a843]"
                    : "text-white/55 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon />
                {label}
                {active && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#d4a843] flex-shrink-0" />
                )}
              </Link>
            );
          })}

          {isAdmin && (
            <>
              <div className="pt-5 pb-2">
                <p className="px-3 text-[10px] font-semibold text-white/25 uppercase tracking-widest">
                  Admin
                </p>
              </div>
              {adminItems.map(({ label, href, Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                      active
                        ? "bg-white/10 text-[#d4a843]"
                        : "text-white/55 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Icon />
                    {label}
                    {active && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#d4a843] flex-shrink-0" />
                    )}
                  </Link>
                );
              })}
            </>
          )}
        </nav>

        {/* User footer */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-1 mb-3">
            <div className="w-8 h-8 rounded-full bg-[#d4a843]/15 border border-[#d4a843]/30 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-[#d4a843]">{initials}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-white/60 truncate">{user?.email}</p>
              {isAdmin && (
                <p className="text-[10px] text-[#d4a843]/60 font-medium mt-0.5">Administrator</p>
              )}
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-white/40 hover:text-white/80 hover:bg-white/5 rounded-lg transition-all duration-150"
          >
            <SignOutIcon />
            Sign out
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#f5f4f0]">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-60 bg-[#111827] fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-opacity duration-300 ${
          sidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-black/60"
          onClick={() => setSidebarOpen(false)}
        />
        <aside
          className={`absolute inset-y-0 left-0 w-60 bg-[#111827] flex flex-col transform transition-transform duration-300 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <SidebarContent />
        </aside>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 md:ml-60">
        {/* Mobile header */}
        <header className="h-14 flex items-center px-4 bg-[#111827] md:hidden sticky top-0 z-20">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-white/60 hover:text-white mr-3 transition-colors"
          >
            <MenuIcon />
          </button>
          <span className="font-bold tracking-widest uppercase text-white text-sm">
            Oumaa
          </span>
        </header>

        <main className="flex-1 p-6 max-w-6xl w-full mx-auto">{children}</main>
      </div>

      <InvitationToasts />
    </div>
  );
}
