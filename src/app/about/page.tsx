import Image from "next/image";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── Main content ── */}
      <div className="max-w-4xl mx-auto px-6 py-14">

        {/* Logo + brand name */}
        <div className="mb-10 text-center">
          <Image
            src="/images/logo.png"
            alt="OUMAA"
            width={80}
            height={80}
            className="rounded-full mb-5 mx-auto"
          />
          <p className="text-sm text-foreground leading-relaxed">
            <strong>OUMAA –</strong> Organic Understanding of Mind &amp; Affective Awareness
          </p>
        </div>

        {/* Vision, Mission & Values */}
        <section className="mb-12">
          <h2 className="font-serif text-xl text-foreground mb-5">
            Vision, Mission &amp; Values
          </h2>

          <p className="text-sm text-foreground/80 leading-relaxed mb-4">
            OUMAA was founded with a <strong>heartfelt vision</strong>: to empower emotional
            intelligence and well-being through thoughtful technology. Inspired by the essence
            of &lsquo;Ouma&rsquo;, a word that encapsulates wisdom, care, and nurturing, our
            platform brings these values to every interaction.
          </p>

          <p className="text-sm text-foreground/80 leading-relaxed mb-4">
            <strong>Our mission</strong> is simple: create safe spaces for genuine expression
            and meaningful connections.
          </p>

          <p className="text-sm text-foreground/80 leading-relaxed">
            <strong>Our Values</strong>: We believe in integrity, empathy, and respect as our
            core guiding principles. Every feature is designed to support user privacy,
            emotional safety, and authentic communication.
          </p>
        </section>

        {/* The Story */}
        <section className="mb-16">
          <h2 className="font-serif text-xl text-foreground mb-5">
            The Story Behind OUMAA
          </h2>

          <div className="space-y-4 text-sm text-foreground/75 leading-relaxed">
            <p>
              There was a time in my life when everything felt heavy.<br />
              I was surrounded by people, yet I felt alone.<br />
              Not because I didn&apos;t have friends or family, but because I didn&apos;t know{" "}
              <strong className="text-foreground">
                who I could truly trust with the thoughts I was carrying.
              </strong>
            </p>

            <p>
              I needed someone to talk to.<br />
              Someone who wouldn&apos;t judge me.<br />
              Someone who wouldn&apos;t repeat my words to others.<br />
              Someone who would simply listen, and help me make sense of what I was feeling.
            </p>

            <p>
              But there was no such space.<br />
              No person I could open up to without fear.<br />
              No moment where I could let my guard down and just <em>be</em>.
            </p>

            <p>That is where the seed of OUMAA was planted.</p>

            <p>
              In many African cultures, <strong className="text-foreground">&ldquo;OUMAA&rdquo;</strong> refers
              to an older, wiser woman — someone who holds space for others with patience,
              clarity, and care.<br />
              Someone you go to not for solutions, but for grounding.<br />
              Someone who listens without interruption.<br />
              Someone who understands without asking for details.
            </p>

            <p>
              And it reminded me of{" "}
              <strong className="text-foreground">my own grandmother</strong> — the wisest
              person I knew.<br />
              She had a way of hearing the words I never said out loud.<br />
              Her presence alone made everything feel lighter.<br />
              When she passed, there was an emptiness that stayed, not just because she was
              gone, but because the <em>kind</em> of listening she offered no longer existed
              in my world.
            </p>

            <p>
              Years later, I found myself wishing she were still there.<br />
              Wishing I could sit beside her.<br />
              Wishing I could speak freely, honestly, quietly.<br />
              And that is when the idea became clear:
            </p>

            <p className="font-medium text-foreground">
              What if there was a place anyone could go — at any hour — to experience that
              same kind of presence?
            </p>

            <p>
              A quiet room.<br />
              A steady voice.<br />
              A space without judgment, without pressure, without fear.
            </p>

            <p>
              Not therapy.<br />
              Not advice.<br />
              Not diagnosis.<br />
              Just <strong className="text-foreground">space</strong> — the kind a wise woman gives.
            </p>

            <p>That is how OUMAA was born.</p>

            <p>
              A calm digital companion inspired by the wisdom of grandmothers, the generosity
              of elders, and the universal human need to be heard — safely.
            </p>

            <p>
              OUMAA exists because I needed it first.<br />
              And if you&apos;ve ever felt alone, confused, overwhelmed, or unsure whom to
              trust…<br />
              then I created this for you, too.
            </p>

            <p>
              In a noisy world, OUMAA is a quiet room.<br />
              A gentle presence.
            </p>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
