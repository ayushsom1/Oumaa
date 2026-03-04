import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <article className="max-w-3xl mx-auto px-6 py-14 prose-neutral">
        <header className="text-center mb-12">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
            7Qube Biz Solutions LLP &mdash; Legal Notice, Privacy Policy &amp; Terms of Use
          </h1>
          <p className="mt-3 text-muted italic">
            (Effective Date: January 1, 2026)
          </p>
        </header>

        {/* Quick links to related docs */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          <Link
            href="/legal"
            className="text-xs px-4 py-1.5 rounded-full border border-border text-foreground/70 hover:bg-foreground/5 transition-colors"
          >
            Glossary of Terms
          </Link>
          <Link
            href="/confidentiality"
            className="text-xs px-4 py-1.5 rounded-full border border-border text-foreground/70 hover:bg-foreground/5 transition-colors"
          >
            Confidentiality &amp; DPA
          </Link>
        </div>

        <div className="space-y-10 text-sm sm:text-base leading-relaxed text-foreground/85">
          {/* Section 1 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">1 About 7Qube Biz Solutions</h2>
            <p>
              <strong>7Qube Biz Solutions LLP</strong> (&ldquo;7Qube,&rdquo; &ldquo;we,&rdquo; &ldquo;our,&rdquo; &ldquo;us&rdquo;) is an India-registered limited liability company that creates digital environments designed to enhance <strong>emotional intelligence, self-reflection, and interpersonal understanding</strong> through the use of <strong>conversational artificial intelligence</strong>. Our platform oumaa.com combines behavioral science, coaching frameworks, and adaptive dialogue systems to help users explore patterns of thought, emotion, and communication in a safe and reflective setting.
            </p>
            <p className="mt-3">
              OUMAA&apos;s environments&mdash;such as the <em>Me Room</em>, <em>Us Room</em>, and <em>Coach Room</em>&mdash;are <strong>educational and self-development tools</strong> intended to promote self-awareness, empathy, and mindful decision-making. They are <strong>not diagnostic or therapeutic programs</strong> and are <strong>not a substitute for professional psychological, medical, or clinical treatment</strong>. We do not provide crisis intervention, psychotherapy, or any licensed mental-health service.
            </p>
            <p className="mt-3">
              By using OUMAA, you acknowledge that your engagement is for <strong>personal learning, insight, or growth</strong>, and not for obtaining medical or therapeutic advice. Use of the platform signifies your understanding of, and agreement to, these Terms and Policies.
            </p>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">2 Information We Collect</h2>
            <p>
              We collect and process only the <strong>minimum information required</strong> to operate the 7Qube platform securely, improve its functionality, and maintain user trust. 7Qube does <strong>not</strong> engage in behavioral tracking, profiling, or targeted advertising.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm border border-border rounded-lg">
                <thead>
                  <tr className="bg-foreground/5">
                    <th className="text-left px-4 py-2.5 font-semibold border-b border-border">Category</th>
                    <th className="text-left px-4 py-2.5 font-semibold border-b border-border">Data Collected</th>
                    <th className="text-left px-4 py-2.5 font-semibold border-b border-border">Purpose of Collection</th>
                  </tr>
                </thead>
                <tbody className="text-foreground/75">
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Account Data</td>
                    <td className="px-4 py-2.5">Email address, phone number</td>
                    <td className="px-4 py-2.5">To create and authenticate your user account, communicate essential information (e.g., verification links, password resets, security notices), and provide updates strictly related to the operation of the platform.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Technical Data</td>
                    <td className="px-4 py-2.5">Session ID, browser type, operating system version, IP region (approximate, not full address)</td>
                    <td className="px-4 py-2.5">To ensure reliable service delivery, detect misuse or suspicious activity, manage server load, and improve user experience.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Usage Data (Limited)</td>
                    <td className="px-4 py-2.5">Interaction timestamps, general feature use (e.g., Room accessed, completion of onboarding)</td>
                    <td className="px-4 py-2.5">To evaluate platform performance, identify bugs, and enhance user flow without tracking personal behavior or preferences.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium">Support Data</td>
                    <td className="px-4 py-2.5">User-initiated messages sent to hello@oumaa.com</td>
                    <td className="px-4 py-2.5">To respond to technical queries or legal/data-protection requests. This information is stored only for as long as required to resolve the issue.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="mt-4">
              We do <strong>not</strong> collect or request your name, payment details, health records, biometric identifiers, or any <strong>sensitive personal data</strong> under applicable privacy laws.
            </p>
            <p className="mt-3">
              Chat inputs and AI interactions are processed <strong>transiently and anonymously</strong> to generate responses. They are <strong>not permanently stored, logged, or linked</strong> to your email address or any identifying information.
            </p>
            <p className="mt-3">
              We do not use third-party cookies or analytics tools for tracking individuals. Limited operational data may be processed by secure third-party cloud or AI infrastructure providers acting solely as <strong>data processors</strong>, bound by confidentiality and data-protection agreements.
            </p>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">3 How We Use Information</h2>
            <p>
              We use the limited information we collect solely to operate, secure, and improve the OUMAA platform in line with our mission of promoting self-reflection and emotional intelligence. We do <strong>not</strong> monetize, sell, rent, or trade user data.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm border border-border rounded-lg">
                <thead>
                  <tr className="bg-foreground/5">
                    <th className="text-left px-4 py-2.5 font-semibold border-b border-border">Purpose</th>
                    <th className="text-left px-4 py-2.5 font-semibold border-b border-border">Description of Use</th>
                  </tr>
                </thead>
                <tbody className="text-foreground/75">
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Account Management</td>
                    <td className="px-4 py-2.5">To authenticate logins, verify access, and maintain active user sessions. This ensures you can securely enter your Room and access saved preferences or progress.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Platform Operation</td>
                    <td className="px-4 py-2.5">To deliver stable and uninterrupted service, manage system performance, and prevent misuse, spam, or unauthorized access.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Communication</td>
                    <td className="px-4 py-2.5">To send essential administrative or security notifications such as login confirmations, updates to our Terms, or service disruptions. We do not send promotional or marketing emails unless you have explicitly opted in.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Service Improvement</td>
                    <td className="px-4 py-2.5">To analyze anonymized or aggregated usage patterns (e.g., feature engagement, crash logs) that help us identify bugs, optimize AI responsiveness, and enhance educational value. No personal identifiers are included in this process.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Legal &amp; Regulatory Compliance</td>
                    <td className="px-4 py-2.5">To comply with applicable international privacy, data-protection, and consumer-rights regulations, or to respond to lawful requests from courts or regulatory bodies.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium">Security &amp; Integrity</td>
                    <td className="px-4 py-2.5">To detect, investigate, and mitigate potential threats such as unauthorized access attempts, denial-of-service attacks, or fraudulent activity that could compromise platform integrity.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="mt-4">
              7Qube processes all information in accordance with <strong>privacy-by-design</strong> and <strong>data-minimization principles</strong>. Any data sharing with third-party infrastructure or AI service providers is limited to operational necessity, performed under <strong>confidentiality and data-processing agreements</strong> that restrict secondary use of your information.
            </p>
            <p className="mt-3">
              We do not make automated decisions that produce legal or significant personal effects, nor do we build behavioral or psychological profiles from your interactions. All AI responses are generated contextually and not retained beyond the duration of your session.
            </p>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">4 Data Storage &amp; Security</h2>
            <p>
              We take the confidentiality and protection of your data seriously. 7Qube employs <strong>industry-standard security measures</strong> to safeguard all information collected during your use of the platform. Our approach is guided by internationally recognized frameworks such as <strong>ISO/IEC 27001</strong>, <strong>NIST Cybersecurity Framework</strong>, and <strong>GDPR data-protection principles</strong>.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm border border-border rounded-lg">
                <thead>
                  <tr className="bg-foreground/5">
                    <th className="text-left px-4 py-2.5 font-semibold border-b border-border">Security Domain</th>
                    <th className="text-left px-4 py-2.5 font-semibold border-b border-border">Practices Implemented</th>
                  </tr>
                </thead>
                <tbody className="text-foreground/75">
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Data Hosting</td>
                    <td className="px-4 py-2.5">All data is stored on encrypted servers operated by reputable U.S. or E.U.&ndash;based infrastructure providers. These providers maintain strong physical, network, and administrative safeguards, including multi-factor authentication for system administrators.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Encryption</td>
                    <td className="px-4 py-2.5">Data in transit is protected using <strong>Transport Layer Security (TLS 1.2 or higher)</strong>, and data at rest is encrypted using <strong>AES-256-bit encryption</strong>, consistent with enterprise-grade security standards.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Access Controls</td>
                    <td className="px-4 py-2.5">Access to operational data is restricted to a minimal number of authorized 7Qube personnel who require such access to maintain the platform. All access is logged and periodically reviewed.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Anonymization</td>
                    <td className="px-4 py-2.5">Chat data is processed transiently, meaning it exists only during the active session. It is not permanently stored, indexed, or tied to your account email.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">System Monitoring</td>
                    <td className="px-4 py-2.5">We use automated alerts, firewalls, and intrusion-detection mechanisms to monitor system integrity and mitigate unauthorized attempts to access our servers.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Vendor Security</td>
                    <td className="px-4 py-2.5">Any third-party service provider acting as a data processor (e.g., cloud hosting or AI infrastructure partner) must comply with contractual data-protection obligations, including encryption, non-disclosure, and breach-notification protocols.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium">Incident Response</td>
                    <td className="px-4 py-2.5">In the unlikely event of a data breach, 7Qube will promptly investigate, take remedial action, and&mdash;where legally required&mdash;notify affected users and relevant authorities.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="mt-4">
              Despite these extensive safeguards, no online platform can guarantee absolute security. By using OUMAA, you acknowledge that while we take every reasonable step to protect your information, you engage with the platform <strong>at your own discretion and risk</strong>.
            </p>
          </section>

          {/* Section 5 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">5 Retention &amp; Deletion</h2>
            <p>
              7Qube adheres to a <strong>data-minimization and limited-retention policy</strong>, meaning we keep your information only for as long as it is required to operate the platform, comply with legal obligations, or resolve legitimate technical or support issues. Once data is no longer needed for these purposes, it is securely deleted or anonymized.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm border border-border rounded-lg">
                <thead>
                  <tr className="bg-foreground/5">
                    <th className="text-left px-4 py-2.5 font-semibold border-b border-border">Data Category</th>
                    <th className="text-left px-4 py-2.5 font-semibold border-b border-border">Retention Period</th>
                    <th className="text-left px-4 py-2.5 font-semibold border-b border-border">Deletion Method &amp; Notes</th>
                  </tr>
                </thead>
                <tbody className="text-foreground/75">
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Account Data (Email address, phone number)</td>
                    <td className="px-4 py-2.5">Retained for as long as your account remains active.</td>
                    <td className="px-4 py-2.5">Deleted from all systems when your account is closed or when you submit a verified deletion request. Deletion is permanent and irreversible.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Technical Data (Session ID, IP region, browser type)</td>
                    <td className="px-4 py-2.5">Automatically deleted or anonymized within 30&ndash;90 days.</td>
                    <td className="px-4 py-2.5">Logs are periodically purged to maintain security without storing identifiable data.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Support Correspondence</td>
                    <td className="px-4 py-2.5">Retained only while a support case or legal inquiry is active.</td>
                    <td className="px-4 py-2.5">Deleted immediately after issue resolution unless required by law to preserve records.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium">Aggregated Usage Data (non-personal)</td>
                    <td className="px-4 py-2.5">Retained indefinitely in anonymized form.</td>
                    <td className="px-4 py-2.5">Used for internal analytics and service improvements without any link to individual users.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="mt-4">
              Inactive accounts&mdash;those that have not been accessed for <strong>12 consecutive months</strong>&mdash;may be permanently deleted following a notification to the registered email address.
            </p>
            <p className="mt-3">
              You may <strong>request deletion of your account or associated data at any time</strong> by emailing <strong>hello@oumaa.com</strong>. Once verified, deletion requests are processed within <strong>30 calendar days</strong>.
            </p>
            <p className="mt-3">
              Upon deletion, your email and related identifiers are removed from active and backup systems, and any residual data is purged during the next scheduled backup cycle. Deleted data <strong>cannot be recovered</strong> once the process is completed.
            </p>
            <p className="mt-3">
              7Qube does not maintain &ldquo;shadow copies&rdquo; or archives of user conversations; AI interactions are processed transiently and are <strong>not stored</strong> beyond the active session.
            </p>
          </section>

          {/* Section 6 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">6 Your Rights</h2>
            <p>Depending on your location and applicable privacy laws, you may have specific rights regarding how your personal data is collected, used, and managed by 7Qube. We recognize and respect these rights and are committed to enabling you to exercise them easily and transparently.</p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm border border-border rounded-lg">
                <thead>
                  <tr className="bg-foreground/5">
                    <th className="text-left px-4 py-2.5 font-semibold border-b border-border">Right</th>
                    <th className="text-left px-4 py-2.5 font-semibold border-b border-border">Description</th>
                  </tr>
                </thead>
                <tbody className="text-foreground/75">
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Right to Access</td>
                    <td className="px-4 py-2.5">You may request confirmation of whether 7Qube processes your personal data and obtain a copy of such data in a commonly used electronic format.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Right to Correction (Rectification)</td>
                    <td className="px-4 py-2.5">You may request correction of inaccurate or incomplete personal information maintained in your account records.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Right to Deletion (&ldquo;Right to Be Forgotten&rdquo;)</td>
                    <td className="px-4 py-2.5">You may request the permanent deletion of your personal data, subject to legal or operational retention obligations (e.g., security, fraud prevention, or compliance with law). Once deleted, data cannot be recovered.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Right to Restrict Processing</td>
                    <td className="px-4 py-2.5">You may request temporary suspension of data processing while accuracy, legality, or necessity of continued use is under review.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Right to Data Portability</td>
                    <td className="px-4 py-2.5">Where technically feasible, you may request to receive your personal data in a structured, machine-readable format for transfer to another service.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Right to Object</td>
                    <td className="px-4 py-2.5">You may object to certain processing activities&mdash;such as analytics or communication&mdash;if you believe they infringe your privacy interests.</td>
                  </tr>
                  <tr className="border-b border-border/50">
                    <td className="px-4 py-2.5 font-medium">Right to Withdraw Consent</td>
                    <td className="px-4 py-2.5">If you have provided consent for optional processing (e.g., receiving updates), you may withdraw it at any time without affecting the lawfulness of prior processing.</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-2.5 font-medium">Right to Lodge a Complaint</td>
                    <td className="px-4 py-2.5">You have the right to file a complaint with your local data-protection authority if you believe your privacy rights have been violated. 7Qube encourages contacting us first so we can promptly address concerns.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="mt-4">
              <strong>How to Exercise Your Rights:</strong> Requests can be submitted to <strong>hello@oumaa.com</strong> with the subject line &ldquo;Data Rights Request.&rdquo; To protect your security and prevent unauthorized access, we will verify your identity before processing any request. This may involve confirming your registered email address or providing additional verification details.
            </p>
            <p className="mt-3">
              <strong>Response Timeline:</strong> We aim to respond to verified requests within <strong>90 calendar days</strong>, though complex or high-volume requests may take up to <strong>120 days</strong> as permitted by law. You will be notified if additional time is required.
            </p>
            <p className="mt-3">
              7Qube does not discriminate against users who exercise their data rights. Your access to educational or self-reflective features of the platform will not be restricted for exercising lawful privacy rights.
            </p>
          </section>

          {/* Section 7 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">7 Artificial Intelligence and User Content</h2>
            <p>
              OUMAA uses <strong>conversational artificial intelligence (AI)</strong> to facilitate reflective, emotionally intelligent interactions. Our AI technology generates responses based on contextual language patterns and is designed for <strong>self-development, educational, and awareness-building purposes</strong>&mdash;not as a substitute for professional judgment, medical advice, or therapy.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">7.1 Nature of AI-Generated Content</h3>
            <p>
              AI responses are generated algorithmically using trained language models that analyze text inputs to simulate natural conversation. While the system strives for accuracy, relevance, and empathy, it may occasionally produce <strong>inaccurate, incomplete, or misleading information</strong>. These responses do not represent factual statements, diagnoses, or professional opinions from 7Qube or its affiliates.
            </p>
            <p className="mt-3">You acknowledge that:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>AI-generated outputs are <strong>automated</strong>, not human-authored, and should be interpreted as <strong>informational or reflective prompts</strong>, not as factual guidance.</li>
              <li>7Qube makes <strong>no guarantees</strong> regarding the reliability, accuracy, or suitability of any AI-generated text.</li>
              <li>You are <strong>solely responsible</strong> for how you interpret, rely upon, or act on content generated during your sessions.</li>
            </ul>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">7.2 User Responsibility and Conduct</h3>
            <p>By using OUMAA, you agree not to:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>Input personally identifiable information (e.g., full name, address, phone number, or financial data).</li>
              <li>Share confidential or sensitive information about yourself or others, including medical or mental-health histories.</li>
              <li>Attempt to manipulate, re-engineer, or exploit the AI system in ways that may produce harmful or illegal content.</li>
            </ul>
            <p className="mt-3">
              7Qube encourages users to treat interactions as <strong>guided reflections</strong> rather than personalized advice. If you feel emotional distress or require medical or psychological support, please seek assistance from a <strong>qualified professional</strong> or, if you are in the U.S., contact the <strong>988 Suicide and Crisis Lifeline</strong>.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">7.3 Ownership and Licensing of User Content</h3>
            <p>
              You retain ownership of any original text, reflections, or written content you input into the platform. By submitting text to OUMAA, you grant 7Qube Biz Solutions LLP a <strong>limited, non-exclusive, revocable license</strong> to process and display that content solely for the purpose of delivering AI responses during your session.
            </p>
            <p className="mt-3">
              AI-generated outputs are considered <strong>derivative, non-personalized educational materials</strong>, and may be used anonymously and in aggregated form to improve OUMAA&apos;s training data, product development, and quality assurance&mdash;without linking to your email or identity.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">7.4 Ethical and Safety Oversight</h3>
            <p>7Qube is committed to <strong>responsible AI use</strong>. All AI operations follow internal ethical review guidelines ensuring:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>No predictive psychological profiling or emotion tracking.</li>
              <li>No decision-making with legal or health consequences.</li>
              <li>Continuous testing and filtering to prevent bias, hate speech, or misinformation.</li>
            </ul>
            <p className="mt-3">
              By engaging with OUMAA, you understand that <strong>AI interaction is experimental</strong> in nature and meant to support introspection, learning, and conversation&mdash;not to replace expert evaluation or human connection.
            </p>
          </section>

          {/* Section 8 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">8 Intellectual Property</h2>
            <p>
              All intellectual property associated with the 7Qube platform&mdash;including its design, structure, content, and technology&mdash;is the exclusive property of <strong>7Qube Biz Solutions LLP</strong> or its licensors. Use of the platform does not grant you ownership of any intellectual property rights in 7Qube&apos;s materials, software, or creative content.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">8.1 Ownership of Platform Materials</h3>
            <p>Unless otherwise stated, 7Qube retains full ownership of:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>All <strong>software code, algorithms, prompts, and conversational frameworks</strong> used to generate AI interactions.</li>
              <li>The <strong>design, layout, graphics, and user interface</strong> of the platform and its branded &ldquo;Rooms.&rdquo;</li>
              <li>All <strong>logos, trademarks, trade dress, taglines, and brand assets</strong>, including the &ldquo;OUMAA&rdquo; name and visual identity.</li>
              <li>All <strong>text, images, audio, or video content</strong> developed by or for 7Qube Biz Solutions LLP.</li>
            </ul>
            <p className="mt-3">
              You may access and use these materials solely for your personal, non-commercial engagement with the platform.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">8.2 User Content and Limited License</h3>
            <p>
              You retain ownership of your original written inputs (reflections, journal entries, or text responses) created through the 7Qube platform. However, by using the service, you grant 7Qube Biz Solutions LLP a <strong>limited, non-exclusive, royalty-free, and revocable license</strong> to:
            </p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>Process and display your text for the purpose of generating conversational responses;</li>
              <li>Use anonymized, aggregated excerpts to improve or audit system performance, provided no identifying information is included.</li>
            </ul>
            <p className="mt-3">
              This license terminates automatically when you delete your account or request erasure of your data.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">8.3 Restrictions on Use</h3>
            <p>You agree not to:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>Copy, reproduce, distribute, or publicly display any portion of the OUMAA platform or its content without express written permission.</li>
              <li>Modify, decompile, disassemble, or reverse engineer any software, model, or system used by OUMAA.</li>
              <li>Create derivative works or competing services based on OUMAA&apos;s content, AI models, or intellectual property.</li>
              <li>Use any automated tools (bots, scrapers, or crawlers) to extract data or reproduce platform content.</li>
            </ul>
            <p className="mt-3">
              Violation of these restrictions may result in suspension of access and legal action to protect 7Qube&apos;s proprietary rights.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">8.4 Trademarks and Third-Party Rights</h3>
            <p>
              &ldquo;OUMAA,&rdquo; its logo, and associated visual marks are <strong>registered or pending trademarks</strong> of 7Qube Biz Solutions LLP. All other names, logos, and brands that may appear on the platform are the property of their respective owners and are used solely for identification purposes.
            </p>
            <p className="mt-3">
              You may not use OUMAA&apos;s trademarks, branding, or likeness in any way that implies partnership, endorsement, or sponsorship without prior written consent from 7Qube Biz Solutions LLP.
            </p>
          </section>

          {/* Section 9 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">9 Limitation of Liability</h2>
            <p>
              7Qube Biz Solutions LLP provides its platform and AI-based tools on an <strong>&ldquo;as is&rdquo;</strong> and <strong>&ldquo;as available&rdquo;</strong> basis, without warranties of any kind&mdash;express, implied, or statutory. By using OUMAA, you acknowledge and agree that your engagement with the platform is voluntary, educational, and undertaken at your own discretion and risk.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">9.1 Scope of Limitation</h3>
            <p>To the fullest extent permitted by applicable law, 7Qube Biz Solutions LLP, its member, affiliates, contractors, officers, advisors, and licensors shall <strong>not be liable</strong> for any:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li><strong>Indirect, incidental, consequential, or punitive damages</strong>, including emotional distress, data loss, revenue loss, or business interruption, arising from use of the platform or inability to access it.</li>
              <li><strong>Reliance on AI-generated responses</strong>, interpretations, or insights, whether perceived as personal, emotional, or professional guidance.</li>
              <li><strong>Errors, inaccuracies, or omissions</strong> in AI outputs, even if 7Qube or its representatives have been advised of the possibility of such issues.</li>
              <li><strong>Acts or omissions by third-party vendors</strong>, cloud hosts, or data processors that operate under independent infrastructure agreements.</li>
            </ul>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">9.2 Maximum Liability</h3>
            <p>In any case, 7Qube Biz Solutions LLP&apos;s total cumulative liability&mdash;whether in contract, tort, negligence, or otherwise&mdash;shall be limited to the lesser of:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li><strong>USD 100</strong> (one hundred U.S. dollars), or</li>
              <li>The <strong>amount you paid</strong> (if any) to use the platform in the twelve (12) months preceding the event giving rise to the claim.</li>
            </ul>
            <p className="mt-3">
              This limitation applies collectively to all claims made against 7Qube Biz Solutions LLP and its member, regardless of the number or nature of claims.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">9.3 No Assumed Duty of Care</h3>
            <p>
              7Qube does not assume a duty of care toward any user. The platform is <strong>not designed for diagnosis, treatment, or crisis management</strong>, and should never replace consultation with a qualified healthcare or mental health professional.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">9.4 Jurisdictional Exceptions</h3>
            <p>
              Some jurisdictions do not allow exclusion of certain warranties or limitation of liability for incidental or consequential damages. In such cases, 7Qube Biz Solutions LLP&apos;s liability shall be limited to the <strong>maximum extent permitted by applicable law</strong>, and specific consumer protections may apply depending on your region.
            </p>
            <p className="mt-3">
              By continuing to use OUMAA, you expressly waive the right to claim damages beyond these limits and acknowledge that the platform&apos;s purpose is educational and reflective&mdash;not clinical or advisory.
            </p>
          </section>

          {/* Section 10 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">10 No Professional Relationship</h2>
            <p>
              7Qube Biz Solutions LLP and its platform, including all &ldquo;Rooms&rdquo; (such as the <em>Me Room</em>, <em>Us Room</em>, <em>Coach Room</em>, and <em>We Room</em>), are designed to facilitate <strong>self-reflection, learning, and emotional awareness</strong>, not to diagnose, treat, or provide professional care.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">10.1 Educational and Reflective Purpose Only</h3>
            <p>
              The OUMAA platform offers tools, exercises, and AI-guided conversations to promote emotional intelligence, interpersonal understanding, and personal growth. All information and responses generated through the platform are intended for <strong>educational and self-developmental use only</strong>. They do <strong>not</strong> constitute:
            </p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>Medical, psychiatric, or psychological advice,</li>
              <li>Counseling or psychotherapy,</li>
              <li>Coaching or mentoring delivered by a licensed or certified professional, or</li>
              <li>Any clinical evaluation, treatment, or intervention.</li>
            </ul>
            <p className="mt-3">
              Use of the platform does not create a <strong>therapist&ndash;patient</strong>, <strong>coach&ndash;client</strong>, or any other legally recognized professional relationship between you and 7Qube Biz Solutions LLP or its representatives.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">10.2 User Responsibility</h3>
            <p>
              You are solely responsible for evaluating and applying any insights gained from your interactions with OUMAA. The platform should be viewed as a <strong>supportive reflective environment</strong>, not a replacement for professional guidance or medical supervision.
            </p>
            <p className="mt-3">
              If you experience emotional distress, crisis, or symptoms of mental illness, we urge you to <strong>seek immediate professional help</strong>.
            </p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>In the <strong>United States</strong>, contact the <strong>988 Suicide &amp; Crisis Lifeline</strong> (available 24/7).</li>
              <li>Outside the U.S., contact your local emergency number or mental-health helpline.</li>
            </ul>
            <p className="mt-3">
              OUMAA does not provide crisis counseling and cannot guarantee real-time or emergency response.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">10.3 No Endorsement or Certification</h3>
            <p>
              References to wellness, psychology, or emotional literacy within the platform do not imply endorsement by any medical authority, therapist, or regulatory body. Any contributors, advisors, or collaborators associated with 7Qube do so in an <strong>educational or creative capacity</strong>, not as clinical providers.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">10.4 Your Agreement</h3>
            <p>By using OUMAA, you acknowledge that:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>You understand the platform&apos;s purpose is <strong>educational and self-reflective</strong>, not therapeutic or diagnostic.</li>
              <li>You will not rely on any AI-generated or human-curated response as medical, legal, or psychological advice.</li>
              <li>You accept full responsibility for your decisions, reflections, and actions arising from your use of the platform.</li>
            </ul>
          </section>

          {/* Section 11 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">11 User Conduct</h2>
            <p>
              By accessing and using the OUMAA platform, you agree to engage in a manner consistent with our mission of fostering emotional intelligence, empathy, and responsible digital interaction. You also agree to comply with all applicable laws, these Terms, and the community standards set forth below.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">11.1 Expected Conduct</h3>
            <p>OUMAA is designed as a reflective and emotionally safe environment. Users are expected to:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>Interact respectfully with the AI and with any community or support features, if applicable.</li>
              <li>Use the platform for <strong>personal education, introspection, or professional learning</strong>&mdash;not for exploitation or harm.</li>
              <li>Protect their own privacy by avoiding submission of sensitive personal or third-party information.</li>
              <li>Report any misuse, technical vulnerability, or inappropriate content to support@oumaa.com promptly.</li>
            </ul>
            <p className="mt-3">
              Respectful, ethical engagement ensures OUMAA remains a constructive digital space that promotes awareness and well-being for all users.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">11.2 Prohibited Uses</h3>
            <p>You agree <strong>not to use OUMAA</strong> for any unlawful, unethical, or disruptive purpose, including but not limited to:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li><strong>Harassment or Harm:</strong> Uploading or transmitting any content that is abusive, defamatory, threatening, discriminatory, or intended to cause emotional or physical harm to others.</li>
              <li><strong>Impersonation or Misrepresentation:</strong> Misleading others by falsely claiming an identity, role, or professional qualification.</li>
              <li><strong>Illegal or Unauthorized Activity:</strong> Using the platform to violate intellectual property rights, solicit illegal actions, or promote fraudulent behavior.</li>
              <li><strong>System Interference:</strong> Attempting to hack, probe, disrupt, or overload the platform&apos;s infrastructure, or to bypass authentication or security mechanisms.</li>
              <li><strong>Reverse Engineering:</strong> Copying, modifying, or analyzing any portion of OUMAA&apos;s source code, AI model, or proprietary framework.</li>
              <li><strong>Commercial Exploitation:</strong> Using OUMAA for advertising, data scraping, or competitive research without written authorization.</li>
              <li><strong>Automated Access:</strong> Employing bots, crawlers, or scripts to interact with the platform beyond ordinary human use.</li>
              <li><strong>Malware or Exploits:</strong> Uploading files or links containing viruses, worms, or malicious code intended to damage or access system resources.</li>
            </ul>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">11.3 Account Suspension and Termination</h3>
            <p>
              7Qube reserves the right to <strong>suspend or terminate</strong> access immediately&mdash;without prior notice&mdash;if we reasonably believe a user has:
            </p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>Violated these Terms or applicable law,</li>
              <li>Compromised platform integrity or security, or</li>
              <li>Engaged in conduct contrary to OUMAA&apos;s purpose or community ethics.</li>
            </ul>
            <p className="mt-3">
              Termination of an account includes removal of access and permanent deletion of associated data in accordance with Section 5 (Retention &amp; Deletion).
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">11.4 Reporting and Cooperation</h3>
            <p>
              If you witness or experience conduct that violates these terms, please contact <strong>hello@oumaa.com</strong> with details. 7Qube Biz Solutions LLP may cooperate with law enforcement or regulatory authorities if required by law to investigate misuse or harmful activity.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">11.5 No Waiver of Rights</h3>
            <p>
              Failure by 7Qube Biz Solutions LLP to enforce any part of this section does not constitute a waiver of its rights to act in future instances of noncompliance.
            </p>
          </section>

          {/* Section 12 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">12 Governing Law &amp; Dispute Resolution</h2>
            <p>
              This Policy and all matters relating to your use of the OUMAA platform shall be governed by and construed in accordance with the <strong>laws of the State of Hyderabad, India</strong>, without regard to its conflict-of-law provisions or the laws of your state or country of residence.
            </p>
            <p className="mt-3">
              By accessing or using OUMAA, you agree that any claim, dispute, or controversy arising out of or relating to your use of the platform or these Terms shall be resolved exclusively through <strong>binding arbitration</strong>, as described below.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">12.1 Agreement to Arbitration</h3>
            <p>
              You and 7Qube Biz Solutions LLP agree that all disputes&mdash;including those relating to interpretation, validity, breach, or termination of these Terms&mdash;shall be submitted to <strong>final and binding arbitration</strong> under the rules of the <strong>Indian Council of Arbitration (ICA)</strong> or a comparable arbitration body mutually agreed upon by both parties.
            </p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>The <strong>seat of arbitration</strong> shall be <strong>Hyderabad, Telangana, India</strong>.</li>
              <li>Proceedings shall be conducted in <strong>English</strong>.</li>
              <li>The arbitration shall be conducted by a <strong>single neutral arbitrator</strong> experienced in commercial and technology law.</li>
              <li>Each party shall bear its own legal fees and costs unless otherwise awarded by the arbitrator under applicable rules.</li>
            </ul>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">12.2 No Class or Representative Actions</h3>
            <p>To the maximum extent permitted by law, you agree that:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>Disputes will be resolved <strong>only on an individual basis</strong>, and not as part of a <strong>class, collective, or representative action</strong>.</li>
              <li>You waive any right to participate in a class action lawsuit or class-wide arbitration.</li>
              <li>The arbitrator shall have no authority to consolidate claims or preside over any representative proceeding.</li>
            </ul>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">12.3 Small Claims Exception</h3>
            <p>
              Either party may bring an individual claim in a <strong>small claims court</strong> of competent jurisdiction in Hyderabad if the claim qualifies and remains within the monetary limits of that court.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">12.4 Injunctive or Equitable Relief</h3>
            <p>
              7Qube retains the right to seek <strong>temporary or preliminary injunctive relief</strong> in any court of competent jurisdiction to prevent misuse of its intellectual property, trade secrets, or confidential information prior to or during arbitration.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">12.5 Waiver of Jury Trial</h3>
            <p>
              You expressly <strong>waive the right to a trial by jury</strong> for any dispute related to the use of the platform or these Terms, to the fullest extent permitted by law.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">12.6 Severability</h3>
            <p>
              If any provision of this arbitration agreement is found unenforceable, the remaining provisions shall remain in full force and effect. In such case, both parties agree to replace the invalid portion with a lawful equivalent that most closely reflects the original intent.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">12.7 Good-Faith Resolution</h3>
            <p>
              Before initiating arbitration, both parties agree to attempt <strong>informal resolution</strong> in good faith by contacting <strong>hello@oumaa.com</strong> and allowing at least <strong>30 calendar days</strong> for discussion or mediation.
            </p>
          </section>

          {/* Section 13 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">13 Indemnification</h2>
            <p>
              By using the OUMAA platform, you agree to defend, indemnify, and hold harmless <strong>7Qube Biz Solutions LLP</strong>, its member, affiliates, officers, advisors, contractors, licensors, and agents (collectively, the &ldquo;Indemnified Parties&rdquo;) from and against any and all <strong>claims, liabilities, damages, losses, costs, or expenses</strong>, including reasonable attorneys&apos; fees, arising directly or indirectly from:
            </p>
            <ol className="mt-2 space-y-2 list-decimal list-inside text-foreground/75">
              <li><strong>Your use or misuse of the platform</strong>, including but not limited to any data, content, or material you submit, share, or generate;</li>
              <li><strong>Your violation of these Terms</strong>, the Privacy Policy, or any applicable law, regulation, or third-party right;</li>
              <li><strong>Your reliance on or interpretation of AI-generated responses</strong>, including decisions, actions, or communications made as a result;</li>
              <li><strong>Unauthorized access or use</strong> of your account or credentials caused by your failure to maintain their confidentiality;</li>
              <li><strong>Content or conduct</strong> that results in harm, defamation, intellectual property infringement, or violation of another&apos;s privacy or rights; or</li>
              <li><strong>Disputes</strong> arising from third-party interactions or claims relating to your activity on the platform.</li>
            </ol>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">13.1 Scope of Your Obligations</h3>
            <p>You agree that this indemnification covers:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>All legal fees, arbitration costs, settlements, and judgments incurred by 7Qube Biz Solutions LLP as a result of defending against such claims; and</li>
              <li>Any losses arising from technical disruption, reputational damage, or data exposure caused by your intentional or negligent acts.</li>
            </ul>
            <p className="mt-3">
              7Qube reserves the right, at its sole discretion, to assume the <strong>exclusive defense and control</strong> of any matter subject to indemnification. In such cases, you agree to <strong>cooperate fully</strong> with 7Qube&apos;s defense, including providing requested documents, testimony, or clarification.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">13.2 Limitation of User Claims</h3>
            <p>
              You agree not to pursue any claims against 7Qube Biz Solutions LLP, its member, or affiliates for damages or losses exceeding the liability limits defined in the appropriate <strong>Section on Limitation of Liability</strong>. This indemnification obligation will <strong>survive termination or deactivation</strong> of your account and continue to apply after your use of the platform ends.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">13.3 Third-Party Involvement</h3>
            <p>
              If a third-party service (such as a cloud host, integration API, or AI processor) is involved in a claim related to your activity on OUMAA, you agree that your indemnity extends to cover such entities to the extent required by their contractual role with 7Qube Biz Solutions LLP.
            </p>
          </section>

          {/* Section 14 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">14 Changes to This Policy</h2>
            <p>
              7Qube Biz Solutions LLP may update, revise, or amend these Terms of Use and Privacy Policy from time to time to reflect changes in our business operations, technology, applicable laws, or best practices in data protection and responsible AI use.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">14.1 Notice of Changes</h3>
            <p>When material changes are made to this Policy, 7Qube will:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>Update the <strong>&ldquo;Effective Date&rdquo;</strong> at the top of the document;</li>
              <li>Publish the revised version at www.oumaa.com/legal; and</li>
              <li>When legally required or deemed appropriate, notify registered users by email at least <strong>seven (7) days prior</strong> to the effective date of the update.</li>
            </ul>
            <p className="mt-3">
              Minor updates (such as typographical corrections, clarifications, or non-material adjustments) may be implemented without prior notice but will still be reflected in the revision date.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">14.2 User Responsibility</h3>
            <p>
              It is your responsibility to review this Policy periodically to stay informed about any updates. Continued use of the platform after an update constitutes your <strong>binding acceptance</strong> of the revised Terms and Policies.
            </p>
            <p className="mt-3">
              If you do not agree with the updated version, you must discontinue using the platform and, if desired, request account deletion in accordance with Section 5 (Retention &amp; Deletion).
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">14.3 Legal Effect of Revisions</h3>
            <p>
              All changes are effective as of the &ldquo;Effective Date&rdquo; stated in the Policy. No oral or informal communications from 7Qube representatives modify or supersede the published version of these Terms.
            </p>

            <h3 className="text-base font-bold text-foreground mt-5 mb-2">14.4 Archival and Transparency</h3>
            <p>
              For transparency and compliance purposes, 7Qube retains prior versions of its Terms and Privacy Policy for at least <strong>two (2) years</strong>. Archived versions are available upon request by emailing hello@oumaa.com.
            </p>
          </section>

          {/* Section 15 */}
          <section>
            <h2 className="text-xl font-bold text-foreground mb-3">15 Contact Information</h2>
            <p>
              If you have any questions, concerns, or requests regarding these Terms of Use, Privacy Policy, or any other aspect of OUMAA&apos;s operations, please contact us using the details below.
            </p>
            <div className="mt-3 text-foreground/75 space-y-1">
              <p><strong>7Qube Biz Solutions LLP</strong></p>
              <p>3-6-190/A/502, Himayatnagar, Hyderabad &ndash; 29, Telangana, India</p>
              <p>Email: <strong>hello@oumaa.com</strong></p>
              <p>Website: www.oumaa.com</p>
            </div>
            <p className="mt-4">Our legal and compliance teams are available to address matters related to:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>Data privacy and user rights requests (see Section 6);</li>
              <li>Security and compliance inquiries;</li>
              <li>Intellectual property, partnership, or licensing discussions; and</li>
              <li>Reporting violations, misuse, or ethical concerns regarding AI operations.</li>
            </ul>
            <p className="mt-3">
              For urgent issues involving potential misuse, breach of security, or legal notification, please include <strong>&ldquo;Attention: Legal Department&rdquo;</strong> in the subject line of your email.
            </p>
          </section>

          {/* Closing */}
          <section className="border-t border-border pt-8">
            <h2 className="text-lg font-bold text-foreground mb-3">Commitment to Privacy and Ethical Innovation</h2>
            <p>
              At 7Qube Biz Solutions LLP, we believe that emotional intelligence and technology can coexist responsibly. Our mission is to create digital environments that <strong>enhance human awareness rather than exploit it</strong>&mdash;protecting the dignity, privacy, and autonomy of every user.
            </p>
            <p className="mt-3">We are committed to:</p>
            <ul className="mt-2 space-y-2 list-disc list-inside text-foreground/75">
              <li>Upholding <strong>data minimization and transparency</strong> in all operations;</li>
              <li>Maintaining <strong>strict ethical standards</strong> in the design and deployment of AI;</li>
              <li>Ensuring <strong>ongoing compliance</strong> with Indian and international privacy laws; and</li>
              <li>Continuously improving our systems in response to user feedback and evolving legal norms.</li>
            </ul>
            <p className="mt-3">
              By engaging with OUMAA, you join a community that values reflection, respect, and responsible innovation.
            </p>
          </section>
        </div>
      </article>

      <Footer />
    </div>
  );
}
