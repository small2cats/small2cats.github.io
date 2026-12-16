import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, ShieldCheck } from "lucide-react";
import { PROFILE_DATA } from "../data/profile";

type QaMode = "after" | "before";

export const QaLoopVisualizer: React.FC = () => {
  const [mode, setMode] = useState<QaMode>("after");
  const [videoPlaying, setVideoPlaying] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setReducedMotion(mq.matches);
      const vid = videoRef.current;
      if (!vid) return;
      if (mq.matches) {
        vid.pause();
        setVideoPlaying(false);
      } else {
        setVideoPlaying(!vid.paused);
      }
    };
    syncMotion();
    mq.addEventListener("change", syncMotion);
    return () => mq.removeEventListener("change", syncMotion);
  }, []);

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
                aria-pressed={mode === "after"}
                onClick={() => setMode("after")}
                className={`min-h-[42px] rounded-lg px-3 py-1.5 font-mono text-[13px] font-semibold transition ${
                  mode === "after"
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                    : "text-[#8B99B0] hover:text-[#F3F6FC]"
                }`}
              >
                After · Automated
              </button>
              <button
                type="button"
                aria-pressed={mode === "before"}
                onClick={() => setMode("before")}
                className={`min-h-[42px] rounded-lg px-3 py-1.5 font-mono text-[13px] font-semibold transition ${
                  mode === "before"
                    ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/50"
                    : "text-[#8B99B0] hover:text-[#F3F6FC]"
                }`}
              >
                Before · Manual
              </button>
            </div>
          </div>

          {/* Enlarged Legible SVG Pipeline Graphic */}
          <div className="relative rounded-xl border border-white/[0.07] bg-[#07090E] p-4">
            {mode === "after" ? (
              <svg
                viewBox="0 0 540 210"
                role="img"
                className="w-full"
                aria-label="Automated certification flow from 6 developers through specs, 16 hooks, MCP bridge, and 170+ headless UI checks resulting in 60% fewer UAT defects per feature"
              >
                {[28, 59, 90, 121, 152, 183].map((y, idx) => (
                  <g key={y}>
                    <path
                      d={`M 42 ${y} C 88 ${y}, 100 105, 130 105`}
                      fill="none"
                      stroke="rgba(56,189,248,0.45)"
                      strokeWidth="1.6"
                    />
                    <circle cx="26" cy={y} r="13" fill="#0E1420" stroke="#38BDF8" strokeWidth="1.4" />
                    <text x="26" y={y + 4} textAnchor="middle" fill="#F3F6FC" fontSize="12" fontWeight="700" fontFamily="monospace">
                      D{idx + 1}
                    </text>
                  </g>
                ))}

                {/* Stage 1: 16 Hooks + MCP */}
                <g transform="translate(132, 65)">
                  <rect width="124" height="80" rx="10" fill="#101827" stroke="#F59E0B" strokeWidth="1.6" />
                  <text x="62" y="27" textAnchor="middle" fill="#FBBF24" fontSize="13" fontWeight="700" fontFamily="monospace">
                    16 HOOKS
                  </text>
                  <text x="62" y="47" textAnchor="middle" fill="#CED6E4" fontSize="12" fontFamily="monospace">
                    + MCP Bridge
                  </text>
                  <text x="62" y="66" textAnchor="middle" fill="#9BA4B8" fontSize="12" fontFamily="monospace">
                    ~20% Overnight
                  </text>
                </g>

                <path d="M 258 105 L 284 105" stroke="#10B981" strokeWidth="2.2" />

                {/* Stage 2: 170+ UI Checks */}
                <g transform="translate(286, 65)">
                  <rect width="124" height="80" rx="10" fill="#0A1B18" stroke="#10B981" strokeWidth="1.6" />
                  <text x="62" y="27" textAnchor="middle" fill="#34D399" fontSize="13" fontWeight="700" fontFamily="monospace">
                    170+ CHECKS
                  </text>
                  <text x="62" y="47" textAnchor="middle" fill="#CED6E4" fontSize="12" fontFamily="monospace">
                    Headless UI QA
                  </text>
                  <text x="62" y="66" textAnchor="middle" fill="#34D399" fontSize="12" fontFamily="monospace">
                    45+ Guards
                  </text>
                </g>

                <path d="M 412 105 L 434 105" stroke="#10B981" strokeWidth="2.2" />

                {/* Outcome Card */}
                <g transform="translate(436, 70)">
                  <rect width="94" height="70" rx="10" fill="#0B221D" stroke="#34D399" strokeWidth="1.6" />
                  <text x="47" y="36" textAnchor="middle" fill="#34D399" fontSize="20" fontWeight="800" fontFamily="sans-serif">
                    -60%
                  </text>
                  <text x="47" y="56" textAnchor="middle" fill="#CED6E4" fontSize="12" fontFamily="monospace">
                    DEFECTS
                  </text>
                </g>
              </svg>
            ) : (
              <svg
                viewBox="0 0 540 210"
                role="img"
                className="w-full"
                aria-label="Before automation: 6 developers bottlenecking on a single manual Product Owner gate"
              >
                {[28, 59, 90, 121, 152, 183].map((y, idx) => (
                  <g key={y}>
                    <path
                      d={`M 42 ${y} C 115 ${y}, 150 105, 196 105`}
                      fill="none"
                      stroke="rgba(245,158,11,0.55)"
                      strokeWidth="1.8"
                      strokeDasharray="4 3"
                    />
                    <circle cx="26" cy={y} r="13" fill="#18120B" stroke="#F59E0B" strokeWidth="1.4" />
                    <text x="26" y={y + 4} textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="700" fontFamily="monospace">
                      D{idx + 1}
                    </text>
                  </g>
                ))}
                <g transform="translate(198, 63)">
                  <rect width="176" height="84" rx="12" fill="#1B130B" stroke="#F59E0B" strokeWidth="1.8" />
                  <text x="88" y="28" textAnchor="middle" fill="#FBBF24" fontSize="13" fontWeight="700" fontFamily="monospace">
                    SOLE PO GATE
                  </text>
                  <text x="88" y="49" textAnchor="middle" fill="#CED6E4" fontSize="12" fontFamily="monospace">
                    No Dedicated QA
                  </text>
                  <text x="88" y="69" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontFamily="monospace">
                    Queue Bottleneck
                  </text>
                </g>
                <path d="M 376 105 L 402 105" stroke="rgba(248,113,113,0.7)" strokeWidth="2" />
                <g transform="translate(404, 70)">
                  <rect width="124" height="70" rx="10" fill="#191012" stroke="rgba(248,113,113,0.6)" strokeWidth="1.5" />
                  <text x="62" y="36" textAnchor="middle" fill="#FCA5A5" fontSize="20" fontWeight="800" fontFamily="sans-serif">
                    100%
                  </text>
                  <text x="62" y="56" textAnchor="middle" fill="#CED6E4" fontSize="12" fontFamily="monospace">
                    BASELINE
                  </text>
                </g>
              </svg>
            )}
          </div>

          {/* Animated Defect Meter + Clean-Room OSS Pattern Links */}
          <div className="space-y-3">
            <div className="flex items-center justify-between font-mono text-[13px]">
              <span className="text-[#9BA4B8]">UAT/PO Defects / Feature</span>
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

        {/* Right: Looping Remotion Motion Video + Visible Transcript */}
        <figure className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-emerald-500/25 bg-[#07090E] shadow-[0_24px_70px_rgba(0,0,0,0.65)] lg:col-span-6">
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#07090E]">
            <video
              ref={videoRef}
              autoPlay={!reducedMotion}
              muted
              loop
              playsInline
              preload="metadata"
              poster="/media/qa-harness-poster.webp"
              data-auto-pause
              onPlay={() => setVideoPlaying(true)}
              onPause={() => setVideoPlaying(false)}
              aria-label="Automated pre-release QA certification workflow conceptual video"
              className="h-full w-full object-cover"
            >
              <source src="/media/qa-harness-loop.webm" type="video/webm" />
              <source src="/media/qa-harness-loop.mp4" type="video/mp4" />
            </video>
          </div>
          <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#0B0F18] px-4 py-3 font-mono text-[13px] text-[#9BA4B8]">
            <span className="flex items-center gap-1.5 text-[#F3F6FC]">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Pre-release certification cycle
            </span>
            <div className="flex items-center gap-3">
              <span className="text-emerald-400">6-Dev Squad · GPLv3</span>
              <button
                type="button"
                onClick={toggleVideo}
                aria-label={videoPlaying ? "Pause QA loop video" : "Play QA loop video"}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#07090E] px-3 py-1.5 font-mono text-xs font-medium text-[#F3F6FC] transition hover:border-emerald-400/50"
              >
                {videoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{videoPlaying ? "Pause" : "Play"}</span>
              </button>
            </div>
          </figcaption>
          <details className="spec-drawer border-t border-white/[0.07] bg-[#090C14] px-4 py-2.5 text-xs text-[#CED6E4]">
            <summary className="flex items-center justify-between gap-2 font-mono text-xs font-medium text-[#9BA4B8] hover:text-[#F3F6FC]">
              <span>View video transcript</span>
              <span className="drawer-plus font-mono text-sm text-[#8B99B0]" aria-hidden="true">
                +
              </span>
            </summary>
            <p className="mt-2 leading-relaxed text-[#CED6E4]">{qaCertification.videoTranscript}</p>
          </details>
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
                <div className="font-mono text-xs font-semibold text-amber-400 uppercase">
                  {part.step}
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#CED6E4]">{part.text}</p>
              </div>
            ))}
          </div>
          <p className="text-[13px] leading-relaxed text-[#9BA4B8]">
            <strong className="text-[#F3F6FC]">How this was measured:</strong> {qaCertification.measurementNote}
          </p>
        </div>
      </details>
    </div>
  );
};
