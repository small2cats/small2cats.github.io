import React, { useState } from "react";

type ComparisonView = "after" | "before";

interface KpiFact {
  label: string;
  value: string;
}

interface FlowStage {
  title: string;
  body: string;
}

const AFTER_KPIS: KpiFact[] = [
  { label: "Data-to-Screen Avg", value: "2.4 ms" },
  { label: "95th Percentile (p95)", value: "5 ms" },
  { label: "L2 Queue Backlog", value: "Zero" },
  { label: "Rendering Pipeline", value: "Skia / SkiaSharp 2D GPU" },
];

const BEFORE_KPIS: KpiFact[] = [
  {
    label: "Tested UI Stacks",
    value: "WPF DataGrid/ListView · DevExpress · ComponentOne · Avalonia · Telerik",
  },
  { label: "Failure Cadence", value: "Even at 250 ms L2 feed" },
  { label: "Queue Behavior", value: "Unrecoverable Backlog" },
  { label: "Blast Radius", value: "App-Wide UI Freeze" },
];

const AFTER_STAGES: FlowStage[] = [
  {
    title: "Direct 2D Canvas Pipeline",
    body: "Bypassed retained-mode UI grid overhead with hardware-accelerated SkiaSharp canvas draws.",
  },
  {
    title: "2.4 ms avg / 5 ms p95",
    body: "Verified production data-to-screen rendering under live Level 2 market-data streams.",
  },
  {
    title: "Zero Queue Backlog",
    body: "Frame completion outpaces incoming tick cadence, keeping depth displays real-time with zero stale replay.",
  },
  {
    title: "Responsive Multi-Window Desk",
    body: "Click and order-entry latency stays immediate across the entire application under full live feeds.",
  },
];

const BEFORE_STAGES: FlowStage[] = [
  {
    title: "CPU & GPU Saturation",
    body: "Standard WPF controls and commercial desktop UI suites exhausted compute under live L2 depth updates.",
  },
  {
    title: "250 ms Feed Backlog",
    body: "Even at a 250 ms cadence, incoming L2 tick queues backed up faster than retained grids could redraw.",
  },
  {
    title: "Stale Offline Replay",
    body: "Queues backlogged so severely that grids kept replaying stale market data after disconnecting the internet.",
  },
  {
    title: "Whole-App Degradation",
    body: "A single open L2 market-depth window degraded click and order-entry responsiveness across the entire app.",
  },
];

export const TickLatencyRace: React.FC = () => {
  const [view, setView] = useState<ComparisonView>("after");

  const isAfter = view === "after";
  const kpis = isAfter ? AFTER_KPIS : BEFORE_KPIS;
  const stages = isAfter ? AFTER_STAGES : BEFORE_STAGES;
  const panelId = isAfter ? "panel-after" : "panel-before";
  const activeTabId = isAfter ? "tab-after" : "tab-before";

  const accentDot = isAfter ? "bg-emerald-400" : "bg-amber-400";
  const accentBorder = isAfter ? "border-emerald-500/30" : "border-amber-500/25";
  const accentBg = isAfter ? "bg-emerald-500/[0.05]" : "bg-amber-500/[0.04]";
  const accentText = isAfter ? "text-emerald-300" : "text-amber-300";
  const kpiValueText = isAfter ? "text-emerald-400" : "text-amber-300";

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      setView((current) => (current === "after" ? "before" : "after"));
    } else if (event.key === "Home") {
      event.preventDefault();
      setView("after");
    } else if (event.key === "End") {
      event.preventDefault();
      setView("before");
    }
  };

  return (
    <div className="hairline-card min-w-0 rounded-2xl p-4 sm:p-6">
      {/* Compact Leadership Context Line */}
      <div className="min-w-0 space-y-2 border-b border-white/[0.08] pb-4">
        <span className="block font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
          ARCHITECTURE DECISION · PRODUCTION TELEMETRY
        </span>
        <p className="max-w-3xl text-sm leading-relaxed text-[#9BA4B8]">
          Diagnosed L2 market-data UI freezes across standard WPF and commercial desktop grids, researched
          hardware-accelerated 2D rendering, and built the technical case aligning engineering to adopt Skia /
          SkiaSharp.
        </p>
      </div>

      {/* Accessible 2-State Segmented Toggle */}
      <div
        role="tablist"
        aria-label="Before vs. After Architecture Comparison"
        className="mt-4 flex min-w-0 flex-wrap items-center gap-2 rounded-xl border border-white/[0.08] bg-[#090B10] p-1.5"
      >
        <button
          type="button"
          role="tab"
          id="tab-after"
          aria-selected={isAfter}
          aria-controls="panel-after"
          onClick={() => setView("after")}
          onKeyDown={handleTabKeyDown}
          className={`inline-flex min-h-[44px] w-full min-w-0 flex-wrap items-center justify-center gap-2 rounded-lg px-3 py-2 font-mono text-xs font-semibold transition sm:w-auto sm:flex-1 ${
            isAfter
              ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
              : "text-[#9BA4B8] hover:text-[#ECF0F8]"
          }`}
        >
          <span className="min-w-0 break-words">After · SkiaSharp GPU Canvas</span>
          <span
            className={`inline-flex shrink-0 flex-wrap items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
              isAfter
                ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-300"
                : "border-white/[0.08] bg-[#10141E] text-[#9BA4B8]"
            }`}
          >
            2.4 ms avg · 5 ms p95
          </span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-before"
          aria-selected={!isAfter}
          aria-controls="panel-before"
          onClick={() => setView("before")}
          onKeyDown={handleTabKeyDown}
          className={`inline-flex min-h-[44px] w-full min-w-0 flex-wrap items-center justify-center gap-2 rounded-lg px-3 py-2 font-mono text-xs font-semibold transition sm:w-auto sm:flex-1 ${
            !isAfter
              ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/50"
              : "text-[#9BA4B8] hover:text-[#ECF0F8]"
          }`}
        >
          <span className="min-w-0 break-words">Before · WPF &amp; Commercial UI Grids</span>
          <span
            className={`inline-flex shrink-0 flex-wrap items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
              !isAfter
                ? "border-amber-400/40 bg-amber-500/10 text-amber-300"
                : "border-white/[0.08] bg-[#10141E] text-[#9BA4B8]"
            }`}
          >
            Queue Backlog &amp; App Freeze
          </span>
        </button>
      </div>

      {/* Deterministic State Panel */}
      <div
        role="tabpanel"
        id={panelId}
        aria-labelledby={activeTabId}
        className="mt-4 min-w-0"
      >
        {/* Header KPI Strip */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className={`min-w-0 rounded-xl border border-white/[0.08] bg-[#090B10] px-4 py-3`}
            >
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#647087]">
                {kpi.label}
              </div>
              <div className={`mt-1.5 break-words font-mono text-sm font-bold tabular-nums ${kpiValueText}`}>
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

        {/* 4-Stage Deterministic Flow */}
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
          {stages.map((stage) => (
            <div
              key={stage.title}
              className={`min-w-0 rounded-xl border ${accentBorder} ${accentBg} p-4`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className={`h-2 w-2 shrink-0 rounded-full ${accentDot}`} aria-hidden="true" />
                <span className={`min-w-0 break-words font-display text-sm font-bold ${accentText}`}>
                  {stage.title}
                </span>
              </div>
              <p className="mt-2 break-words text-sm leading-relaxed text-[#9BA4B8]">{stage.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
