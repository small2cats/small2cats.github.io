import React, { useRef, useState } from "react";
import { Pause, Play, ShieldCheck } from "lucide-react";
import { PROFILE_DATA } from "../data/profile";

type QaMode = "after" | "before";

export const QaLoopVisualizer: React.FC = () => {
  const [mode, setMode] = useState<QaMode>("after");
  const [videoPlaying, setVideoPlaying] = useState<boolean>(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const toggleVideo = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.dataset.userPaused = "false";
      vid.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      vid.dataset.userPaused = "true";
      vid.pause();
      setVideoPlaying(false);
    }
  };

  const { qaCertification } = PROFILE_DATA.caseStudies;

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="grid min-w-0 items-center gap-6 lg:grid-cols-12" data-stage>
        {/* Left: Interactive Before/After Pipeline SVG & Defect Meter */}
        <div className="flex min-w-0 flex-col justify-between gap-5 rounded-2xl border border-white/[0.08] bg-[#0B0F18]/85 p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[13px] font-semibold tracking-wider text-amber-400 uppercase">
              DELIVERY FLOW
            </span>
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/[0.08] bg-[#07090E] p-1" role="group" aria-label="QA certification mode">
              <button
                type="button"
                onClick={() => setMode("after")}
                className={`rounded-lg px-3 py-1.5 font-mono text-[13px] font-semibold transition ${
                  mode === "after"
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                    : "text-[#8B99B0] hover:text-[#F3F6FC]"
                }`}
              >
                After · Automated
              </button>
              <button
                type="button"
                onClick={() => setMode("before")}
                className={`rounded-lg px-3 py-1.5 font-mono text-[13px] font-semibold transition ${
                  mode === "before"
                    ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/50"
                    : "text-[#8B99B0] hover:text-[#F3F6FC]"
                }`}
              >
                Before · Manual
              </button>
            </div>
          </div>

          {/* Animated SVG Pipeline Graphic */}
          <div className="relative rounded-xl border border-white/[0.07] bg-[#07090E] p-4">
            {mode === "after" ? (
              <svg viewBox="0 0 480 185" className="w-full" aria-label="Automated certification flow from 6 developers through specs, 16 hooks, MCP bridge, and 170+ headless checks">
                {[30, 56, 82, 108, 134, 160].map((y, idx) => (
                  <g key={y}>
                    <path
                      d={`M 48 ${y} C 95 ${y}, 105 95, 145 95`}
                      fill="none"
                      stroke="rgba(56,189,248,0.4)"
                      strokeWidth="1.5"
                    />
                    <circle cx="28" cy={y} r="9" fill="#0E1420" stroke="#38BDF8" strokeWidth="1.2" />
                    <text x="28" y={y + 3} textAnchor="middle" fill="#CED6E4" fontSize="8" fontFamily="monospace">
                      D{idx + 1}
                    </text>
                  </g>
                ))}
                {/* Stages */}
                <g transform="translate(148, 63)">
                  <rect width="84" height="64" rx="10" fill="#101827" stroke="#F59E0B" strokeWidth="1.5" />
                  <text x="42" y="25" textAnchor="middle" fill="#FBBF24" fontSize="10" fontWeight="700" fontFamily="monospace">
                    16 HOOKS
                  </text>
                  <text x="42" y="40" textAnchor="middle" fill="#CED6E4" fontSize="8.5" fontFamily="monospace">
                    + MCP Read-Back
                  </text>
                  <text x="42" y="53" textAnchor="middle" fill="#8B99B0" fontSize="7.5" fontFamily="monospace">
                    ~20% Overnight
                  </text>
                </g>

                <path d="M 234 95 L 270 95" stroke="#10B981" strokeWidth="2" />

                <g transform="translate(272, 63)">
                  <rect width="94" height="64" rx="10" fill="#0A1B18" stroke="#10B981" strokeWidth="1.5" />
                  <text x="47" y="25" textAnchor="middle" fill="#34D399" fontSize="10" fontWeight="700" fontFamily="monospace">
                    170+ SCRIPTS
                  </text>
                  <text x="47" y="40" textAnchor="middle" fill="#CED6E4" fontSize="8.5" fontFamily="monospace">
                    Headless UI QA
                  </text>
                  <text x="47" y="53" textAnchor="middle" fill="#10B981" fontSize="7.5" fontFamily="monospace">
                    45+ Guards
                  </text>
                </g>

                <path d="M 368 95 L 398 95" stroke="#10B981" strokeWidth="2" />

                <g transform="translate(400, 67)">
                  <rect width="68" height="56" rx="10" fill="#0B221D" stroke="#34D399" strokeWidth="1.5" />
                  <text x="34" y="27" textAnchor="middle" fill="#34D399" fontSize="16" fontWeight="800" fontFamily="sans-serif">
                    -60%
                  </text>
                  <text x="34" y="42" textAnchor="middle" fill="#CED6E4" fontSize="8" fontFamily="monospace">
                    DEFECTS
                  </text>
                </g>
              </svg>
            ) : (
              <svg viewBox="0 0 480 185" className="w-full" aria-label="Before automation: 6 developers bottlenecking on a single manual Product Owner gate">
                {[30, 56, 82, 108, 134, 160].map((y, idx) => (
                  <g key={y}>
                    <path
                      d={`M 48 ${y} C 125 ${y}, 170 95, 224 95`}
                      fill="none"
                      stroke="rgba(245,158,11,0.55)"
                      strokeWidth="1.8"
                      strokeDasharray="4 3"
                    />
                    <circle cx="28" cy={y} r="9" fill="#18120B" stroke="#F59E0B" strokeWidth="1.2" />
                    <text x="28" y={y + 3} textAnchor="middle" fill="#FDE68A" fontSize="8" fontFamily="monospace">
                      D{idx + 1}
                    </text>
                  </g>
                ))}
                <g transform="translate(226, 61)">
                  <rect width="128" height="68" rx="12" fill="#1B130B" stroke="#F59E0B" strokeWidth="1.8" />
                  <text x="64" y="25" textAnchor="middle" fill="#FBBF24" fontSize="10" fontWeight="700" fontFamily="monospace">
                    SOLE MANUAL PO
                  </text>
                  <text x="64" y="41" textAnchor="middle" fill="#CED6E4" fontSize="8.5" fontFamily="monospace">
                    Zero Dedicated QA
                  </text>
                  <text x="64" y="55" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontFamily="monospace">
                    Queue Bottleneck
                  </text>
                </g>
                <g transform="translate(376, 67)">
                  <rect width="90" height="56" rx="10" fill="#191012" stroke="rgba(248,113,113,0.6)" strokeWidth="1.5" />
                  <text x="45" y="27" textAnchor="middle" fill="#FCA5A5" fontSize="14" fontWeight="800" fontFamily="sans-serif">
                    100%
                  </text>
                  <text x="45" y="42" textAnchor="middle" fill="#CED6E4" fontSize="8" fontFamily="monospace">
                    BASELINE BUGS
                  </text>
                </g>
              </svg>
            )}
          </div>

          {/* Animated Defect Meter + OSS Tooling Links */}
          <div className="space-y-3">
            <div className="flex items-center justify-between font-mono text-[13px]">
              <span className="text-[#9BA4B8]">Defects / Feature</span>
              <span className={mode === "after" ? "font-bold text-emerald-400" : "font-bold text-amber-300"}>
                {mode === "after" ? "-60% in ~1 Month" : "100% Baseline"}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  mode === "after" ? "w-[40%] bg-emerald-400" : "w-full bg-amber-400"
                }`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[13px]">
              <a
                href="https://github.com/small2cats/claude-harness-os"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline"
              >
                claude-harness-os ↗
              </a>
              <a
                href="https://github.com/small2cats/claude-harness-os/blob/main/docs/FAILURE-MODES.md"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 hover:underline"
              >
                FAILURE-MODES ↗
              </a>
              <a
                href="https://github.com/small2cats/atlassian-mcp-bridge"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:underline"
              >
                atlassian-mcp-bridge ↗
              </a>
            </div>
          </div>
        </div>

        {/* Right: Looping Remotion Motion Video */}
        <figure className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#07090E] shadow-[0_24px_70px_rgba(0,0,0,0.65)] lg:col-span-6">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#07090E]">
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/media/qa-harness-poster.webp"
              data-auto-pause
              aria-label="Automated night-shift QA certification loop video"
              className="h-full w-full object-cover"
            >
              <source src="/media/qa-harness-loop.webm" type="video/webm" />
              <source src="/media/qa-harness-loop.mp4" type="video/mp4" />
            </video>
          </div>
          <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#0B0F18] px-4 py-3 font-mono text-[13px] text-[#9BA4B8]">
            <span className="flex items-center gap-1.5 text-[#F3F6FC]">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Overnight certification cycle
            </span>
            <div className="flex items-center gap-3">
              <span className="text-emerald-400">6-Dev Squad · GPLv3</span>
              <button
                type="button"
                onClick={toggleVideo}
                aria-label={videoPlaying ? "Pause QA loop video" : "Play QA loop video"}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#07090E] px-2.5 py-1 font-mono text-[12px] font-medium text-[#F3F6FC] transition hover:border-emerald-400/50"
              >
                {videoPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                <span>{videoPlaying ? "Pause" : "Play"}</span>
              </button>
            </div>
          </figcaption>
          <span className="sr-only">{qaCertification.videoTranscript}</span>
        </figure>
      </div>

      {/* Collapsible Methodology & Full 5-Part Breakdown */}
      <details className="spec-drawer rounded-2xl border border-white/[0.08] bg-[#0B0F18]/75 px-5 py-3.5 text-sm text-[#CED6E4]">
        <summary className="flex items-center justify-between gap-3 font-mono text-[13px] font-semibold text-amber-300">
          <span>+ How this was measured &amp; 5-part case study</span>
          <span className="drawer-plus font-mono text-base text-[#8B99B0]" aria-hidden="true">
            +
          </span>
        </summary>
        <div className="mt-4 space-y-4 border-t border-white/[0.08] pt-4 text-sm leading-relaxed text-[#9BA4B8]">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {qaCertification.parts.map((part) => (
              <div key={part.step} className="rounded-xl border border-white/[0.07] bg-[#07090E] p-3">
                <div className="font-mono text-[11px] font-semibold text-amber-400 uppercase">
                  {part.step}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#CED6E4]">{part.text}</p>
              </div>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-[#9BA4B8]">
            <strong className="text-[#F3F6FC]">How this was measured:</strong> {qaCertification.measurementNote}
          </p>
        </div>
      </details>
    </div>
  );
};
