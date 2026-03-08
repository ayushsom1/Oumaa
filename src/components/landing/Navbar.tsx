"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export function Navbar() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setLoggedIn(!!user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session?.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/rooms", label: "Rooms" },
    { href: "/how-it-works", label: "How It Works" },
    { href: "/safety", label: "Safety & Privacy" },
    { href: "/corporate", label: "Corporate" },
  ];

  return (
    <nav className="w-full border-b border-border/50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between md:justify-center gap-4 md:gap-10">
        {/* Mobile: brand + hamburger */}
        <Link href="/" className="md:hidden text-sm font-semibold tracking-widest uppercase text-foreground">
          Oumaa
        </Link>

        {/* Desktop nav links */}
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="hidden md:inline text-sm tracking-wide text-foreground hover:text-neon-gold transition-colors"
          >
            {link.label}
          </Link>
        ))}

        {/* Desktop CTA */}
        {loggedIn ? (
          <Link
            href="/dashboard"
            className="hidden md:inline-flex px-5 py-2 rounded-full text-sm font-semibold tracking-wide
                       bg-foreground text-primary-foreground
                       hover:bg-foreground/90 hover:shadow-[0_0_20px_rgba(212,168,67,0.25)]
                       transition-all duration-300"
          >
            Dashboard
          </Link>
        ) : (
          <Link
            href="/login"
            className="hidden md:inline-flex px-5 py-2 rounded-full text-sm font-semibold tracking-wide
                       border border-foreground/30 text-foreground
                       hover:bg-foreground hover:text-primary-foreground
                       transition-all duration-300"
          >
            Login
          </Link>
        )}

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-foreground/70 hover:text-foreground transition-colors p-1"
          aria-label="Toggle menu"
        >
          {menuOpen ? (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu dropdown */}
      {menuOpen && (
        <div className="md:hidden border-t border-border/30 bg-background">
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="block px-3 py-2.5 text-sm tracking-wide text-foreground hover:text-neon-gold hover:bg-foreground/5 rounded-lg transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-border/30">
              {loggedIn ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="block w-full text-center py-2.5 rounded-full text-sm font-semibold tracking-wide
                             bg-foreground text-primary-foreground
                             hover:bg-foreground/90 transition-all duration-300"
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="block w-full text-center py-2.5 rounded-full text-sm font-semibold tracking-wide
                             border border-foreground/30 text-foreground
                             hover:bg-foreground hover:text-primary-foreground
                             transition-all duration-300"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
