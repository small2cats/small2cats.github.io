import React, { useState } from "react";
import { Check, Copy, Mail, Send } from "lucide-react";
import { SITE_CONFIG } from "../config/site";

const GitHubIcon: React.FC<{ className?: string }> = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
  </svg>
);

const LinkedInIcon: React.FC<{ className?: string }> = ({ className = "h-4 w-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
  </svg>
);

const TOPICS = [
  "Role / Leadership",
  "Consulting / Advisory",
  "Trading Software",
  "Custom Build / AI",
  "Just Saying Hi",
] as const;

export const ContactSection: React.FC = () => {
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [message, setMessage] = useState<string>("");
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [copiedNote, setCopiedNote] = useState<boolean>(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      // Clipboard blocked in restricted context; mailto fallback remains clickable
    }
  };

  const mailtoHref = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
    `[${topic}] Hello Umer`
  )}&body=${encodeURIComponent(
    message.trim()
      ? message.trim()
      : `Hi Umer,\n\nI saw your work on ${topic.toLowerCase()} and wanted to connect.`
  )}`;

  const copyFormattedMessage = async () => {
    const full = `To: ${SITE_CONFIG.email}\nSubject: [${topic}] Hello Umer\n\n${
      message.trim() || `Hi Umer, reaching out regarding ${topic.toLowerCase()}.`
    }`;
    try {
      await navigator.clipboard.writeText(full);
      setCopiedNote(true);
      window.setTimeout(() => setCopiedNote(false), 2500);
    } catch {
      // Ignore gracefully
    }
  };

  return (
    <div className="space-y-8">
      {/* Subtle 3-Lane Ways to Work Together */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="hairline-card rounded-2xl p-5">
          <span className="font-mono text-xs text-emerald-400">01 · PRODUCT & PLATFORM ROLES</span>
          <h3 className="mt-2 font-display text-lg font-bold text-[#ECF0F8]">
            Lead High-Stakes Products
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#9BA4B8]">
            Taking complex platforms from ambiguous requirements to verified production—across trading, fintech, AI systems, or any software with deep technical teeth.
          </p>
        </div>

        <div className="hairline-card rounded-2xl p-5">
          <span className="font-mono text-xs text-sky-400">02 · ADVISORY & CONSULTING</span>
          <h3 className="mt-2 font-display text-lg font-bold text-[#ECF0F8]">
            Architecture & AI Delivery
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#9BA4B8]">
            Untangling OMS/EMS/FIX specs, diagnosing stubborn UI or workflow bottlenecks, or setting up evidence-gated multi-agent AI engineering pipelines.
          </p>
        </div>

        <div className="hairline-card rounded-2xl p-5">
          <span className="font-mono text-xs text-amber-400">03 · CUSTOM TOOLS & LICENSING</span>
          <h3 className="mt-2 font-display text-lg font-bold text-[#ECF0F8]">
            Build or License Software
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#9BA4B8]">
            Integrating or customizing fast Rust/WASM options pricing & payoff components, or building lean, dependable tools tailored to your workflow.
          </p>
        </div>
      </div>

      {/* Zero-Friction Contact Card */}
      <div className="hairline-card rounded-2xl p-5 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-400">
                Pull Up a Chair
              </span>
              <h3 className="mt-1 font-display text-2xl font-bold text-[#ECF0F8]">
                Let&apos;s Talk
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9BA4B8]">
                Whether you&apos;re hiring, kicking off a consulting engagement, exploring custom software, or just want to trade notes on Linux, old cars, or powerlifting—reach out anytime.
              </p>
            </div>

            {/* 1-Click Email Actions */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 font-mono text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20 sm:text-sm"
                >
                  <span className="truncate">{SITE_CONFIG.email}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs">
                    {copiedEmail ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" /> Copy
                      </>
                    )}
                  </span>
                </button>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#090B10] px-4 py-2.5 text-sm font-medium text-[#ECF0F8] transition hover:border-white/25"
                >
                  <Mail className="h-4 w-4" /> Email
                </a>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={SITE_CONFIG.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#090B10] px-4 py-2.5 text-sm font-medium text-[#ECF0F8] transition hover:border-sky-400/40 hover:text-sky-300"
                >
                  <LinkedInIcon className="h-4 w-4 text-sky-400" /> LinkedIn
                </a>
                <a
                  href={SITE_CONFIG.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#090B10] px-4 py-2.5 text-sm font-medium text-[#ECF0F8] transition hover:border-emerald-400/40 hover:text-emerald-300"
                >
                  <GitHubIcon className="h-4 w-4 text-emerald-400" /> GitHub
                </a>
              </div>
            </div>
          </div>

          {/* Quick Note Composer */}
          <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#090B10] p-4 sm:p-5 lg:col-span-7">
            <div>
              <span className="font-mono text-xs text-[#9BA4B8]">Quick Note Builder</span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {TOPICS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    className={`min-h-[36px] rounded-lg px-3 py-1 font-mono text-xs transition ${
                      topic === t
                        ? "bg-amber-500 text-slate-950 font-semibold"
                        : "border border-white/[0.08] bg-[#10141E] text-[#9BA4B8] hover:text-[#ECF0F8]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="quick-note" className="sr-only">
                Optional message
              </label>
              <textarea
                id="quick-note"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a quick note (what you're building, a role, or just saying hello)..."
                className="w-full rounded-xl border border-white/[0.08] bg-[#10141E] px-3.5 py-2.5 text-sm text-[#ECF0F8] placeholder-[#647087] focus:border-amber-400/60 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={mailtoHref}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                <Send className="h-4 w-4" /> Open in Mail App
              </a>
              <button
                type="button"
                onClick={copyFormattedMessage}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#10141E] px-4 py-2.5 text-sm font-medium text-[#ECF0F8] transition hover:border-white/25"
              >
                {copiedNote ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" /> Copied Note + Email
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" /> Copy Note + Email
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
