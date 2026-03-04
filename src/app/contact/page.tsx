"use client";

import { useState } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const subject = encodeURIComponent(`Contact from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\n${message}`
    );
    window.location.href = `mailto:hello@oumaa.com?subject=${subject}&body=${body}`;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="text-center pt-16 pb-10 px-6">
        <h1 className="font-serif text-3xl sm:text-4xl text-foreground mb-3">
          Contact us.
        </h1>
        <p className="text-lg text-muted tracking-wide">
          We&apos;re here to help and answer your questions.
        </p>

        <a
          href="#form"
          className="mt-6 inline-flex items-center justify-center px-8 py-2.5 rounded-full
                     bg-foreground text-primary-foreground text-xs tracking-widest uppercase
                     hover:bg-foreground/90 transition-all duration-300"
        >
          Get in Touch
        </a>
      </section>

      {/* Form section */}
      <section id="form" className="max-w-lg mx-auto px-6 pb-20">
        <div className="text-center mb-8">
          <h2 className="font-serif text-xl sm:text-2xl text-foreground mb-2">
            Contact OUMAA for support, feedback, or questions.
          </h2>
          <p className="text-muted text-sm tracking-wide">
            We&apos;re here to help you on your journey.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="border-t border-border/50 pt-8 space-y-5">
          <div>
            <label className="block text-xs text-muted mb-1.5">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-[#eeeee9] rounded-lg text-sm text-foreground placeholder-muted/60 focus:outline-none focus:ring-2 focus:ring-foreground/10 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs text-muted mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 bg-[#eeeee9] rounded-lg text-sm text-foreground placeholder-muted/60 focus:outline-none focus:ring-2 focus:ring-foreground/10 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs text-muted mb-1.5">Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={5}
              placeholder="Your message..."
              className="w-full px-4 py-3 bg-[#eeeee9] rounded-lg text-sm text-foreground placeholder-muted/60 focus:outline-none focus:ring-2 focus:ring-foreground/10 resize-y transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-foreground text-primary-foreground text-sm font-medium tracking-wide
                       hover:bg-foreground/90 transition-all duration-300"
          >
            Submit
          </button>
        </form>
      </section>

      <Footer />
    </div>
  );
}
