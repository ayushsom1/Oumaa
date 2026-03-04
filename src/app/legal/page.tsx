import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function LegalGlossaryPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <article className="max-w-3xl mx-auto px-6 py-14 prose-neutral">
        <header className="text-center mb-12">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
            Glossary of Terms
          </h1>
          <p className="mt-2 text-muted text-sm">
            Used in Legal Notice, Privacy Policy &amp; Terms of Use Document
          </p>
          <p className="mt-1 text-muted italic">
            7Qube Biz Solutions LLP (OUMAA.com)
          </p>
          <p className="text-muted italic text-sm">
            Effective Date: January 1, 2026 &middot; Last Updated: 1/1/2026
          </p>
        </header>

        {/* Quick links to related docs */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          <Link
            href="/terms"
            className="text-xs px-4 py-1.5 rounded-full border border-border text-foreground/70 hover:bg-foreground/5 transition-colors"
          >
            Terms of Use
          </Link>
          <Link
            href="/confidentiality"
            className="text-xs px-4 py-1.5 rounded-full border border-border text-foreground/70 hover:bg-foreground/5 transition-colors"
          >
            Confidentiality &amp; DPA
          </Link>
        </div>

        <p className="text-sm text-foreground/75 leading-relaxed mb-10">
          This Glossary forms part of 7Qube Biz Solutions LLP&apos;s legal documentation and is provided for clarity and transparency. Capitalized terms not otherwise defined herein shall have the meanings assigned to them in the Legal Notice, Privacy Policy, and Terms of Use.
        </p>

        <div className="space-y-10 text-sm sm:text-base leading-relaxed text-foreground/85">
          {/* Section 1 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-4">1. Core Platform &amp; Legal Terms</h2>
            <dl className="space-y-4">
              <div>
                <dt className="font-semibold text-foreground">Account</dt>
                <dd className="text-foreground/75 mt-0.5">A registered user profile created using an email address and, where applicable, a phone number, enabling access to the OUMAA platform.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Account Data</dt>
                <dd className="text-foreground/75 mt-0.5">Limited personal information collected to create, authenticate, and manage a user account, including email address and optional phone number.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Agreement</dt>
                <dd className="text-foreground/75 mt-0.5">Collectively refers to 7Qube Biz Solutions LLP&apos;s Legal Notice, Privacy Policy, Terms of Use, and associated policies, including this Glossary.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">AI (Artificial Intelligence)</dt>
                <dd className="text-foreground/75 mt-0.5">Automated conversational technology used by 7Qube Biz Solutions LLP to generate contextual, reflective, and educational responses based on user inputs.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">AI-Generated Content</dt>
                <dd className="text-foreground/75 mt-0.5">Text produced by OUMAA&apos;s AI systems during user interactions. Such content is automated, non-human authored and provided for educational and reflective purposes only.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Anonymization</dt>
                <dd className="text-foreground/75 mt-0.5">A process by which personal identifiers are removed or altered so that data can no longer be reasonably linked to an identifiable individual.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Arbitration</dt>
                <dd className="text-foreground/75 mt-0.5">A private, binding dispute-resolution process used instead of court litigation, as specified in the governing law and dispute-resolution provisions.</dd>
              </div>
            </dl>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-4">2. Data, Privacy &amp; Security Terms</h2>
            <dl className="space-y-4">
              <div>
                <dt className="font-semibold text-foreground">AES-256</dt>
                <dd className="text-foreground/75 mt-0.5">Advanced Encryption Standard using a 256-bit key, an industry-recognized method for encrypting data at rest.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Data Controller</dt>
                <dd className="text-foreground/75 mt-0.5">7Qube Biz Solutions LLP, which determines the purpose and means of processing personal data collected through the platform.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Data Processor</dt>
                <dd className="text-foreground/75 mt-0.5">A third-party service provider that processes data solely on 7Qube Biz Solutions LLP&apos;s instructions and under contractual confidentiality and security obligations.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Data Minimization</dt>
                <dd className="text-foreground/75 mt-0.5">A privacy principle under which only the minimum data necessary for platform operation, security, and compliance is collected and processed.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Encryption in Transit (TLS)</dt>
                <dd className="text-foreground/75 mt-0.5">Transport Layer Security used to protect data while being transmitted between user devices and 7Qube Biz Solutions LLP systems.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Personal Data</dt>
                <dd className="text-foreground/75 mt-0.5">Information that identifies or can reasonably be linked to an individual user, such as an email address or phone number.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Privacy-by-Design</dt>
                <dd className="text-foreground/75 mt-0.5">An approach whereby privacy safeguards are embedded into the platform&apos;s architecture, processes, and operational decisions from inception.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Retention Period</dt>
                <dd className="text-foreground/75 mt-0.5">The defined duration for which data is retained before deletion or anonymization, based on operational, legal, or security requirements.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Session-Based Processing</dt>
                <dd className="text-foreground/75 mt-0.5">Processing of user interactions primarily during an active session, without retention as user-linked conversational records beyond defined technical or security needs.</dd>
              </div>
            </dl>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-4">3. Platform Spaces (&ldquo;Rooms&rdquo;)</h2>
            <dl className="space-y-4">
              <div>
                <dt className="font-semibold text-foreground">Me Room</dt>
                <dd className="text-foreground/75 mt-0.5">A guided digital environment designed for individual self-reflection, emotional awareness, and personal insight.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Us Room</dt>
                <dd className="text-foreground/75 mt-0.5">A guided environment focused on interpersonal understanding, communication patterns, and relational reflection.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Coach Room</dt>
                <dd className="text-foreground/75 mt-0.5">A structured reflective space supporting clarity, decision-making, and goal exploration, without constituting professional coaching.</dd>
              </div>
            </dl>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-4">4. User Content &amp; Conduct</h2>
            <dl className="space-y-4">
              <div>
                <dt className="font-semibold text-foreground">User Content</dt>
                <dd className="text-foreground/75 mt-0.5">Original text or inputs submitted by a user during interaction with the platform. Ownership remains with the user, subject to a limited license for processing.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Limited License</dt>
                <dd className="text-foreground/75 mt-0.5">A non-exclusive, revocable permission granted by users allowing 7Qube Biz Solutions LLP to process submitted content solely to deliver AI responses.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Code of Conduct</dt>
                <dd className="text-foreground/75 mt-0.5">Rules governing acceptable and prohibited behaviour while using the OUMAA platform, including restrictions on misuse, exploitation, and data submission.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Prohibited Use</dt>
                <dd className="text-foreground/75 mt-0.5">Any use of the platform that is unlawful, unethical, disruptive, or inconsistent with OUMAA&apos;s educational and self-reflective purpose.</dd>
              </div>
            </dl>
          </section>

          {/* Section 5 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-4">5. Professional &amp; Liability-Related Terms</h2>
            <dl className="space-y-4">
              <div>
                <dt className="font-semibold text-foreground">Non-Therapeutic Platform</dt>
                <dd className="text-foreground/75 mt-0.5">A designation confirming that OUMAA does not provide medical, psychological, psychiatric, counselling, or crisis-intervention services.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">No Professional Relationship</dt>
                <dd className="text-foreground/75 mt-0.5">Clarifies that use of the platform does not create a therapist-patient, coach-client, legal, or medical relationship.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Limitation of Liability</dt>
                <dd className="text-foreground/75 mt-0.5">A contractual provision defining the maximum extent of 7Qube Biz Solutions LLP&apos;s financial responsibility, subject to applicable law and required carve-outs.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Indemnification</dt>
                <dd className="text-foreground/75 mt-0.5">A user&apos;s obligation to defend and hold harmless 7Qube Biz Solutions LLP against claims arising from misuse, violations of law, or breach of the Agreement.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">Willful Misconduct</dt>
                <dd className="text-foreground/75 mt-0.5">Intentional wrongdoing or reckless behaviour, which is not protected by liability limitations where prohibited by law.</dd>
              </div>
            </dl>
          </section>

          {/* Section 6 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-4">6. Governance &amp; Compliance Abbreviations</h2>
            <dl className="space-y-4">
              <div>
                <dt className="font-semibold text-foreground">ICA</dt>
                <dd className="text-foreground/75 mt-0.5">Indian Council of Arbitration, the body whose rules govern arbitration proceedings under these Terms.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">GDPR</dt>
                <dd className="text-foreground/75 mt-0.5">General Data Protection Regulation (EU), a data-protection framework influencing 7Qube Biz Solutions LLP&apos;s privacy practices where applicable.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">ISO/IEC 27001</dt>
                <dd className="text-foreground/75 mt-0.5">An international standard for information security management systems.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">NIST</dt>
                <dd className="text-foreground/75 mt-0.5">National Institute of Standards and Technology, whose cybersecurity framework informs 7Qube Biz Solutions LLP&apos;s security posture.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">PII</dt>
                <dd className="text-foreground/75 mt-0.5">Personally Identifiable Information, meaning data that can identify an individual, which users are prohibited from submitting into the platform.</dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">TLS</dt>
                <dd className="text-foreground/75 mt-0.5">Transport Layer Security, a protocol for securing data transmission.</dd>
              </div>
            </dl>
          </section>

          {/* Section 7 */}
          <section className="border-t border-border pt-8">
            <h2 className="text-lg font-bold text-foreground mb-3">7. Interpretation Clause</h2>
            <p>
              This Glossary is provided for explanatory purposes only. In the event of any inconsistency between this Glossary and the main Terms of Use, Privacy Policy, or Legal Notice, the primary legal documents shall prevail.
            </p>
          </section>
        </div>
      </article>

      <Footer />
    </div>
  );
}
