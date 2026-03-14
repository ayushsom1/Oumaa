import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

/* ── Icon components ── */

function BoltIcon() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
    </svg>
  );
}

/* ── Feature pill ── */

function FeaturePill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2.5">
      <div className="text-foreground/70">{icon}</div>
      <span className="text-xs font-medium text-foreground tracking-wide">{label}</span>
    </div>
  );
}

/* ── Page ── */

export default function CorporatePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── Hero ── */}
      <section className="pt-10 sm:pt-16 pb-8 sm:pb-10 px-4 sm:px-6 text-center">
        <Image
          src="/images/logo.png"
          alt="OUMAA"
          width={48}
          height={48}
          className="rounded-full mx-auto mb-8"
          priority
        />

        <h1 className="font-serif text-2xl sm:text-3xl md:text-[2.6rem] leading-tight tracking-tight text-foreground max-w-2xl mx-auto">
          Turn employee stress into{" "}
          <span className="hidden sm:inline"><br /></span>
          steady performance.
        </h1>
        <p className="mt-3 text-lg sm:text-xl text-muted max-w-xl mx-auto leading-relaxed">
          A private wellbeing companion employees actually use.
        </p>

        <div className="mt-8 flex items-center justify-center gap-3 flex-wrap">
          <Link
            href="/contact"
            className="inline-flex items-center justify-center px-7 py-2.5 rounded-full
                       bg-foreground text-primary-foreground text-sm font-semibold tracking-wide
                       hover:bg-foreground/90 transition-all duration-300
                       hover:shadow-[0_0_20px_rgba(212,168,67,0.2)]"
          >
            Book a 15 minute demo
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center px-7 py-2.5 rounded-full
                       border border-foreground/25 text-foreground text-sm font-semibold tracking-wide
                       hover:border-foreground/50 hover:bg-foreground/5 transition-all duration-300"
          >
            Get the corporate deck
          </Link>
        </div>
      </section>

      {/* ── Feature grid (8 pillars) ── */}
      <section className="py-10 sm:py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-y-8 sm:gap-y-10 gap-x-4 sm:gap-x-6">
          <FeaturePill icon={<BoltIcon />} label="High adoption" />
          <FeaturePill icon={<PeopleIcon />} label="De-escalation" />
          <FeaturePill icon={<BoltIcon />} label="Calmer teams" />
          <FeaturePill icon={<BoltIcon />} label="Privacy-first" />
          <FeaturePill icon={<BoltIcon />} label="Enterprise rollout" />
          <FeaturePill icon={<ShieldIcon />} label="Trust model" />
          <FeaturePill icon={<HeartIcon />} label="Wellbeing focus" />
          <FeaturePill icon={<CalendarIcon />} label="Easy pilot" />
        </div>
      </section>

      {/* ── Two cards ── */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Pilot offer */}
          <div>
            <div className="rounded-2xl bg-[#f0efeb] mb-5 overflow-hidden relative">
              <Image
                src="/images/corporate-pilot-offer.png"
                alt="Corporate pilot offer"
                width={600}
                height={600}
                className="w-full h-auto"
              />
            </div>
            <h3 className="font-semibold text-foreground text-base mb-1.5">
              Corporate pilot offer.
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Run a focused pilot: Me Room, Us Room, Coach Room walkthrough,
              onboarding kit, admin reporting and scorecard. Security and privacy
              assured.
            </p>
          </div>

          {/* Trust checkpoint */}
          <div>
            <div className="rounded-2xl bg-[#f0efeb] mb-5 overflow-hidden relative">
              <Image
                src="/images/trust-checkpoint.png"
                alt="Trust checkpoint - Privacy, Security, Transparency"
                width={600}
                height={600}
                className="w-full h-auto"
              />
            </div>
            <h3 className="font-semibold text-foreground text-base mb-1.5">
              Trust checkpoint.
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Aggregate-only reporting. Privacy boundaries are respected. Used
              for employee support, not monitoring.
            </p>
          </div>
        </div>
      </section>

      {/* ── Bottom pillars (4 icons) ── */}
      <section className="py-10 sm:py-14 px-4 sm:px-6 border-t border-border/40">
        <div className="max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-y-8 gap-x-6">
          <FeaturePill icon={<BoltIcon />} label="Scorecard" />
          <FeaturePill icon={<ShieldIcon />} label="Trust & Safety" />
          <FeaturePill icon={<LockIcon />} label="Data minimal" />
          <FeaturePill icon={<ChartIcon />} label="Aggregate stats" />
        </div>
      </section>

      {/* ── Stats row ── */}
      <section className="py-10 sm:py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-6 text-center">
          <div className="py-4 sm:py-0">
            <p className="font-serif text-3xl sm:text-4xl md:text-5xl text-foreground tracking-tight">
              2&ndash;4 wks
            </p>
            <p className="mt-1.5 sm:mt-2 text-sm text-muted">Time to pilot</p>
          </div>
          <div className="py-4 sm:py-0 border-t sm:border-t-0 border-border/30">
            <p className="font-serif text-3xl sm:text-4xl md:text-5xl text-foreground tracking-tight">
              4&ndash;8 wks
            </p>
            <p className="mt-1.5 sm:mt-2 text-sm text-muted">Pilot length</p>
          </div>
          <div className="py-4 sm:py-0 border-t sm:border-t-0 border-border/30">
            <p className="font-serif text-3xl sm:text-4xl md:text-5xl text-foreground tracking-tight">
              HR/L&amp;D
            </p>
            <p className="mt-1.5 sm:mt-2 text-sm text-muted">Best owners</p>
          </div>
        </div>
      </section>

      {/* ── How it works + Three core rooms ── */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <div className="aspect-[4/3] rounded-2xl bg-[#f0efeb] mb-5 overflow-hidden relative">
              <Image
                src="/images/how-it-works.png"
                alt="How it works - Book a Demo, Launch Pilot, Review & Scale"
                fill
                className="object-cover"
              />
            </div>
            <h3 className="font-semibold text-foreground text-base mb-1.5">
              How it works.
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Step 1: Book a demo and align on goals and use cases. Step 2:
              Launch pilot with easy onboarding and management resources. Step 3:
              Review metrics and scale as needed.
            </p>
          </div>

          <div>
            <div className="aspect-[4/3] rounded-2xl bg-[#f0efeb] mb-5 overflow-hidden relative">
              <Image
                src="/images/three-core-rooms.png"
                alt="Three core rooms - Me Room, Us Room, Coach Room"
                fill
                className="object-cover"
              />
            </div>
            <h3 className="font-semibold text-foreground text-base mb-1.5">
              Three core rooms.
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Me Room for reflection, Us Room for teamwork, and Coach Room for
              guided flows. Privacy and results without friction.
            </p>
          </div>
        </div>
      </section>

      {/* ── Why try OUMAA as a pilot ── */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-8">
        <h3 className="font-semibold text-foreground text-base mb-2">
          Why try OUMAA as a pilot
        </h3>
        <p className="text-sm text-muted leading-relaxed max-w-2xl">
          Most wellbeing programs fail because they can&apos;t show value fast.
          OUMAA is designed to prove impact with a clear scorecard and rollout
          support you can hand to your leadership team.
        </p>
      </section>

      {/* ── Built for trust card ── */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-14 sm:pb-20">
        <div className="rounded-2xl bg-[#f0efeb] overflow-hidden relative mb-6 max-w-md mx-auto">
          <Image
            src="/images/built-for-trust.png"
            alt="Built for Trust"
            width={600}
            height={600}
            quality={100}
            className="w-full h-auto"
          />
        </div>
        <h3 className="font-semibold text-foreground text-base mb-1.5">
          Built for trust
        </h3>
        <p className="text-sm text-muted leading-relaxed max-w-2xl">
          Adoption that holds up after launch, boundaries and privacy, easy
          pilot, and minimal setup needed. Corporate reporting is
          aggregate-only; individuals keep control.
        </p>
      </section>

      {/* ── Contact form CTA ── */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 text-center">
        <h2 className="font-serif text-2xl sm:text-3xl text-foreground mb-2 tracking-tight">
          Ready to see OUMAA in action?
        </h2>
        <p className="text-lg text-muted mb-10">
          Submit to get demo slots and a corporate deck.
        </p>

        <form
          action="/contact"
          method="GET"
          className="max-w-md mx-auto text-left space-y-5"
        >
          <div>
            <label className="block text-xs font-medium text-foreground/70 mb-1.5">
              Name
            </label>
            <input
              type="text"
              name="name"
              placeholder="Jane Smith"
              className="w-full px-4 py-2.5 bg-[#f0efeb] border-none rounded-xl text-sm text-foreground
                         placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-foreground/15 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground/70 mb-1.5">
              Email
            </label>
            <input
              type="email"
              name="email"
              placeholder="jane@company.com"
              className="w-full px-4 py-2.5 bg-[#f0efeb] border-none rounded-xl text-sm text-foreground
                         placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-foreground/15 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground/70 mb-1.5">
              Message
            </label>
            <textarea
              name="message"
              rows={4}
              placeholder="Your message..."
              className="w-full px-4 py-2.5 bg-[#f0efeb] border-none rounded-xl text-sm text-foreground
                         placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-foreground/15 transition-all resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-foreground text-primary-foreground text-sm font-semibold tracking-wide
                       hover:bg-foreground/90 transition-all duration-300
                       hover:shadow-[0_0_20px_rgba(212,168,67,0.2)]"
          >
            Primary use case or request
          </button>
        </form>
      </section>

      <Footer />
    </div>
  );
}
