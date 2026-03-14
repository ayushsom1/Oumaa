import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { RoomShowcaseCard } from "@/components/landing/RoomShowcaseCard";

/* ─── Rooms Page ─── */

export default function RoomsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── Hero ── */}
      <section className="animate-fade-up flex flex-col items-center pt-14 pb-10 px-6">
        <Image
          src="/images/logo.png"
          alt="OUMAA"
          width={100}
          height={100}
          className="rounded-full"
          priority
        />

        <h1 className="mt-6 text-center font-serif text-3xl sm:text-4xl leading-tight tracking-tight text-foreground">
          A calm space for you.
        </h1>
        <p className="mt-3 text-center text-base sm:text-lg text-muted tracking-wide max-w-md">
          Choose a room that fits your needs.
          <br />
          Safe, private, and ready when you are.
        </p>
      </section>

      {/* ── Room Cards ── */}
      <section className="animate-fade-up delay-200 max-w-4xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <RoomShowcaseCard
            title="Me Room."
            description="A private space for personal clarity. Pause, reflect, and organize your thoughts at your own pace."
            imageSrc="/images/me-room.webp"
            features={[
              "Use the room anytime",
              "Unlimited chats",
              "Take a quiet pause",
              "Organize your thoughts",
              "Reflect at your own pace",
            ]}
          />
          <RoomShowcaseCard
            title="Us Room."
            description="For two people to talk. Invite your person to understand each other, and build their relationship with clarity."
            imageSrc="/images/us-room.png"
            features={[
              "Invite someone to join you",
              "Explore conversations together",
              "Understand each other better",
              "Build clarity in your relationship",
            ]}
          />
          <RoomShowcaseCard
            title="Coach Room."
            description="A guided space for personal goals. Set an intention and work through clear, steady next steps."
            imageSrc="/images/coach-room.png"
            features={[
              "Set a personal goal",
              "Break it into simple steps",
              "Track your progress",
              "Stay focused and consistent",
            ]}
          />
        </div>
      </section>

      {/* ── Get Updates ── */}
      <section className="text-center px-6 pb-20">
        <Link
          href="#"
          className="inline-flex items-center justify-center px-8 py-3 rounded-full
                     bg-foreground text-primary-foreground text-sm tracking-widest uppercase
                     hover:bg-foreground/90 transition-all duration-300
                     hover:shadow-[0_0_20px_rgba(212,168,67,0.2)]"
        >
          Get Updates
        </Link>
      </section>

      <Footer />
    </div>
  );
}
