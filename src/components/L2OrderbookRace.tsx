import React, { useEffect, useRef, useState } from "react";
import { Activity, MousePointerClick, PauseOctagon, Zap } from "lucide-react";
import { PROFILE_DATA } from "../data/profile";

type FeedMode = "burst" | "normal" | "cut";

interface BookRow {
  bidQty: number;
  bidPx: number;
  askPx: number;
  askQty: number;
}

function generateBook(baseMid: number, tickSeq: number): BookRow[] {
  const rows: BookRow[] = [];
  for (let i = 0; i < 5; i++) {
    const wave = Math.sin(tickSeq * 0.37 + i * 1.1);
    rows.push({
      bidQty: Math.round(140 + ((i * 53 + Math.abs(wave) * 180) % 420)),
      bidPx: +(baseMid - 0.05 - i * 0.05).toFixed(2),
      askPx: +(baseMid + 0.05 + i * 0.05).toFixed(2),
      askQty: Math.round(120 + ((i * 61 + Math.abs(Math.cos(tickSeq * 0.29 + i)) * 210) % 410)),
    });
  }
  return rows;
}

export const L2OrderbookRace: React.FC = () => {
  const [feedMode, setFeedMode] = useState<FeedMode>("burst");
  const [leftQueue, setLeftQueue] = useState<number>(0);
  const [leftReplayStale, setLeftReplayStale] = useState<boolean>(false);
  const [leftOrderStatus, setLeftOrderStatus] = useState<string>("Ready (simulated)");
  const [rightOrderStatus, setRightOrderStatus] = useState<string>("Ready (simulated)");

  const leftCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const feedModeRef = useRef<FeedMode>("burst");
  const leftFreezeUntilRef = useRef<number>(0);
  const rightPulseAtRef = useRef<number>(0);

  useEffect(() => {
    feedModeRef.current = feedMode;
  }, [feedMode]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let tickSeq = 0;
    let mid = 584.5;
    let leftTickShown = 0;
    let leftQueuedTicks = 0;
    let lastLeftDraw = 0;
    let lastSimStep = performance.now();
    let uiMetricSyncAt = 0;

    // Conceptual frame-profile ring buffers
    const leftOsc = Array.from({ length: 42 }, () => 185);
    const rightOsc = Array.from({ length: 42 }, () => 2.4);
    let leftFlashUntil = 0;
    let rightFlashUntil = 0;

    const drawOrderbook = (
      canvas: HTMLCanvasElement | null,
      book: BookRow[],
      isRight: boolean,
      frozen: boolean,
      staleReplay: boolean,
      osc: number[],
      flashAlpha: number,
      clickRippleAgeMs: number
    ) => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.round(rect.width * dpr);
      const th = Math.round(rect.height * dpr);
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;

      ctx.fillStyle = "#07090E";
      ctx.fillRect(0, 0, w, h);

      // Strict responsive column geometry (safe down to 280px canvas width)
      const colBidSzX = w * 0.19;
      const colBidPxX = w * 0.44;
      const colAskPxX = w * 0.56;
      const colAskSzX = w * 0.81;

      ctx.fillStyle = "#8B99B0";
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.textAlign = "right";
      ctx.fillText("BID SZ", colBidSzX, 17);
      ctx.fillText("BID", colBidPxX, 17);
      ctx.textAlign = "left";
      ctx.fillText("ASK", colAskPxX, 17);
      ctx.fillText("ASK SZ", colAskSzX, 17);

      const oscHeight = 44;
      const footerHeight = 22;
      const topPad = 25;
      const bookHeight = h - topPad - oscHeight - footerHeight;
      const rowH = bookHeight / 5;

      book.forEach((r, idx) => {
        const y = topPad + idx * rowH;
        const bidBarW = Math.min(w * 0.42, (r.bidQty / 460) * (w * 0.42));
        const askBarW = Math.min(w * 0.42, (r.askQty / 460) * (w * 0.42));

        // Depth bars
        ctx.fillStyle = isRight ? "rgba(16, 185, 129, 0.16)" : "rgba(245, 158, 11, 0.14)";
        ctx.fillRect(w * 0.49 - bidBarW, y + 2, bidBarW, rowH - 5);

        ctx.fillStyle = isRight ? "rgba(56, 189, 248, 0.14)" : "rgba(239, 68, 68, 0.14)";
        ctx.fillRect(w * 0.51, y + 2, askBarW, rowH - 5);

        // Subtle flash-fade cell highlight on tick refresh
        if (idx === 0 && flashAlpha > 0.02) {
          ctx.fillStyle = isRight
            ? `rgba(16, 185, 129, ${0.22 * flashAlpha})`
            : `rgba(245, 158, 11, ${0.22 * flashAlpha})`;
          ctx.fillRect(8, y + 2, w - 16, rowH - 5);
        }

        ctx.font = `${w < 340 ? 11 : 12}px "JetBrains Mono", monospace`;
        ctx.textAlign = "right";
        ctx.fillStyle = "#CED6E4";
        ctx.fillText(String(r.bidQty), colBidSzX, y + rowH * 0.66);

        ctx.fillStyle = isRight ? "#34D399" : "#FBBF24";
        ctx.fillText(r.bidPx.toFixed(2), colBidPxX, y + rowH * 0.66);

        ctx.textAlign = "left";
        ctx.fillStyle = isRight ? "#38BDF8" : "#F87171";
        ctx.fillText(r.askPx.toFixed(2), colAskPxX, y + rowH * 0.66);

        ctx.fillStyle = "#CED6E4";
        ctx.fillText(String(r.askQty), colAskSzX, y + rowH * 0.66);
      });

      // Conceptual Frame-Profile Trace
      const oscTop = h - footerHeight - oscHeight;
      ctx.fillStyle = "rgba(255,255,255,0.025)";
      ctx.fillRect(0, oscTop, w, oscHeight);
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.beginPath();
      ctx.moveTo(0, oscTop);
      ctx.lineTo(w, oscTop);
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = "#9BA4B8";
      ctx.fillText(
        isRight ? "CONCEPTUAL GPU DRAW PROFILE" : "SIMULATED UI FRAME STALL",
        10,
        oscTop + 13
      );

      const maxMs = 320;
      ctx.strokeStyle = isRight ? "#10B981" : "#F59E0B";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      osc.forEach((msVal, i) => {
        const ox = 10 + (i / (osc.length - 1)) * (w - 20);
        const clamped = Math.min(maxMs, Math.max(1.5, msVal));
        const oy = oscTop + oscHeight - 5 - (clamped / maxMs) * (oscHeight - 19);
        if (i === 0) ctx.moveTo(ox, oy);
        else ctx.lineTo(ox, oy);
      });
      ctx.stroke();

      // Click Ripple Feedback on Right Canvas
      if (isRight && clickRippleAgeMs >= 0 && clickRippleAgeMs < 550) {
        const p = clickRippleAgeMs / 550;
        ctx.strokeStyle = `rgba(16, 185, 129, ${(1 - p) * 0.8})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w * 0.5, topPad + bookHeight * 0.5, 14 + p * 54, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Stale Buffer Replay or UI Freeze Banner
      if (frozen) {
        ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
        ctx.fillRect(0, topPad, w, bookHeight);
        ctx.fillStyle = "rgba(7, 9, 14, 0.88)";
        ctx.fillRect(w * 0.12, topPad + bookHeight * 0.34, w * 0.76, 32);
        ctx.textAlign = "center";
        ctx.fillStyle = "#FBBF24";
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillText("SIMULATED UI STALL (+450 ms)", w * 0.5, topPad + bookHeight * 0.34 + 20);
      } else if (!isRight && staleReplay) {
        ctx.fillStyle = "rgba(239, 68, 68, 0.14)";
        ctx.fillRect(0, topPad, w, bookHeight);
        ctx.fillStyle = "rgba(127, 29, 29, 0.88)";
        ctx.fillRect(w * 0.1, topPad + bookHeight * 0.34, w * 0.8, 30);
        ctx.textAlign = "center";
        ctx.fillStyle = "#FCA5A5";
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillText("STALE BUFFER REPLAYING (SIM)", w * 0.5, topPad + bookHeight * 0.34 + 19);
      }

      // Bottom conceptual state strip
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fillRect(0, h - footerHeight, w, footerHeight);
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = isRight ? "#34D399" : staleReplay ? "#FCA5A5" : "#FBBF24";
      const footer = isRight
        ? "Simulated immediate-mode · zero queue backlog"
        : staleReplay
          ? "FEED CUT · Replaying queued ticks (sim)"
          : "Simulated lag · retained visual-tree queue";
      ctx.fillText(footer, 10, h - 7);

      ctx.restore();
    };

    const step = (now: number) => {
      const mode = feedModeRef.current;
      const dt = now - lastSimStep;

      if (dt >= 40) {
        lastSimStep = now;
        if (mode !== "cut") {
          const stepTicks = mode === "burst" ? 4 : 1;
          tickSeq += stepTicks;
          mid = 584.5 + Math.sin(tickSeq * 0.08) * 0.65;
          rightFlashUntil = now + 180;
          rightOsc.push(2.1 + Math.abs(Math.sin(now * 0.01)) * 1.9);
          if (rightOsc.length > 42) rightOsc.shift();

          if (mode === "burst") {
            leftQueuedTicks = Math.min(999, leftQueuedTicks + 3);
          } else {
            leftQueuedTicks = Math.max(0, leftQueuedTicks - 1);
          }
        } else if (leftQueuedTicks > 0) {
          leftQueuedTicks = Math.max(0, leftQueuedTicks - 2);
          leftTickShown += 1;
        }
      }

      const isFrozen = now < leftFreezeUntilRef.current;
      const leftInterval = mode === "burst" ? 290 : 95;
      if (!isFrozen && now - lastLeftDraw >= leftInterval) {
        lastLeftDraw = now;
        leftFlashUntil = now + 220;
        const spike =
          mode === "burst"
            ? 180 + Math.abs(Math.sin(now * 0.013)) * 125
            : 42 + Math.abs(Math.cos(now * 0.01)) * 45;
        leftOsc.push(mode === "cut" && leftQueuedTicks === 0 ? 4 : spike);
        if (leftOsc.length > 42) leftOsc.shift();
        if (mode !== "cut") {
          leftTickShown = Math.max(leftTickShown, tickSeq - leftQueuedTicks);
        }
      }

      const staleReplaying = mode === "cut" && leftQueuedTicks > 0;
      const leftAlpha = Math.max(0, (leftFlashUntil - now) / 220);
      const rightAlpha = Math.max(0, (rightFlashUntil - now) / 180);
      const clickRippleAge = rightPulseAtRef.current > 0 ? now - rightPulseAtRef.current : -1;

      drawOrderbook(
        leftCanvasRef.current,
        generateBook(584.5 + Math.sin(leftTickShown * 0.08) * 0.65, leftTickShown),
        false,
        isFrozen,
        staleReplaying,
        leftOsc,
        leftAlpha,
        -1
      );
      drawOrderbook(
        rightCanvasRef.current,
        generateBook(mid, tickSeq),
        true,
        false,
        false,
        rightOsc,
        rightAlpha,
        clickRippleAge
      );

      if (now - uiMetricSyncAt > 120) {
        uiMetricSyncAt = now;
        setLeftQueue(leftQueuedTicks);
        setLeftReplayStale(staleReplaying);
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const triggerOrderTest = () => {
    rightPulseAtRef.current = performance.now();
    setRightOrderStatus("Immediate input response (simulated)");
    if (feedMode === "burst" || leftQueue > 10) {
      leftFreezeUntilRef.current = performance.now() + 450;
      setLeftOrderStatus("Simulated UI stall (+450 ms)");
      window.setTimeout(() => {
        setLeftOrderStatus("Delayed response (+450 ms sim)");
      }, 460);
    } else {
      setLeftOrderStatus("Simulated layout delay (~85 ms)");
    }
  };

  const { l2Rendering } = PROFILE_DATA.caseStudies;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Unambiguous Conceptual Illustration Chip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/20 bg-[#0B0F18]/90 px-4 py-2 font-mono text-[13px] text-[#CED6E4]">
        <span>
          <strong className="text-emerald-300">Interactive Illustration</strong> · Conceptual model of measured behavior (not live telemetry)
        </span>
        <span className="text-[#9BA4B8]">Production build target: 2.4 ms avg / 5 ms p95</span>
      </div>

      {/* Interactive Simulator Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#0E131D]/85 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="L2 feed simulation controls">
          <button
            type="button"
            aria-pressed={feedMode === "burst"}
            onClick={() => setFeedMode("burst")}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-[13px] font-semibold transition ${
              feedMode === "burst"
                ? "bg-amber-500 text-slate-950 shadow-[0_0_20px_rgba(245,158,11,0.25)]"
                : "border border-white/10 bg-[#07090E] text-[#9BA4B8] hover:text-[#F3F6FC]"
            }`}
          >
            <Zap className="h-3.5 w-3.5" /> Burst (250 ms)
          </button>
          <button
            type="button"
            aria-pressed={feedMode === "normal"}
            onClick={() => setFeedMode("normal")}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-[13px] font-semibold transition ${
              feedMode === "normal"
                ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                : "border border-white/10 bg-[#07090E] text-[#9BA4B8] hover:text-[#F3F6FC]"
            }`}
          >
            <Activity className="h-3.5 w-3.5" /> Normal
          </button>
          <button
            type="button"
            aria-pressed={feedMode === "cut"}
            onClick={() => setFeedMode("cut")}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-[13px] font-semibold transition ${
              feedMode === "cut"
                ? "bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/50"
                : "border border-white/10 bg-[#07090E] text-[#9BA4B8] hover:text-[#F3F6FC]"
            }`}
          >
            <PauseOctagon className="h-3.5 w-3.5" /> Cut Feed!
          </button>
        </div>

        <button
          type="button"
          onClick={triggerOrderTest}
          data-testid="l2-place-order-btn"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-4 py-2 font-mono text-[13px] font-bold text-emerald-300 transition hover:bg-emerald-500/25"
        >
          <MousePointerClick className="h-3.5 w-3.5" /> Test Order Click
        </button>
      </div>

      {/* Split-Screen Live Canvas Race */}
      <figure className="grid min-w-0 gap-5 lg:grid-cols-2" data-stage>
        {/* Left: Retained Desktop UI Grid */}
        <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-amber-500/25 bg-[#0C1019]/90">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-2.5">
            <div>
              <span className="font-mono text-[13px] font-bold tracking-wider text-amber-400 uppercase">
                BEFORE · RETAINED UI GRID (SIM)
              </span>
              <div className="font-display text-base font-bold text-[#F3F6FC]">
                Visual-Tree Saturation
              </div>
            </div>
            <span
              data-testid="l2-left-queue"
              aria-live="polite"
              className="rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-1 font-mono text-[13px] font-bold text-amber-300 tabular-nums"
            >
              {leftReplayStale ? `Replaying (${leftQueue})` : `Queue: +${leftQueue}`}
            </span>
          </div>
          <div className="h-[225px] w-full bg-[#07090E]">
            <canvas
              ref={leftCanvasRef}
              aria-label="Conceptual illustration of retained UI grid accumulating L2 backlog"
              className="block h-full w-full"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#0A0E17] px-4 py-2.5 font-mono text-[13px]">
            <span className="text-[#8B99B0]">Click Response:</span>
            <span aria-live="polite" className="font-semibold text-amber-300">
              {leftOrderStatus}
            </span>
          </div>
        </div>

        {/* Right: Direct SkiaSharp 2D GPU Canvas */}
        <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-emerald-500/35 bg-[#0C1019]/90 shadow-[0_0_45px_rgba(16,185,129,0.09)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] px-4 py-2.5">
            <div>
              <span className="font-mono text-[13px] font-bold tracking-wider text-emerald-400 uppercase">
                AFTER · SKIASHARP 2D GPU (SIM)
              </span>
              <div className="font-display text-base font-bold text-[#F3F6FC]">
                Immediate-Mode Snapshot
              </div>
            </div>
            <span className="rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-2.5 py-1 font-mono text-[13px] font-bold text-emerald-300 tabular-nums">
              Measured: 2.4 ms avg · 5 ms p95
            </span>
          </div>
          <div className="h-[225px] w-full bg-[#07090E]">
            <canvas
              ref={rightCanvasRef}
              aria-label="Conceptual illustration of SkiaSharp GPU canvas drawing with zero backlog"
              className="block h-full w-full"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#0A0E17] px-4 py-2.5 font-mono text-[13px]">
            <span className="text-[#8B99B0]">Click Response:</span>
            <span aria-live="polite" className="font-semibold text-emerald-400">
              {rightOrderStatus}
            </span>
          </div>
        </div>

        <figcaption className="sr-only">{l2Rendering.transcript}</figcaption>
      </figure>

      {/* Collapsible Full 5-Part Case Study & Measurement Boundary */}
      <details className="spec-drawer rounded-2xl border border-white/[0.08] bg-[#0B0F18]/75 px-5 py-3.5 text-sm text-[#CED6E4]">
        <summary className="flex items-center justify-between gap-3 font-mono text-[13px] font-semibold text-emerald-300">
          <span>+ Full 5-part case study &amp; measurement boundary</span>
          <span className="drawer-plus font-mono text-base text-[#8B99B0]" aria-hidden="true">
            +
          </span>
        </summary>
        <div className="mt-4 space-y-4 border-t border-white/[0.08] pt-4 text-sm leading-relaxed text-[#9BA4B8]">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {l2Rendering.parts.map((part) => (
              <div key={part.step} className="rounded-xl border border-white/[0.07] bg-[#07090E] p-3">
                <div className="font-mono text-xs font-semibold text-emerald-400 uppercase">
                  {part.step}
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#CED6E4]">{part.text}</p>
              </div>
            ))}
          </div>
          <p className="text-[13px] leading-relaxed text-[#9BA4B8]">
            <strong className="text-[#F3F6FC]">Measurement boundary:</strong> {l2Rendering.measurementBoundary}
          </p>
        </div>
      </details>
    </div>
  );
};
