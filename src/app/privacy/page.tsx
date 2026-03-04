import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

const sections = [
  {
    title: "Our Promise",
    paragraphs: [
      "OUMAA is a space designed for reflection and connection. We protect your conversations with end-to-end encryption and never sell or share data for advertising.",
      "Our commitment is to safeguard your privacy and foster trust. You\u2019re always in control of your personal information.",
    ],
  },
  {
    title: "Terms Summary",
    paragraphs: [
      "OUMAA is a reflective guidance tool, not a clinical or crisis intervention service.",
      "Please use OUMAA respectfully, follow community standards, and always protect your privacy.",
      "By using OUMAA, you agree to responsible and compassionate engagement with everyone in the community.",
    ],
  },
  {
    title: "Your Rights",
    paragraphs: [
      "You can access, edit, or delete your data anytime. Just ask, and we\u2019ll help.",
      "You have the right to request a complete export or permanent removal of your data.",
    ],
  },
  {
    title: "Data We Collect",
    paragraphs: [
      "Minimal account information \u2013 like your name, email, phone number \u2013 is collected solely to personalize your experience.",
      "Cookies are limited only to essential functionality. No third-party or advertising cookies are used.",
      "Journal or chat content is never used for training models without your explicit consent.",
    ],
  },
  {
    title: "How We Use It",
    paragraphs: [
      "We use your data to provide emotionally intelligent guidance tailored to your needs.",
      "Your anonymized data helps us improve language understanding, but your identity is always protected.",
      "We maintain strict controls to ensure service reliability and security at all times.",
    ],
  },
  {
    title: "Ethical AI Principles",
    paragraphs: [
      "Transparency: You always know when you\u2019re chatting with AI.",
      "Consent: Conversations are saved only with your explicit permission. Privacy: Your reflections belong to you, and only you.",
      "Accountability: Our team conducts regular audits to prevent bias or harm. Human oversight by experts ensures your safety at every step.",
    ],
  },
];

const disclaimerParagraphs = [
  "OUMAA is an emotional well-being and self-reflection platform created to encourage awareness, mindfulness, and better communication. The content and AI-based conversations offered through OUMAA, including the Me Room, Us Room, and Coach Room, are for informational and educational purposes only.",
  "OUMAA does not provide therapy, counseling, medical advice, or crisis intervention. The AI responses are meant to encourage reflection and should not be taken as professional or clinical guidance.",
  "By using this website, you acknowledge that you are responsible for your own choices, emotions, and actions. OUMAA and its creators are not liable for any outcome, loss, or harm resulting from the use of this platform or its content.",
  "Do not share sensitive personal information such as medical, financial, or password details during your interactions.",
  "If you are in emotional distress or facing a crisis, please reach out to a qualified mental health professional or contact local emergency services immediately.",
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="text-center pt-12 pb-10 px-6">
        <Image
          src="/images/logo.png"
          alt="OUMAA"
          width={80}
          height={80}
          className="rounded-full mx-auto mb-6"
        />
        <h1 className="font-serif text-2xl sm:text-3xl text-foreground mb-2">
          Legal &amp; AI Ethical Terms
        </h1>
        <p className="text-lg text-muted tracking-wide mb-6">
          Because trust begins with transparency.
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center justify-center px-8 py-2.5 rounded-full
                     bg-foreground text-primary-foreground text-xs tracking-widest uppercase
                     hover:bg-foreground/90 transition-all duration-300"
        >
          Contact Us
        </Link>
      </section>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 pb-10">
        {/* Policy sections */}
        <div className="space-y-8 py-8">
          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="font-semibold text-foreground text-sm mb-2">
                {section.title}
              </h2>
              <div className="space-y-2.5">
                {section.paragraphs.map((p, i) => (
                  <p
                    key={i}
                    className="text-sm text-foreground/75 leading-relaxed"
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Disclaimer */}
        <div className="pt-8 border-t border-border/40">
          <h2 className="font-bold text-foreground text-sm mb-4">
            Disclaimer
          </h2>
          <div className="space-y-4">
            {disclaimerParagraphs.map((p, i) => (
              <p
                key={i}
                className="text-sm text-foreground/75 leading-relaxed"
              >
                {p}
              </p>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="border-t border-border/40 mt-12 pt-8 text-center pb-4">
          <Link
            href="/contact"
            className="inline-flex items-center justify-center px-8 py-2.5 rounded-full
                       bg-foreground text-primary-foreground text-xs tracking-widest uppercase
                       hover:bg-foreground/90 transition-all duration-300"
          >
            Contact Us
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  );
}
