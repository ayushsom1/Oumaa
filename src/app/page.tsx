import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { RoomShowcaseCard } from "@/components/landing/RoomShowcaseCard";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── Hero Section ── */}
      <section className="animate-fade-up flex flex-col items-center pt-10 sm:pt-16 pb-10 sm:pb-12 px-4 sm:px-6">
        <Image
          src="/images/logo.png"
          alt="OUMAA"
          width={100}
          height={100}
          className="rounded-full"
          priority
        />

        <h1 className="mt-8 text-center font-serif text-3xl sm:text-4xl md:text-[2.7rem] leading-tight tracking-tight text-foreground">
          If you need someone to talk to...
        </h1>
        <p className="mt-4 text-center text-base sm:text-lg text-muted tracking-wide">
          OUMAA is here for you — Simple. Private. Yours.
        </p>

        <Link
          href="/login"
          className="mt-8 inline-flex items-center justify-center px-10 py-3 rounded-full
                     bg-foreground text-primary-foreground text-sm tracking-widest uppercase
                     hover:bg-foreground/90 transition-all duration-300
                     hover:shadow-[0_0_20px_rgba(212,168,67,0.2)]"
        >
          Login
        </Link>
      </section>

      {/* ── Description ── */}
      <section className="animate-fade-up delay-200 text-center px-4 sm:px-6 pb-12 sm:pb-16">
        <p className="text-lg sm:text-xl text-foreground/80 font-light tracking-wide max-w-xl mx-auto">
          Calm digital rooms for reflection, clarity, and a moment of pause.
        </p>
        <p className="mt-3 text-sm text-muted">
          <span className="underline decoration-muted/40 underline-offset-2">
            Note
          </span>
          : This space is not a substitute for therapy or medical care.
        </p>
      </section>

      {/* ── Room Cards ── */}
      <section
        id="rooms"
        className="animate-fade-up delay-300 max-w-4xl mx-auto px-4 sm:px-6 pb-16 sm:pb-24"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <RoomShowcaseCard
            title="Me Room."
            description="A private space for personal clarity. Pause, reflect, and organize your thoughts at your own pace."
            imageSrc="/images/me-room.webp"
            href="/login"
          />
          <RoomShowcaseCard
            title="Us Room."
            description="For two people to talk, understand each other, and build their relationship with clarity."
            imageSrc="/images/us-room.png"
            href="/login"
          />
          <RoomShowcaseCard
            title="Coach Room."
            description="A guided space for personal goals. Set an intention and work through clear, steady next steps."
            imageSrc="/images/coach-room.png"
            href="/login"
          />
        </div>
      </section>

      {/* ── Bottom Message ── */}
      <section
        id="how-it-works"
        className="animate-fade-up delay-400 text-center px-4 sm:px-6 pb-16 sm:pb-20"
      >
        <div className="space-y-1 text-sm sm:text-base text-muted tracking-wide leading-loose">
          <p>You type.</p>
          <p>It responds.</p>
          <p>At your pace.</p>
          <p>Nothing stored.</p>
          <p>No personal details.</p>
        </div>

        <p className="mt-10 font-serif text-2xl sm:text-3xl text-foreground tracking-tight">
          Whenever you&apos;re ready... OUMAA is here.
        </p>
      </section>

      <Footer />
    </div>
  );
}
