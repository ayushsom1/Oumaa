import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function ConfidentialityPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <article className="max-w-3xl mx-auto px-6 py-14 prose-neutral">
        <header className="text-center mb-12">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
            Confidentiality &amp; Data Protection Agreement (DPA)
          </h1>
          <p className="mt-2 text-muted italic">
            7Qube Biz Solutions LLP (OUMAA.com)
          </p>
          <p className="text-muted italic text-sm">
            Effective Date: January 1, 2026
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
            href="/legal"
            className="text-xs px-4 py-1.5 rounded-full border border-border text-foreground/70 hover:bg-foreground/5 transition-colors"
          >
            Glossary of Terms
          </Link>
        </div>

        <p className="text-sm text-foreground/75 leading-relaxed mb-10">
          This Confidentiality and Data Protection Agreement (&ldquo;Agreement&rdquo;) forms part of 7Qube Biz Solutions LLP&apos;s Legal Notice, Privacy Policy &amp; Terms of Use. It governs how 7Qube Biz Solutions LLP (&ldquo;7Qube,&rdquo; &ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) collects, stores, protects, and processes your personal data&mdash;including your <strong>email address</strong> and <strong>phone number</strong>&mdash;and how we use secure third-party vendors to support platform operations.
        </p>

        <div className="space-y-10 text-sm sm:text-base leading-relaxed text-foreground/85">
          {/* Section 1 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">1. Purpose of This Agreement</h2>
            <p>
              This Agreement describes how 7Qube protects confidential information and ensures that all user data is handled securely, ethically, and in compliance with applicable privacy laws.
            </p>
            <p className="mt-3">
              This Agreement supplements the privacy commitments already outlined in the primary Legal Notice &amp; Privacy Policy.
            </p>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">2. Personal Data We Collect</h2>
            <p>
              To operate 7Qube&apos;s conversational AI platform, we collect only the <strong>minimum information required</strong>, including:
            </p>
            <ul className="mt-3 space-y-2 list-disc list-inside text-foreground/75">
              <li><strong>Email address</strong> (mandatory)</li>
              <li><strong>Phone number</strong> (optional unless required for security verification)</li>
              <li>Technical data such as device type, session ID, approximate IP region</li>
              <li>Limited platform usage data necessary for performance and safety</li>
            </ul>
            <p className="mt-3">
              Chat data is processed transiently and is <strong>not stored or permanently linked</strong> to your email or phone number.
            </p>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">3. Confidentiality of User Information</h2>
            <p>7Qube treats all personal data as strictly confidential. We commit that:</p>
            <ol className="mt-3 space-y-2 list-decimal list-inside text-foreground/75">
              <li>We <strong>do not sell, trade, or rent</strong> your personal information.</li>
              <li>We <strong>do not store conversations</strong> permanently; processing is session-based and anonymous.</li>
              <li>Your email and phone number are <strong>never shared</strong> with advertisers, external marketers, or analytics companies.</li>
              <li>Access to user information is restricted to authorized personnel only and monitored through logged access controls.</li>
            </ol>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">4. Use of Third-Party Vendors</h2>
            <p>
              To provide secure and reliable services, 7Qube uses <strong>vetted third-party service providers</strong> for:
            </p>
            <ul className="mt-3 space-y-2 list-disc list-inside text-foreground/75">
              <li><strong>AI conversational processing</strong></li>
              <li><strong>Cloud hosting and encrypted data storage</strong></li>
              <li><strong>Email delivery</strong> (verification emails, login notices, account notifications)</li>
              <li><strong>Phone number protection and optional SMS-based authentication</strong></li>
            </ul>
            <p className="mt-3">
              All third-party vendors act strictly as <strong>data processors</strong>, not data controllers. Each vendor is bound by:
            </p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>Legally enforceable confidentiality obligations</li>
              <li>Data-processing agreements requiring encryption, restricted access, and breach-notification procedures</li>
              <li>Prohibitions on using your data for advertising, profiling, or independent purposes</li>
            </ul>
            <p className="mt-3">
              7Qube ensures its third-party vendors comply with internationally recognized frameworks such as <strong>ISO/IEC 27001</strong> and <strong>NIST Cybersecurity Framework</strong> requirements for data protection.
            </p>
          </section>

          {/* Section 5 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">5. How Your Email &amp; Phone Number Are Used</h2>
            <p>Your email and phone number may be used <strong>solely</strong> for:</p>
            <ul className="mt-3 space-y-2 list-disc list-inside text-foreground/75">
              <li>Account creation and login authentication</li>
              <li>Security alerts, password resets, and identity verification</li>
              <li>Platform-related notifications or legal updates</li>
              <li>(Optional) Two-factor authentication (2FA)</li>
            </ul>
            <p className="mt-3">7Qube does <strong>not</strong> use your email or phone for:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>Promotional messaging without your consent</li>
              <li>Targeted advertising</li>
              <li>Behavioral profiling</li>
            </ul>
          </section>

          {/* Section 6 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">6. Security Measures</h2>
            <p>7Qube applies multiple layers of protection, including:</p>
            <ul className="mt-3 space-y-2 list-disc list-inside text-foreground/75">
              <li><strong>TLS encryption</strong> for all data in transit</li>
              <li><strong>AES-256 encryption</strong> for all data at rest</li>
              <li>Strict access controls and administrator MFA</li>
              <li>Intrusion-detection and system-monitoring tools</li>
              <li>Vendor-level encryption and compliance reviews</li>
            </ul>
            <p className="mt-3">
              Despite these safeguards, no online service can offer absolute security. Users engage with 7Qube at their own discretion and risk.
            </p>
          </section>

          {/* Section 7 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">7. Data Retention &amp; Deletion</h2>
            <ul className="space-y-2 list-disc list-inside text-foreground/75">
              <li>Email and phone information are retained only while your account is active.</li>
              <li>Upon account deletion, all identifiers are permanently erased from active and backup systems within the scheduled purge cycle.</li>
              <li>Technical logs are anonymized after 30&ndash;90 days.</li>
            </ul>
            <p className="mt-3">
              You may request deletion anytime at <strong>hello@oumaa.com</strong>.
            </p>
          </section>

          {/* Section 8 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">8. User Rights</h2>
            <p>Depending on applicable laws, you have the right to:</p>
            <ul className="mt-3 space-y-2 list-disc list-inside text-foreground/75">
              <li>Access your data</li>
              <li>Request correction</li>
              <li>Request deletion (&ldquo;Right to be Forgotten&rdquo;)</li>
              <li>Restrict or object to certain processing activities</li>
              <li>Request data portability</li>
              <li>Withdraw consent</li>
              <li>File a privacy complaint with your regional authority</li>
            </ul>
          </section>

          {/* Section 9 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">9. Confidentiality Obligations of 7Qube Personnel</h2>
            <p>All 7Qube staff with approved access to limited operational data are required to:</p>
            <ul className="mt-3 space-y-2 list-disc list-inside text-foreground/75">
              <li>Sign confidentiality and non-disclosure agreements</li>
              <li>Undergo periodic security and compliance training</li>
              <li>Access data only as needed for platform maintenance or support</li>
              <li>Follow strict internal protocols to prevent misuse or unauthorized disclosure</li>
            </ul>
          </section>

          {/* Section 10 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">10. Third-Party Confidentiality Requirements</h2>
            <p>All 7Qube vendors must:</p>
            <ul className="mt-3 space-y-2 list-disc list-inside text-foreground/75">
              <li>Use your data <strong>only</strong> for performing services requested by 7Qube</li>
              <li>Maintain technical and organizational security controls</li>
              <li>Never move or process data without authorization</li>
              <li>Notify 7Qube of any actual or suspected breach without undue delay</li>
              <li>Delete or anonymize data upon contract termination</li>
            </ul>
          </section>

          {/* Section 11 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">11. Breach Notification</h2>
            <p>In the unlikely event of a data breach affecting your email, phone number, or technical identifiers:</p>
            <ul className="mt-3 space-y-2 list-disc list-inside text-foreground/75">
              <li>7Qube will promptly investigate</li>
              <li>Take corrective action</li>
              <li>Notify affected users and legal authorities where required</li>
            </ul>
          </section>

          {/* Section 12 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">12. Updates to This Agreement</h2>
            <p>
              7Qube may revise this Agreement to reflect regulatory changes, vendor changes, or enhanced security practices.
            </p>
            <p className="mt-3">
              Users will be notified by email of material updates at least <strong>seven (7) days</strong> in advance.
            </p>
          </section>

          {/* Section 13 */}
          <section className="border-t border-border pt-8">
            <h2 className="text-xl font-bold text-foreground mb-3">13. Contact Information</h2>
            <p>For questions, privacy rights requests, or confidentiality concerns:</p>
            <div className="mt-3 text-foreground/75 space-y-1">
              <p><strong>7Qube Biz Solutions LLP</strong></p>
              <p>3-6-190/A/502, Himayatnagar, Hyderabad &ndash; 29, Telangana, India</p>
              <p>Email: <strong>hello@oumaa.com</strong></p>
              <p>Website: www.oumaa.com</p>
            </div>
          </section>
        </div>
      </article>

      <Footer />
    </div>
  );
}
