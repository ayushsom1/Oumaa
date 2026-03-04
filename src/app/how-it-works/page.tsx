import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { RoomShowcaseCard } from "@/components/landing/RoomShowcaseCard";

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── Header ── */}
      <section className="animate-fade-up flex flex-col items-center pt-14 pb-10 px-6">
        <Image
          src="/images/logo.png"
          alt="OUMAA"
          width={100}
          height={100}
          className="rounded-full"
        />

        <h1 className="mt-6 text-center font-serif text-3xl sm:text-4xl leading-tight tracking-tight text-foreground font-bold">
          How OUMAA Works
        </h1>
        <p className="mt-2 text-center text-base sm:text-lg text-muted tracking-wide">
          Gentle, step-by-step guidance
        </p>

        <Link
          href="/login"
          className="mt-6 inline-flex items-center justify-center px-8 py-3 rounded-full
                     bg-foreground text-primary-foreground text-sm tracking-widest
                     hover:bg-foreground/90 transition-all duration-300
                     hover:shadow-[0_0_20px_rgba(212,168,67,0.2)]"
        >
          Start Free &rarr;
        </Link>
      </section>

      {/* ── Step Cards ── */}
      <section className="animate-fade-up delay-200 max-w-4xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <RoomShowcaseCard
            title="Check in"
            description="Begin every session by tuning into your feelings with honesty and care. No pressure, just reflection."
            imageSrc="/images/check-in.png"
          />
          <RoomShowcaseCard
            title="Reflect"
            description="Move at your own pace through questions designed to spark gentle insights. Share or simply listen, both are valued."
            imageSrc="/images/reflect.png"
          />
          <RoomShowcaseCard
            title="Grow together"
            description="Celebrate understanding and small emotional shifts. Each conversation builds trust and a sense of belonging."
            imageSrc="/images/grow-together.png"
          />
        </div>
      </section>

      <Footer />
    </div>
  );
}
