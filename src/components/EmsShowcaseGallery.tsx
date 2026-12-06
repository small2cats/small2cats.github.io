import React, { useEffect, useRef, useState } from "react";
import { Expand, Film, Images, Pause, Play, X } from "lucide-react";

interface GalleryItem {
  id: string;
  label: string;
  type: "video" | "image";
  src: string;
  poster?: string;
  caption: string;
  meta: string;
}

const ITEMS: GalleryItem[] = [
  {
    id: "reel",
    label: "Showcase Reel",
    type: "video",
    src: "/media/ems-showcase.mp4",
    poster: "/media/ems-poster.webp",
    caption:
      "Programmatic highlight reel across execution windows, multi-expiry chains, tick heatmaps, and real-time P&L.",
    meta: "33+ Main Windows · 2.4 ms avg / 5.0 ms p99",
  },
  {
    id: "cluster",
    label: "Execution Cluster",
    type: "image",
    src: "/assets/ems/ems-execution-cluster.png",
    caption:
      "Level 2 Market Depth, Level 1 Order Entry, Mini Quick-Order, Options Order Entry, and Time & Sales ticking side by side.",
    meta: "Live Market-Open Tick Feed",
  },
  {
    id: "chain",
    label: "Options Chain",
    type: "image",
    src: "/assets/ems/ems-options-chain.png",
    caption:
      "Multi-expiry ITM/OTM chain paired with a docked 4-leg Iron Condor spread builder and live P/L payoff preview.",
    meta: "Calls & Puts · Multi-Leg Spread Builder",
  },
  {
    id: "watchlist",
    label: "Watchlist",
    type: "image",
    src: "/assets/ems/ems-watchlist.png",
    caption:
      "High-density scanner tracking L1 quotes alongside color-coded Last Trend and Quote Trend tick velocity heatmaps.",
    meta: "Real-Time Trend Matrix",
  },
  {
    id: "monitor",
    label: "Trading Monitor",
    type: "image",
    src: "/assets/ems/ems-trading-monitor.png",
    caption:
      "Order lifecycle blotter with instant one-click cancel triggers, partial fills, OCO links, and historical execution tabs.",
    meta: "Equities & Options Orders",
  },
  {
    id: "positions",
    label: "Position Summary",
    type: "image",
    src: "/assets/ems/ems-position-summary.png",
    caption:
      "Live net exposure, average entry price, intraday last flashes, and unrealized vs. realized P&L across options and stock legs.",
    meta: "Intraday Risk & Exposure",
  },
  {
    id: "trades",
    label: "Trade Summary",
    type: "image",
    src: "/assets/ems/ems-trade-summary.png",
    caption:
      "Executed fills breakdown with Buy, Sell, and Short-Sell rollups, CUSIP mapping, and T+1 settlement tracking.",
    meta: "Execution & T+1 Rollup",
  },
];

export const EmsShowcaseGallery: React.FC = () => {
  const [activeId, setActiveId] = useState<string>("reel");
  const [videoPlaying, setVideoPlaying] = useState<boolean>(true);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const active = ITEMS.find((it) => it.id === activeId) ?? ITEMS[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxItem(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleVideo = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setVideoPlaying(true);
    } else {
      el.pause();
      setVideoPlaying(false);
    }
  };

  return (
    <div className="hairline-card overflow-hidden rounded-2xl">
      {/* Window Selector Strip */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-white/[0.08] bg-[#0B0E14] px-3 py-3 sm:gap-2 sm:px-5">
        {ITEMS.map((item) => {
          const selected = item.id === active.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition ${
                selected
                  ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                  : "border border-white/[0.08] bg-[#10141E] text-[#9BA4B8] hover:text-[#ECF0F8]"
              }`}
            >
              {item.type === "video" ? (
                <Film className="h-3.5 w-3.5" />
              ) : (
                <Images className="h-3.5 w-3.5" />
              )}
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Main Viewer Stage */}
      <div className="relative bg-[#07090D]">
        {active.type === "video" ? (
          <div className="relative aspect-video w-full overflow-hidden">
            <video
              ref={videoRef}
              src={active.src}
              poster={active.poster}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-contain"
              onPlay={() => setVideoPlaying(true)}
              onPause={() => setVideoPlaying(false)}
            />
            <button
              type="button"
              onClick={toggleVideo}
              aria-label={videoPlaying ? "Pause showcase video" : "Play showcase video"}
              className="absolute bottom-3 right-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#090B10]/85 px-3 py-1.5 font-mono text-xs text-[#ECF0F8] backdrop-blur transition hover:border-white/30"
            >
              {videoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {videoPlaying ? "Pause" : "Play"}
            </button>
          </div>
        ) : (
          <div className="group relative flex min-h-[260px] items-center justify-center p-3 sm:min-h-[440px] sm:p-6">
            <img
              src={active.src}
              alt={`${active.label} — Institutional Equities & Options EMS`}
              loading="lazy"
              className="max-h-[520px] w-auto max-w-full cursor-zoom-in rounded-lg border border-white/[0.08] object-contain shadow-2xl transition group-hover:border-white/20"
              onClick={() => setLightboxItem(active)}
            />
            <button
              type="button"
              onClick={() => setLightboxItem(active)}
              className="absolute bottom-4 right-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#090B10]/90 px-3 py-1.5 font-mono text-xs text-[#ECF0F8] backdrop-blur transition hover:border-amber-400/50 hover:text-amber-300"
            >
              <Expand className="h-3.5 w-3.5" /> Inspect Full Size
            </button>
          </div>
        )}
      </div>

      {/* Caption Footer */}
      <div className="flex flex-col justify-between gap-2 border-t border-white/[0.08] bg-[#10141E] px-4 py-3.5 sm:flex-row sm:items-center sm:px-6">
        <p className="text-sm text-[#9BA4B8]">{active.caption}</p>
        <span className="shrink-0 font-mono text-xs font-medium text-emerald-400">
          {active.meta}
        </span>
      </div>

      {/* Zoom Lightbox Modal */}
      {lightboxItem && lightboxItem.type === "image" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.label}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative flex max-h-[92vh] max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0B0E14] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
              <div>
                <span className="font-display text-sm font-bold text-[#ECF0F8]">
                  {lightboxItem.label}
                </span>
                <span className="ml-3 hidden font-mono text-xs text-emerald-400 sm:inline">
                  {lightboxItem.meta}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close zoom preview"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#10141E] text-[#ECF0F8] hover:border-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-auto p-2 sm:p-4">
              <img
                src={lightboxItem.src}
                alt={lightboxItem.label}
                className="mx-auto max-h-[78vh] w-auto max-w-full rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
