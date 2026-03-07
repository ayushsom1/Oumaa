import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { RoomShowcaseCard } from "@/components/landing/RoomShowcaseCard";

/* ─── Feature list card for "Choose Your Room" section ─── */

function RoomFeatureCard({
  title,
  features,
}: {
  title: string;
  features: string[];
}) {
  return (
    <div
      className="rounded-2xl border border-border bg-card p-6 flex flex-col justify-between
                 transition-all duration-300 hover:shadow-lg hover:border-neon-gold/30"
    >
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">{title}</h3>
        <ul className="space-y-2.5">
          {features.map((f) => (
            <li
              key={f}
              className="flex items-start gap-2 text-sm text-muted leading-relaxed"
            >
              <span className="text-foreground/60 mt-0.5">&#8226;</span>
              {f}
            </li>
          ))}
        </ul>
      </div>

      <Link
        href="/login"
        className="mt-6 block w-full text-center py-2.5 rounded-full
                   bg-[#2563eb] text-white text-sm font-medium tracking-wide
                   hover:bg-[#1d4ed8] transition-colors"
      >
        Login to Continue
      </Link>
    </div>
  );
}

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

      {/* ── Showcase Cards ── */}
      <section className="animate-fade-up delay-200 max-w-4xl mx-auto px-6 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <RoomShowcaseCard
            title="Me Room."
            description="A private space for personal clarity. Pause, reflect, and organize your thoughts at your own pace."
            imageSrc="/images/me-room.webp"
          />
          <RoomShowcaseCard
            title="Us Room."
            description="For two people to talk. Invite your person to understand each other, and build their relationship with clarity."
            imageSrc="/images/us-room.png"
          />
          <RoomShowcaseCard
            title="Coach Room."
            description="A guided space for personal goals. Set an intention and work through clear, steady next steps."
            imageSrc="/images/coach-room.png"
          />
        </div>
      </section>

      {/* ── Divider ── */}
      <div className="max-w-xs mx-auto border-t border-border/40 my-10" />

      {/* ── Choose Your Room ── */}
      <section className="animate-fade-up delay-300 max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-center font-serif text-2xl sm:text-3xl text-foreground tracking-tight mb-10">
          Choose Your Room
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <RoomFeatureCard
            title="Me Room"
            features={[
              "Use the room anytime",
              "Unlimited chats",
              "Take a quiet pause",
              "Organize your thoughts",
              "Reflect at your own pace",
            ]}
          />
          <RoomFeatureCard
            title="Us Room"
            features={[
              "Invite someone to join you",
              "Explore conversations together",
              "Understand each other better",
              "Build clarity in your relationship",
            ]}
          />
          <RoomFeatureCard
            title="Coach Room"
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
