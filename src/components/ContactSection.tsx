import React, { useState } from "react";
import { ArrowUpRight, Check, ChevronDown, Copy, FileDown, Mail, Send } from "lucide-react";
import { SITE_CONFIG } from "../config/site";

const LinkedInIcon: React.FC<{ className?: string }> = ({ className = "h-5 w-5" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
  </svg>
);

const TOPICS = [
  "Full-Time Product Leadership",
  "Trading & Treasury Advisory",
  "Specs, Prototypes & QA Tooling",
  "Just Saying Hi",
] as const;

export const ContactSection: React.FC = () => {
  const [topic, setTopic] = useState<string>(TOPICS[0]);
  const [message, setMessage] = useState<string>("");
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [copiedNote, setCopiedNote] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      // Fallback mailto remains active
    }
  };

  const mailtoHref = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
    `[${topic}] Hello Umer`
  )}&body=${encodeURIComponent(
    message.trim()
      ? message.trim()
      : `Hi Umer,\n\nReaching out regarding ${topic.toLowerCase()}.`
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
    <div className="flex w-full flex-col items-center gap-6 text-center" data-stage>
      {/* Co-Equal Primary Actions: Email + LinkedIn */}
      <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={copyEmail}
            data-testid="climax-copy-email"
            className="inline-flex min-h-[58px] w-full items-center justify-between gap-3 rounded-2xl bg-amber-500 px-6 py-4 font-mono text-sm font-bold text-slate-950 shadow-[0_0_40px_rgba(245,158,11,0.28)] transition hover:bg-amber-400"
          >
            <span className="truncate">{SITE_CONFIG.email}</span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-extrabold uppercase">
              {copiedEmail ? (
                <>
                  <Check className="h-4 w-4 text-slate-950" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" /> Copy Email
                </>
              )}
            </span>
          </button>
          <a
            href={`mailto:${SITE_CONFIG.email}`}
            className="inline-flex items-center gap-1.5 font-mono text-[13px] text-[#9BA4B8] transition hover:text-[#F3F6FC]"
          >
            <Mail className="h-3.5 w-3.5" /> Open in mail app
          </a>
        </div>

        <div className="flex flex-col items-center gap-2">
          <a
            href={SITE_CONFIG.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="climax-linkedin"
            className="inline-flex min-h-[58px] w-full items-center justify-center gap-3 rounded-2xl border border-sky-400/45 bg-sky-500/15 px-6 py-4 font-display text-base font-bold text-[#F3F6FC] shadow-[0_0_40px_rgba(56,189,248,0.18)] transition hover:border-sky-400/80 hover:bg-sky-500/25"
          >
            <LinkedInIcon className="h-5 w-5 text-sky-400" />
            <span>Message on LinkedIn</span>
            <ArrowUpRight className="h-4 w-4 text-sky-300" />
          </a>
          <span className="font-mono text-[13px] text-[#9BA4B8]">
            Remote worldwide &amp; open to global relocation · UTC+5
          </span>
        </div>
      </div>

      {/* Download Résumé PDF + Live Clipboard Announcement */}
      <div className="flex flex-col items-center gap-2">
        <a
          href={SITE_CONFIG.resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="climax-resume"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/12 px-5 py-2 font-mono text-[13px] font-semibold text-emerald-300 transition hover:border-emerald-400/75 hover:bg-emerald-500/20"
        >
          <FileDown className="h-4 w-4" /> Download Résumé (PDF)
        </a>
        <div aria-live="polite" className="min-h-[1.25rem] font-mono text-xs text-emerald-300">
          {copiedEmail
            ? `Copied ${SITE_CONFIG.email} to clipboard.`
            : copiedNote
              ? "Copied formatted note and email to clipboard."
              : ""}
        </div>
      </div>

      {/* Collapsible Quick Note Drawer */}
      <div className="w-full max-w-2xl">
        <button
          type="button"
          onClick={() => setDrawerOpen((o) => !o)}
          aria-expanded={drawerOpen}
          data-testid="quick-note-toggle"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/15 bg-[#0E131D]/80 px-4 py-2 font-mono text-[13px] font-medium text-[#CED6E4] transition hover:border-amber-400/45 hover:text-amber-300"
        >
          <span>Draft a quick note</span>
          <ChevronDown className={`h-4 w-4 transition-transform ${drawerOpen ? "rotate-180" : ""}`} />
        </button>

        {drawerOpen && (
          <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-white/[0.10] bg-[#0B0F18]/95 p-5 text-left shadow-2xl">
            <div>
              <span className="font-mono text-xs text-[#9BA4B8]">Topic</span>
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Contact topic">
                {TOPICS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={topic === t}
                    onClick={() => setTopic(t)}
                    className={`min-h-[40px] rounded-lg px-3 py-1.5 font-mono text-xs transition ${
                      topic === t
                        ? "bg-amber-500 font-semibold text-slate-950"
                        : "border border-white/[0.08] bg-[#07090E] text-[#9BA4B8] hover:text-[#F3F6FC]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="quick-note" className="sr-only">
                Message
              </label>
              <textarea
                id="quick-note"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="A leadership role, advisory problem, or a quick hello..."
                className="w-full rounded-xl border border-white/[0.08] bg-[#07090E] px-3.5 py-2.5 text-sm text-[#F3F6FC] placeholder-[#8B99B0] focus:border-amber-400/60"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={copyFormattedMessage}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                {copiedNote ? (
                  <>
                    <Check className="h-4 w-4 text-slate-950" /> Copied Note + Email
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" /> Copy Note + Email
                  </>
                )}
              </button>
              <a
                href={mailtoHref}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-[#07090E] px-4 py-2.5 text-sm font-medium text-[#F3F6FC] transition hover:border-white/30"
              >
                <Send className="h-4 w-4" /> Open in Mail App
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
