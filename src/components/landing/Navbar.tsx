import Link from "next/link";

export function Navbar() {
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
      </div>
    </nav>
  );
}
