import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

interface Chapter {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
  summary: string;
  metric: string;
}

const CHAPTERS: Chapter[] = [
  {
    id: "depth",
    label: "Depth & Tick Flow",
    startSec: 0.2,
    endSec: 4.65,
    summary:
      "Level 1/2 market depth, direct order tickets, tape, and quote velocity matrix under market-open bursts, rendered on GPU-accelerated SkiaSharp canvas at 2.4 ms avg / 5 ms p95 data-to-screen.",
    metric: "2.4 ms avg · 5 ms p95 UI",
  },
  {
    id: "options",
    label: "Options & Spreads",
    startSec: 4.75,
    endSec: 9.45,
    summary: "Multi-expiry ITM/OTM chain paired with a docked 4-leg spread builder and instant implied pricing.",
    metric: "Multi-Leg Derivatives Desk",
  },
  {
    id: "blotter",
    label: "Blotter, Exposure & T+1",
    startSec: 9.55,
    endSec: 14.0,
    summary: "Order lifecycle management, real-time net intraday exposure, unrealized/realized P&L, and T+1 settlement.",
    metric: "Algo · Order · Risk Specs",
  },
];

export const EmsShowcaseGallery: React.FC = () => {
  const [activeChapterId, setActiveChapterId] = useState<string>("depth");
  const [videoPlaying, setVideoPlaying] = useState<boolean>(false);
  const [progressPct, setProgressPct] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef<boolean>(false);

  const activeChapter =
    CHAPTERS.find((c) => c.id === activeChapterId) ?? CHAPTERS[0];

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const onTime = () => {
      const t = el.currentTime || 0;
      const dur = el.duration || 14;
      setProgressPct(Math.min(100, Math.max(0, (t / dur) * 100)));
      const found = CHAPTERS.find((c) => t >= c.startSec - 0.2 && t < c.endSec);
      if (found) setActiveChapterId(found.id);
    };
    el.addEventListener("timeupdate", onTime);
    return () => el.removeEventListener("timeupdate", onTime);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const el = videoRef.current;
    if (!container || !el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (entry.isIntersecting) {
          if (!prefersReduced && !userPausedRef.current && el.paused) {
            void el.play().catch(() => {});
          }
        } else if (!el.paused) {
          el.pause();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const seekChapter = (chapter: Chapter) => {
    setActiveChapterId(chapter.id);
    userPausedRef.current = false;
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = chapter.startSec;
    if (el.paused) {
      void el.play().catch(() => {});
      setVideoPlaying(true);
    }
  };

  const toggleVideo = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      userPausedRef.current = false;
      void el.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      userPausedRef.current = true;
      el.pause();
      setVideoPlaying(false);
    }
  };

  return (
    <div ref={containerRef} className="hairline-card overflow-hidden rounded-2xl">
      {/* Chapter Scrub Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0B0E14] px-3 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {CHAPTERS.map((ch) => {
            const selected = ch.id === activeChapter.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => seekChapter(ch)}
                title={`Jump highlight reel to ${ch.label}`}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition ${
                  selected
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                    : "border border-white/[0.08] bg-[#10141E] text-[#9BA4B8] hover:text-[#ECF0F8]"
                }`}
              >
                <span>{ch.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={toggleVideo}
          aria-label={videoPlaying ? "Pause highlight reel" : "Play highlight reel"}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#10141E] px-3 py-1.5 font-mono text-xs text-[#ECF0F8] transition hover:border-white/25"
        >
          {videoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          {videoPlaying ? "Pause" : "Play"}
        </button>
      </div>

      {/* Main Highlight Reel Stage */}
      <div className="relative bg-[#07090D]">
        <div className="relative aspect-video w-full overflow-hidden">
          <video
            ref={videoRef}
            src="/media/ems-showcase.mp4"
            poster="/media/ems-poster.webp"
            loop
            muted
            playsInline
            preload="none"
            className="h-full w-full object-contain"
            onPlay={() => setVideoPlaying(true)}
            onPause={() => setVideoPlaying(false)}
          />
          {/* Cover baked-in legacy caption in source media; replacement remains scoped to the media frame. */}
          {activeChapterId === "depth" && (
            <>
              {/* Mobile: proportional opaque mask only; readable caption sits immediately beneath the frame. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[3.5%] left-[2.5%] z-10 h-[13%] w-[46%] rounded bg-[#05080F] md:hidden"
              />

              {/* Desktop: full two-line replacement badge (md and up). */}
              <div className="pointer-events-none absolute bottom-[5%] left-[4%] z-10 hidden h-[14%] w-[48%] min-w-0 flex-col justify-center gap-0.5 rounded-lg border border-white/[0.08] bg-[#05080F] px-2.5 py-1.5 shadow-lg md:flex md:h-[14%]">
                <span className="min-w-0 break-words font-mono text-[10px] font-medium leading-tight text-emerald-400 md:text-[11px]">
                  2.4 ms avg · 5 ms p95 · UI Tick-to-Screen Pipeline
                </span>
                <span className="min-w-0 break-words font-mono text-[9px] leading-tight text-[#9BA4B8] md:text-[10px]">
                  Zero dropped frames under market-open bursts across L1/L2 depth, tape &amp; velocity matrices
                </span>
              </div>
            </>
          )}
        </div>
        {/* Subtle live playback timeline */}
        <div className="h-1 w-full bg-white/[0.05]">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 via-sky-400 to-amber-400 transition-[width] duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Concise Chapter Readout */}
      <div className="flex flex-col justify-between gap-2 border-t border-white/[0.08] bg-[#10141E] px-4 py-3 sm:flex-row sm:items-center sm:px-6">
        <p className="text-sm text-[#9BA4B8]">{activeChapter.summary}</p>
        <span className="shrink-0 font-mono text-xs font-medium text-emerald-400">
          {activeChapter.metric}
        </span>
      </div>
    </div>
  );
};
