import Link from "next/link";

export function Footer() {
  return (
    <footer id="safety" className="border-t border-border/50 bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8 text-sm">
        <div>
          <h4 className="font-medium text-foreground mb-4 tracking-wide">
            Menu
          </h4>
          <ul className="space-y-2.5 text-muted">
            <li>
              <Link href="/" className="hover:text-foreground transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link href="/rooms" className="hover:text-foreground transition-colors">
                Rooms
              </Link>
            </li>
            <li>
              <Link href="/how-it-works" className="hover:text-foreground transition-colors">
                How It Works
              </Link>
            </li>
            <li>
              <Link href="/corporate" className="hover:text-foreground transition-colors">
                Corporate
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-medium text-foreground mb-4 tracking-wide">
            Legal
          </h4>
          <ul className="space-y-2.5 text-muted">
            <li>
              <Link href="/privacy" className="hover:text-foreground transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/safety" className="hover:text-foreground transition-colors">
                Safety &amp; Privacy
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-medium text-foreground mb-4 tracking-wide">
            Contact
          </h4>
          <ul className="space-y-2.5 text-muted">
            <li>
              <Link href="/about" className="hover:text-foreground transition-colors">
                About
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-foreground transition-colors">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/journal" className="hover:text-foreground transition-colors">
                OUMAA Journal
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="text-center pb-8 text-xs text-muted/60">
        &copy; 2026 OUMAA. All rights reserved.
      </div>
    </footer>
  );
}
