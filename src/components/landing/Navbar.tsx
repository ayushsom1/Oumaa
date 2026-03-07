"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export function Navbar() {
  const [loggedIn, setLoggedIn] = useState(false);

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

  return (
    <nav className="w-full border-b border-border/50">
      <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-center gap-10">
        <Link
          href="/"
          className="text-sm tracking-wide text-foreground hover:text-neon-gold transition-colors"
        >
          Home
        </Link>
        <Link
          href="/rooms"
          className="text-sm tracking-wide text-foreground hover:text-neon-gold transition-colors"
        >
          Rooms
        </Link>
        <Link
          href="/how-it-works"
          className="text-sm tracking-wide text-foreground hover:text-neon-gold transition-colors"
        >
          How It Works
        </Link>
        <Link
          href="/safety"
          className="text-sm tracking-wide text-foreground hover:text-neon-gold transition-colors"
        >
          Safety &amp; Privacy
        </Link>
        <Link
          href="/corporate"
          className="text-sm tracking-wide text-foreground hover:text-neon-gold transition-colors"
        >
          Corporate
        </Link>
        {loggedIn ? (
          <Link
            href="/dashboard"
            className="px-5 py-2 rounded-full text-sm font-semibold tracking-wide
                       bg-foreground text-primary-foreground
                       hover:bg-foreground/90 hover:shadow-[0_0_20px_rgba(212,168,67,0.25)]
                       transition-all duration-300"
          >
            Dashboard
          </Link>
        ) : (
          <Link
            href="/login"
            className="px-5 py-2 rounded-full text-sm font-semibold tracking-wide
                       border border-foreground/30 text-foreground
                       hover:bg-foreground hover:text-primary-foreground
                       transition-all duration-300"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}
