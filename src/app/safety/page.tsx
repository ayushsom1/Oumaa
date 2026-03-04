import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { RoomShowcaseCard } from "@/components/landing/RoomShowcaseCard";

export default function SafetyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── Hero ── */}
      <section className="animate-fade-up flex flex-col items-center pt-14 pb-6 px-6">
        <Image
          src="/images/logo.png"
          alt="OUMAA"
          width={100}
          height={100}
          className="rounded-full"
        />

        <h1 className="mt-6 text-center font-serif text-3xl sm:text-4xl leading-tight tracking-tight text-foreground font-bold">
          Safety &amp; Privacy.
        </h1>
        <p className="mt-2 text-center text-lg sm:text-xl text-muted tracking-wide">
          Your data. Protected. Always.
        </p>

        <Link
          href="#learn-more"
          className="mt-6 inline-flex items-center justify-center px-8 py-3 rounded-full
                     bg-foreground text-primary-foreground text-sm tracking-widest
                     hover:bg-foreground/90 transition-all duration-300
                     hover:shadow-[0_0_20px_rgba(212,168,67,0.2)]"
        >
          Learn More
        </Link>
      </section>

      {/* ── Privacy Statement ── */}
      <section
        id="learn-more"
        className="animate-fade-up delay-200 text-center px-6 pt-10 pb-16 max-w-2xl mx-auto"
      >
        <p className="text-lg sm:text-xl font-semibold text-foreground leading-relaxed">
          OUMAA puts privacy first with end-to-end encryption
          and complete control over your experiences.
        </p>
        <p className="mt-3 text-base text-muted leading-relaxed">
          Every session is secure, consent-
          <br />
          driven, and encrypted from start to finish.
        </p>
      </section>

      {/* ── Feature Cards ── */}
      <section className="animate-fade-up delay-300 max-w-4xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <RoomShowcaseCard
            title="End-to-end encryption."
            description="All conversations and data exchanges are encrypted, keeping your information safe at every step."
            imageSrc="/images/encryption.png"
          />
          <RoomShowcaseCard
            title="Consent first."
            description="You control access - Every session starts only with your permission, and you decide what to share."
            imageSrc="/images/consent.png"
          />
          <RoomShowcaseCard
            title="Secure by design."
            description="Our infrastructure follows strict security standards for emotional safety and digital protection."
            imageSrc="/images/secure.png"
          />
        </div>
      </section>

      {/* ── CTA Box ── */}
      <section className="max-w-2xl mx-auto px-6 pb-20">
        <div
          className="rounded-2xl border-2 border-[#3b82f6]/40 px-8 py-10 text-center
                     bg-card transition-all duration-300 hover:border-[#3b82f6]/60"
        >
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
            Ready to feel safe?
          </h2>
          <p className="mt-2 text-base text-muted">
            Discover privacy-first support with OUMAA
          </p>
          <Link
            href="/how-it-works"
            className="mt-5 inline-flex items-center justify-center px-8 py-3 rounded-full
                       bg-foreground text-primary-foreground text-sm tracking-widest
                       hover:bg-foreground/90 transition-all duration-300
                       hover:shadow-[0_0_20px_rgba(212,168,67,0.2)]"
          >
            Get Started &rarr; How It Works
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
