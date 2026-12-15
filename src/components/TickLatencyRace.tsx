import React, { useRef, useState } from "react";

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
  { label: "Tick-to-Canvas Avg", value: "2.4 ms" },
  { label: "95th Percentile (p95)", value: "5 ms" },
  { label: "L2 Queue Backlog", value: "Zero" },
  { label: "Rendering Path", value: "Skia / SkiaSharp 2D GPU" },
];

const BEFORE_KPIS: KpiFact[] = [
  {
    label: "Bottleneck Mechanism",
    value: "Retained UI Control Trees & Layout Churn",
  },
  { label: "Failure Cadence", value: "Even at 250 ms L2 feed" },
  { label: "Queue Behavior", value: "Unrecoverable Backlog" },
  { label: "Blast Radius", value: "App-Wide UI Freeze" },
];

const AFTER_STAGES: FlowStage[] = [
  {
    title: "Immediate-Mode GPU Canvas",
    body: "Bypassed retained-mode visual-tree layout overhead with direct SkiaSharp 2D GPU canvas draws.",
  },
  {
    title: "2.4 ms avg / 5 ms p95",
    body: "Measured in-process from tick arrival to SkiaSharp GPU canvas draw completion (excluding 60 Hz scan-out).",
  },
  {
    title: "Zero Queue Backlog",
    body: "Canvas draw completion outpaces incoming tick cadence, eliminating stale queued replay.",
  },
  {
    title: "Responsive Order Entry",
    body: "Click and order-entry latency stays immediate across windows under live market-open depth bursts.",
  },
];

const BEFORE_STAGES: FlowStage[] = [
  {
    title: "Visual-Tree Saturation",
    body: "Data-bound desktop UI grids hit UI-thread and GPU saturation updating nested cell controls on live L2 feeds.",
  },
  {
    title: "250 ms Feed Backlog",
    body: "Even on a 250 ms L2 update cadence, incoming tick queues grew faster than retained grids could redraw.",
  },
  {
    title: "Stale Offline Replay",
    body: "Backlogged queues kept replaying obsolete market ticks after disconnecting the network feed.",
  },
  {
    title: "Whole-App Degradation",
    body: "A single open Level 2 window degraded click and order-entry responsiveness across the desktop client.",
  },
];

export const TickLatencyRace: React.FC = () => {
  const [view, setView] = useState<ComparisonView>("after");
  const afterTabRef = useRef<HTMLButtonElement | null>(null);
  const beforeTabRef = useRef<HTMLButtonElement | null>(null);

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

  const selectViewWithFocus = (next: ComparisonView) => {
    setView(next);
    if (next === "after") {
      afterTabRef.current?.focus();
    } else {
      beforeTabRef.current?.focus();
    }
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      selectViewWithFocus(view === "after" ? "before" : "after");
    } else if (event.key === "Home") {
      event.preventDefault();
      selectViewWithFocus("after");
    } else if (event.key === "End") {
      event.preventDefault();
      selectViewWithFocus("before");
    }
  };

  return (
    <div className="hairline-card min-w-0 rounded-2xl p-4 sm:p-6">
      <div className="min-w-0 space-y-2 border-b border-white/[0.08] pb-4">
        <span className="block font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
          TECHNICAL DECISION · PRODUCTION TELEMETRY
        </span>
        <p className="max-w-3xl text-sm leading-relaxed text-[#9BA4B8]">
          Diagnosed L2 queue backlogs across retained-mode desktop UI grids, built the technical case for an immediate-mode 2D GPU canvas, and verified SkiaSharp tick-to-draw completion against the 250 ms backlog baseline.
        </p>
      </div>

      {/* Accessible 2-State Segmented Tablist with Roving tabIndex */}
      <div
        role="tablist"
        aria-label="Before vs. After Rendering Comparison"
        className="mt-4 flex min-w-0 flex-wrap items-center gap-2 rounded-xl border border-white/[0.08] bg-[#090B10] p-1.5"
      >
        <button
          ref={afterTabRef}
          type="button"
          role="tab"
          id="tab-after"
          tabIndex={isAfter ? 0 : -1}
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
          ref={beforeTabRef}
          type="button"
          role="tab"
          id="tab-before"
          tabIndex={!isAfter ? 0 : -1}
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
          <span className="min-w-0 break-words">Before · Retained Desktop UI Grids</span>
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="min-w-0 rounded-xl border border-white/[0.08] bg-[#090B10] px-4 py-3"
            >
              <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#8290A6]">
                {kpi.label}
              </div>
              <div className={`mt-1.5 break-words font-mono text-sm font-bold tabular-nums ${kpiValueText}`}>
                {kpi.value}
              </div>
            </div>
          ))}
        </div>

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
