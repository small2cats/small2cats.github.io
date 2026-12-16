import React, { useEffect, useMemo, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";

type StrategyId = "condor" | "straddle" | "bull-call";

interface Leg {
  type: "C" | "P";
  strike: number;
  qty: number;
}

interface StrategyPreset {
  id: StrategyId;
  label: string;
  legs: Leg[];
  vol: number;
}

interface DerivedPresetMath {
  creditOrDebit: number;
  initialValue: number;
  breakevens: number[];
}

const MIN_SPOT = 560;
const MAX_SPOT = 610;
const SAMPLES = 90;
const REF_SPOT = 585;
const REF_T = 14 / 365;

const PRESETS: Record<StrategyId, StrategyPreset> = {
  condor: {
    id: "condor",
    label: "Iron Condor",
    vol: 0.19,
    legs: [
      { type: "P", strike: 570, qty: 1 },
      { type: "P", strike: 575, qty: -1 },
      { type: "C", strike: 595, qty: -1 },
      { type: "C", strike: 600, qty: 1 },
    ],
  },
  straddle: {
    id: "straddle",
    label: "Long Straddle",
    vol: 0.22,
    legs: [
      { type: "P", strike: 585, qty: 1 },
      { type: "C", strike: 585, qty: 1 },
    ],
  },
  "bull-call": {
    id: "bull-call",
    label: "Bull Call",
    vol: 0.2,
    legs: [
      { type: "C", strike: 580, qty: 1 },
      { type: "C", strike: 592, qty: -1 },
    ],
  },
};

function normPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

function normCdf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) *
      Math.exp(-ax * ax);
  return 0.5 * (1 + sign * y);
}

function bsmLeg(spot: number, strike: number, t: number, vol: number, isCall: boolean) {
  const r = 0.045;
  const sqrtT = Math.sqrt(Math.max(t, 1e-6));
  const d1 = (Math.log(spot / strike) + (r + 0.5 * vol * vol) * t) / (vol * sqrtT);
  const d2 = d1 - vol * sqrtT;
  const df = Math.exp(-r * t);
  const price = isCall
    ? spot * normCdf(d1) - strike * df * normCdf(d2)
    : strike * df * normCdf(-d2) - spot * normCdf(-d1);
  const delta = isCall ? normCdf(d1) : normCdf(d1) - 1;
  const gamma = normPdf(d1) / (spot * vol * sqrtT);
  const theta =
    (-(spot * normPdf(d1) * vol) / (2 * sqrtT) -
      r * strike * df * (isCall ? normCdf(d2) : -normCdf(-d2))) /
    365;
  return { price, delta, gamma, theta };
}

function derivePresetMath(preset: StrategyPreset): DerivedPresetMath {
  let modelInitialCost = 0;
  for (const leg of preset.legs) {
    modelInitialCost += leg.qty * bsmLeg(REF_SPOT, leg.strike, REF_T, preset.vol, leg.type === "C").price;
  }
  const creditOrDebit = -modelInitialCost; // positive = net credit, negative = net debit

  const expPnlAt = (s: number) => {
    let pnl = creditOrDebit;
    for (const leg of preset.legs) {
      const intrinsic = leg.type === "C" ? Math.max(0, s - leg.strike) : Math.max(0, leg.strike - s);
      pnl += leg.qty * intrinsic;
    }
    return pnl * 100;
  };

  // Exact piecewise-linear expiration breakeven solver over [MIN_SPOT - 20, MAX_SPOT + 20]
  const breakevens: number[] = [];
  let prevS = MIN_SPOT - 20;
  let prevV = expPnlAt(prevS);
  for (let s = prevS + 0.25; s <= MAX_SPOT + 20; s += 0.25) {
    const v = expPnlAt(s);
    if (prevV * v <= 0 && prevV !== v) {
      const be = prevS + ((s - prevS) * -prevV) / (v - prevV);
      if (be >= MIN_SPOT && be <= MAX_SPOT) breakevens.push(be);
    }
    prevS = s;
    prevV = v;
  }
  return { creditOrDebit, initialValue: modelInitialCost * 100, breakevens };
}

const DERIVED_MATH: Record<StrategyId, DerivedPresetMath> = {
  condor: derivePresetMath(PRESETS.condor),
  straddle: derivePresetMath(PRESETS.straddle),
  "bull-call": derivePresetMath(PRESETS["bull-call"]),
};

function evalStrategy(preset: StrategyPreset, spot: number, t: number) {
  const derived = DERIVED_MATH[preset.id];
  let expirationPnl = derived.creditOrDebit * 100;
  let t0Value = 0;
  let delta = 0;
  let gamma = 0;
  let theta = 0;

  for (const leg of preset.legs) {
    const isCall = leg.type === "C";
    const intrinsic = isCall ? Math.max(0, spot - leg.strike) : Math.max(0, leg.strike - spot);
    expirationPnl += leg.qty * intrinsic * 100;

    const now = bsmLeg(spot, leg.strike, t, preset.vol, isCall);
    t0Value += leg.qty * now.price * 100;
    delta += leg.qty * now.delta * 100;
    gamma += leg.qty * now.gamma * 100;
    theta += leg.qty * now.theta * 100;
  }

  return {
    expirationPnl,
    t0Pnl: t0Value - derived.initialValue,
    delta,
    gamma,
    theta,
  };
}

export const HeroInteractiveCanvas: React.FC = () => {
  const [strategy, setStrategy] = useState<StrategyId>("condor");
  const [spot, setSpot] = useState<number>(REF_SPOT);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spotRef = useRef<number>(REF_SPOT);
  const targetExpRef = useRef<number[]>([]);
  const targetT0Ref = useRef<number[]>([]);
  const currExpRef = useRef<number[]>([]);
  const currT0Ref = useRef<number[]>([]);
  const presetRef = useRef<StrategyPreset>(PRESETS.condor);

  const preset = PRESETS[strategy];
  const derived = DERIVED_MATH[strategy];
  const metrics = useMemo(() => evalStrategy(preset, spot, REF_T), [preset, spot]);

  const entryLabel =
    derived.creditOrDebit >= 0
      ? `Entry +$${derived.creditOrDebit.toFixed(2)} cr`
      : `Entry -$${Math.abs(derived.creditOrDebit).toFixed(2)} dr`;

  useEffect(() => {
    spotRef.current = spot;
  }, [spot]);

  useEffect(() => {
    presetRef.current = preset;
    const nextExp: number[] = [];
    const nextT0: number[] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const s = MIN_SPOT + ((MAX_SPOT - MIN_SPOT) * i) / SAMPLES;
      const val = evalStrategy(preset, s, REF_T);
      nextExp.push(val.expirationPnl);
      nextT0.push(val.t0Pnl);
    }
    targetExpRef.current = nextExp;
    targetT0Ref.current = nextT0;
    if (currExpRef.current.length === 0) {
      currExpRef.current = [...nextExp];
      currT0Ref.current = [...nextT0];
    }
  }, [preset]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let tick = 0;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      // Exponential spring-lerp curve morphing
      const tExp = targetExpRef.current;
      const tT0 = targetT0Ref.current;
      const cExp = currExpRef.current;
      const cT0 = currT0Ref.current;
      const alpha = reducedMotion ? 1 : 0.16;
      for (let i = 0; i < tExp.length; i++) {
        cExp[i] = cExp[i] + (tExp[i] - cExp[i]) * alpha;
        cT0[i] = cT0[i] + (tT0[i] - cT0[i]) * alpha;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const padL = 18;
      const padR = 18;
      const padT = 22;
      const padB = 34;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      let minPnl = -520;
      let maxPnl = 520;
      for (let i = 0; i < cExp.length; i++) {
        if (cExp[i] < minPnl) minPnl = cExp[i];
        if (cExp[i] > maxPnl) maxPnl = cExp[i];
        if (cT0[i] < minPnl) minPnl = cT0[i];
        if (cT0[i] > maxPnl) maxPnl = cT0[i];
      }
      const range = Math.max(220, maxPnl - minPnl);
      const yMin = minPnl - range * 0.16;
      const yMax = maxPnl + range * 0.18;

      const toX = (s: number) => padL + ((s - MIN_SPOT) / (MAX_SPOT - MIN_SPOT)) * plotW;
      const toY = (pnl: number) => padT + plotH - ((pnl - yMin) / (yMax - yMin)) * plotH;

      const points = cExp.map((expVal, i) => {
        const s = MIN_SPOT + ((MAX_SPOT - MIN_SPOT) * i) / SAMPLES;
        return { x: toX(s), expY: toY(expVal), t0Y: toY(cT0[i]) };
      });

      // Subtle illustrative depth shimmer bars at bottom edge
      const pulsePhase = reducedMotion ? 0 : tick * 0.045;
      const barCount = 20;
      for (let b = 0; b < barCount; b++) {
        const bx = padL + (b / barCount) * plotW;
        const bw = plotW / barCount - 3;
        const amp = 5 + 9 * Math.abs(Math.sin(pulsePhase + b * 0.65));
        const isBid = b < barCount / 2;
        ctx.fillStyle = isBid ? "rgba(16, 185, 129, 0.16)" : "rgba(245, 158, 11, 0.13)";
        ctx.fillRect(bx, h - padB + 8, bw, amp);
      }

      // Zero horizontal axis
      const zeroY = toY(0);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(padL, zeroY);
      ctx.lineTo(w - padR, zeroY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Shaded expiration zones
      if (points.length > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(points[0].x, zeroY);
        for (const p of points) ctx.lineTo(p.x, p.expY);
        ctx.lineTo(points[points.length - 1].x, zeroY);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
        grad.addColorStop(0, "rgba(16, 185, 129, 0.25)");
        grad.addColorStop(0.55, "rgba(16, 185, 129, 0.04)");
        grad.addColorStop(1, "rgba(245, 158, 11, 0.20)");
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();

        // Expiration kink curve
        ctx.strokeStyle = "#9BA4B8";
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.expY) : ctx.lineTo(p.x, p.expY)));
        ctx.stroke();

        // Glowing T+0 live curve
        ctx.save();
        ctx.strokeStyle = "#38BDF8";
        ctx.shadowColor = "rgba(56, 189, 248, 0.72)";
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        points.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.t0Y) : ctx.lineTo(p.x, p.t0Y)));
        ctx.stroke();
        ctx.restore();
      }

      // Glowing model-derived breakeven diamonds on zero line
      const breakevens = DERIVED_MATH[presetRef.current.id].breakevens;
      for (const be of breakevens) {
        const bx = toX(be);
        ctx.save();
        ctx.translate(bx, zeroY);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = "#F59E0B";
        ctx.shadowColor = "rgba(245, 158, 11, 0.85)";
        ctx.shadowBlur = 8;
        ctx.fillRect(-4, -4, 8, 8);
        ctx.restore();
      }

      // Interactive cursor at current spot
      const liveSpot = spotRef.current;
      const liveVal = evalStrategy(presetRef.current, liveSpot, REF_T);
      const sx = toX(liveSpot);
      const curY = toY(liveVal.t0Pnl);

      ctx.strokeStyle = "rgba(245, 158, 11, 0.75)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(sx, padT);
      ctx.lineTo(sx, padT + plotH);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(sx, curY, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = "#F59E0B";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#07090E";
      ctx.stroke();

      // Floating live glass pill on canvas
      const pillText = `Spot $${liveSpot.toFixed(1)} · ${liveVal.t0Pnl >= 0 ? "+" : "-"}$${Math.abs(liveVal.t0Pnl).toFixed(0)}`;
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      const tw = ctx.measureText(pillText).width + 16;
      const px = Math.max(padL + 4, Math.min(w - padR - tw - 4, sx - tw / 2));
      const py = Math.max(padT + 2, curY - 30 < padT + 4 ? curY + 12 : curY - 30);

      ctx.fillStyle = "rgba(7, 9, 14, 0.88)";
      ctx.strokeStyle = "rgba(245, 158, 11, 0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(px, py, tw, 24, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FDE68A";
      ctx.fillText(pillText, px + 8, py + 16);

      // Axis labels
      ctx.fillStyle = "#8B99B0";
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillText("$560", padL, h - 4);
      ctx.fillText("$610", w - padR - 32, h - 4);

      ctx.restore();
    };

    const loop = () => {
      tick++;
      draw();
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    draw();
    if (!reducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    }

    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const updateSpotFromPointer = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const padL = 18;
    const padR = 18;
    const plotW = Math.max(1, rect.width - padL - padR);
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left - padL) / plotW));
    const next = Math.round((MIN_SPOT + ratio * (MAX_SPOT - MIN_SPOT)) * 2) / 2;
    setSpot(next);
  };

  return (
    <figure className="relative max-w-full">
      {/* Ambient emerald + cyan aura behind the instrument */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-tr from-emerald-500/20 via-sky-500/15 to-amber-500/15 opacity-60 blur-2xl"
      />

      <div className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0F18]/95 p-4 shadow-[0_30px_80px_rgba(0,0,0,0.75)] backdrop-blur sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-dot" />
            <span className="font-mono text-[13px] font-semibold tracking-wider text-[#F3F6FC] uppercase">
              BSM PAYOFF DEMO
            </span>
            <span
              data-testid="hero-model-entry"
              className="rounded-md border border-sky-400/30 bg-sky-500/10 px-2 py-0.5 font-mono text-[13px] font-semibold text-sky-300 tabular-nums"
            >
              {entryLabel}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Options strategy selector">
            {(Object.keys(PRESETS) as StrategyId[]).map((id) => {
              const active = strategy === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStrategy(id)}
                  className={`min-h-[40px] rounded-lg px-2.5 py-1.5 font-mono text-[13px] font-medium transition ${
                    active
                      ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                      : "text-[#8B99B0] hover:text-[#F3F6FC]"
                  }`}
                >
                  {PRESETS[id].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Direct Pointer-Scrubbable Live Canvas */}
        <div className="relative mt-3 h-[215px] w-full overflow-hidden rounded-xl border border-white/[0.06] bg-[#07090E]">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              setIsDragging(true);
              e.currentTarget.setPointerCapture(e.pointerId);
              updateSpotFromPointer(e.clientX);
            }}
            onPointerMove={(e) => {
              if (isDragging) updateSpotFromPointer(e.clientX);
            }}
            onPointerUp={() => setIsDragging(false)}
            onPointerCancel={() => setIsDragging(false)}
            aria-label="Interactive Black-Scholes options payoff demo chart; drag horizontally to scrub spot price"
            className="block h-full w-full cursor-ew-resize touch-none"
          />
          <div className="pointer-events-none absolute top-2.5 right-3 flex items-center gap-3 font-mono text-[13px] text-[#9BA4B8]">
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-3 bg-sky-400" /> T+0
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-3 bg-[#9BA4B8]" /> Expiry
            </span>
          </div>
        </div>

        {/* Custom Styled Range Slider */}
        <div className="mt-3 rounded-xl border border-white/[0.06] bg-[#07090E] px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2 font-mono text-[13px]">
            <label htmlFor="hero-spot-slider" className="flex items-center gap-1.5 text-[#9BA4B8]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
              <span>Scrub Spot Price</span>
            </label>
            <span className="font-bold text-amber-300 tabular-nums">${spot.toFixed(1)}</span>
          </div>
          <input
            id="hero-spot-slider"
            type="range"
            min={MIN_SPOT}
            max={MAX_SPOT}
            step={0.5}
            value={spot}
            onChange={(e) => setSpot(parseFloat(e.target.value))}
            className="story-slider mt-2.5"
          />
        </div>

        {/* Live Numeric Readout */}
        <output
          aria-live="polite"
          className="mt-3 grid grid-cols-2 gap-2 font-mono text-[13px] sm:grid-cols-4"
        >
          <div className="rounded-lg border border-white/[0.06] bg-[#07090E] px-2.5 py-2">
            <div className="text-[13px] text-[#8B99B0] uppercase">T+0 P&amp;L</div>
            <div
              data-testid="hero-live-pnl"
              className={`mt-0.5 font-bold tabular-nums ${
                metrics.t0Pnl >= 0 ? "text-emerald-400" : "text-amber-300"
              }`}
            >
              {metrics.t0Pnl >= 0 ? "+" : "-"}${Math.abs(metrics.t0Pnl).toFixed(0)}
            </div>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-[#07090E] px-2.5 py-2">
            <div className="text-[13px] text-[#8B99B0] uppercase">Delta</div>
            <div className="mt-0.5 font-bold text-[#F3F6FC] tabular-nums">{metrics.delta.toFixed(1)}</div>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-[#07090E] px-2.5 py-2">
            <div className="text-[13px] text-[#8B99B0] uppercase">Gamma</div>
            <div className="mt-0.5 font-bold text-sky-400 tabular-nums">{metrics.gamma.toFixed(2)}</div>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-[#07090E] px-2.5 py-2">
            <div className="text-[13px] text-[#8B99B0] uppercase">Theta / d</div>
            <div className="mt-0.5 font-bold text-emerald-300 tabular-nums">
              {metrics.theta >= 0 ? "+" : ""}${metrics.theta.toFixed(1)}
            </div>
          </div>
        </output>

        <figcaption className="mt-2.5 text-center font-mono text-[13px] text-[#9BA4B8]">
          Illustrative Black-Scholes demo (14 DTE, synthetic inputs · no live feed). Drag chart or slider.
        </figcaption>
      </div>
    </figure>
  );
};
