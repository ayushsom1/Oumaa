import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function TeamPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Intro */}
      <section className="max-w-4xl mx-auto px-6 pt-10 pb-6">
        <div className="space-y-5 text-sm text-foreground/80 leading-relaxed">
          <p>
            Built by a founder-led team, supported by experienced advisors and
            early supporters. OUMAA is guided by a collective of advisors and
            mentors who bring depth, judgment, and cross-disciplinary perspective
            to the platform.
          </p>

          <p>
            Together, they support OUMAA&apos;s commitment to human-centered
            design, responsible technology use, and thoughtful decision-making.
            Advisors contribute systems-level insight across public health,
            policy, governance, psychology, and ethics, helping shape long-term
            direction and institutional integrity. Mentors complement this by
            offering hands-on guidance in technology, research, strategy, and
            leadership, ensuring ideas translate into practical and scalable
            outcomes.
          </p>

          <p>
            This combined stewardship allows us to remain reflective rather than
            reactive, evidence-informed rather than trend-led, and grounded in
            trust, clarity, and responsibility as it evolves.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="text-center px-6 pb-10">
        <p className="font-serif text-xl sm:text-2xl text-muted mb-8 max-w-3xl mx-auto">
          Explore advisory, research collaboration, or organizational
          partnerships.
        </p>

        <Link
          href="/contact"
          className="inline-flex items-center justify-center px-10 py-3 rounded-full
                     bg-foreground text-primary-foreground text-sm tracking-widest uppercase
                     hover:bg-foreground/90 transition-all duration-300"
        >
          Collaborate with us
        </Link>
      </section>

      {/* Logo */}
      <section className="text-center px-6 pb-16 pt-4">
        <Image
          src="/images/logo.png"
          alt="OUMAA"
          width={120}
          height={120}
          className="rounded-full mx-auto"
        />
      </section>

      {/* ════════════════════════════════════════════
          FOUNDER
         ════════════════════════════════════════════ */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="text-center">
          <div className="relative w-full max-w-2xl mx-auto aspect-[4/3] rounded-xl overflow-hidden mb-8">
            <Image
              src="/images/sushila teams.png"
              alt="Sushila Tiwari"
              fill
              className="object-cover object-top"
            />
          </div>

          <h2 className="font-serif text-2xl sm:text-3xl text-foreground mb-1">
            SUSHILA TIWARI <span className="font-normal">– Founder</span>
          </h2>

          <div className="max-w-3xl mx-auto mt-5 space-y-4 text-sm text-foreground/75 leading-relaxed">
            <p>
              Sushila Tiwari is a founder, strategist, and systems thinker with
              over two decades of experience across advertising, manufacturing,
              retail, and digital transformation. Her career has been shaped by
              building businesses in complex, high-pressure environments where
              judgment, accountability, and human consequences matter as much as
              outcomes.
            </p>

            <p>
              She has co-founded early-stage ventures in India, including{" "}
              <strong className="text-foreground">The Football Faktory</strong>,
              and led the India market entry for{" "}
              <strong className="text-foreground">Parfait Lingerie, USA</strong>{" "}
              working at the intersection of growth, governance, and trust. Over
              time, her work expanded into public health and policy research,
              with contributions published by Oxford University Press, the Indian
              Journal of Medical Research, and BMJ Global Health, bringing rigor
              and public accountability into her thinking.
            </p>

            <p>
              With an MBA in Finance, ongoing Masters&apos; training in
              Cybersecurity, and certifications including PMP®, CISA®, and
              Security+, she brings structure to ambiguity and empathy to
              decision-making. Her guiding belief is simple:
              <br />
              <em className="text-foreground">
                When reason meets empathy, innovation becomes wisdom.
              </em>
            </p>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          ADVISORS — 2-column grid
         ════════════════════════════════════════════ */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Shambhu Prasad Acharya */}
          <div>
            <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden mb-5">
              <Image
                src="/images/shambhu teams.png"
                alt="Shambhu Prasad Acharya"
                fill
                className="object-cover object-top"
              />
            </div>

            <h3 className="font-bold text-foreground text-base uppercase tracking-wide mb-1">
              Shambhu Prasad Acharya
            </h3>
            <p className="font-bold text-foreground text-base mb-4">Advisor</p>

            <div className="space-y-3 text-sm text-foreground/70 leading-relaxed">
              <p>
                A senior global public health leader with over three decades of
                experience across international organizations, multilateral
                institutions, and academic settings worldwide, Dr. Acharya holds
                a PhD in Public Health from the University of North Carolina at
                Chapel Hill, along with postgraduate training in sociology and
                public finance, reflecting a strong interdisciplinary foundation.
              </p>

              <p>
                He has served in multiple senior leadership roles within global
                health institutions, contributing to country strategy, health
                systems strengthening, and multilateral collaboration.
              </p>

              <p>
                His work has included advising governments and international
                bodies on health policy reform, pandemic preparedness and
                response, and sustainable health financing. His career reflects a
                sustained commitment to systems thinking, equity, and
                evidence-informed decision-making in public health.
              </p>
            </div>
          </div>

          {/* Prof. Dileep Mavalankar */}
          <div>
            <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden mb-5">
              <Image
                src="/images/dileep teams.png"
                alt="Prof. Dileep Mavalankar"
                fill
                className="object-cover object-top"
              />
            </div>

            <h3 className="font-bold text-foreground text-base uppercase tracking-wide mb-1">
              Prof. Dileep Mavalankar
            </h3>
            <p className="font-bold text-foreground text-base mb-4">Advisor</p>

            <div className="space-y-3 text-sm text-foreground/70 leading-relaxed">
              <p>
                An internationally recognized public health expert and former
                Director of the Indian Institute of Public Health Gandhinagar,
                Prof Mavalankar holds medical and public health degrees from
                Gujarat University and Johns Hopkins University and has held
                academic and research positions at institutions including IIM
                Ahmedabad, Columbia University, and the U.S. National Institutes
                of Health.
              </p>

              <p>
                He has advised the Governments of India and Gujarat on national
                health missions, maternal health policy, and COVID-19 response,
                and is listed among the world&apos;s top 2% public health
                scientists by Stanford University.
              </p>

              <p>
                His current work includes advisory engagements with international
                bodies on climate change and heat-related health risks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          RICHARD SLOANE — image left, text right
         ════════════════════════════════════════════ */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden">
            <Image
              src="/images/richard teams.png"
              alt="Richard Sloane"
              fill
              className="object-cover object-top"
            />
          </div>

          <div>
            <h3 className="font-bold text-foreground text-base uppercase tracking-wide mb-1">
              Richard Sloane
            </h3>
            <p className="font-bold text-foreground text-base mb-4">
              Advisor, Legal Strategy, Governance &amp; Ethics
            </p>

            <div className="space-y-3 text-sm text-foreground/70 leading-relaxed">
              <p>
                An experienced attorney and mediator with more than two decades
                of practice across employment law, civil rights, and
                organizational governance, Mr. Sloane holds a Juris Doctor
                degree and an MBA, combining legal expertise with business and
                operational insight. His career includes roles in private
                practice, senior leadership positions within a large nonprofit
                organization, and extensive experience advising organizations of
                varied size and complexity. He is also a seasoned mediator,
                having successfully resolved hundreds of sensitive disputes.
              </p>

              <p>
                In his advisory role, he supports OUMAA on governance
                frameworks, ethical decision-making, risk awareness, and
                responsible growth, helping ensure that systems, policies, and
                practices remain fair, resilient, and aligned with long-term
                trust.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════
          GREGORY FOSTER — text left, image right
         ════════════════════════════════════════════ */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          <div className="order-2 md:order-1">
            <h3 className="font-bold text-foreground text-base uppercase tracking-wide mb-1">
              Gregory Foster
            </h3>
            <p className="font-bold text-foreground text-base mb-4">
              Seed Stage Supporter
            </p>

            <div className="space-y-3 text-sm text-foreground/70 leading-relaxed">
              <p>
                A lifelong resident of Northern Virginia and a longtime small
                business owner, Greg is operating a local service enterprise in
                Fairfax County for the past 40 years. After serving at the
                headquarters of the United States Marine Corps, he returned to
                civilian life and built a business that serves the greater
                Washington DC metropolitan area.
              </p>

              <p>
                His company AAA Tree Service, has earned consistent five-star
                customer ratings and recognition for community-focused work,
                including a formal commendation from the City of Washington DC
                for services supporting children and local neighborhoods. Greg
                remains an active member in good standing of regional business
                associations, including the Better Business Bureau.
              </p>

              <p>
                During the earliest stages of OUMAA&apos;s conceptual journey,
                Greg offered encouragement, advice, and support to the founder
                and continues to value community engagement and
                entrepreneurship.
              </p>
            </div>
          </div>

          <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden order-1 md:order-2">
            <Image
              src="/images/gregory teams.webp"
              alt="Gregory Foster"
              fill
              className="object-cover object-top"
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
