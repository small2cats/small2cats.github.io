import React, { useEffect, useRef, useState } from "react";
import { Dumbbell, ShieldCheck, Sun, Wrench } from "lucide-react";
import { useInView } from "./useInView";
import {
  drawSantroFrame,
  drawVbtFrame,
  LIFTS,
  mountSolarWebgl,
  sizeCanvasToDpr,
  type LiftId,
  type LiftSpec,
} from "./offTheClockDraw";

type SpotlightTab = "vbt" | "santro" | "solar";

const SPOTLIGHT_TABS: { id: SpotlightTab; label: string; activeCls: string }[] = [
  { id: "vbt", label: "Barbell VBT (155kg DL)", activeCls: "bg-amber-500 text-slate-950 font-bold" },
  { id: "santro", label: "2005 Santro DSP", activeCls: "bg-sky-500 text-slate-950 font-bold" },
  { id: "solar", label: "GLSL Solar Shader", activeCls: "bg-emerald-500 text-slate-950 font-bold" },
];

const PRINCIPLES = [
  {
    code: "01 · RAW HOME-RACK IRON",
    accent: "text-amber-400",
    copy: "Gravity doesn't negotiate with slide decks—pulling 155 kg raw and barefoot in a home rack keeps effort and progression honest.",
  },
  {
    code: "02 · 16 YEARS IN A 2005 SANTRO",
    accent: "text-sky-400",
    copy: "Keeping the same hatchback alive since age 14 taught me to trace faults from radiator hoses and sensors down to ARM kernel modules and I2C audio buses.",
  },
  {
    code: "03 · ARCH LINUX & PHOENIX MULTI-SEAT",
    accent: "text-emerald-400",
    copy: "I daily-drive Arch Linux and pin AMD CCX/L3 caches on Phoenix so 4K 144Hz couch Moonlight streams stay tear-free while builds run next door.",
  },
] as const;

const VbtCanvas: React.FC<{ inView: boolean; lift: LiftSpec }> = ({ inView, lift }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mountTime = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const { w, h, dpr } = sizeCanvasToDpr(canvas);
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);
      drawVbtFrame(ctx, w, h, now, mountTime, prefersReduced, lift);
      ctx.restore();
      if (!prefersReduced && inView) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    tick(mountTime);
    return () => window.cancelAnimationFrame(raf);
  }, [lift, inView]);

  return (
    <canvas
      ref={canvasRef}
      className="block h-[200px] w-full sm:h-[215px]"
      aria-label={`Calibrated Olympic sleeve plate loading and sagittal VBT bar-path for ${lift.weightKg} kg ${lift.label}`}
    />
  );
};

const SantroCanvas: React.FC<{ inView: boolean; patched: boolean }> = ({ inView, patched }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const tick = (now: number) => {
      const { w, h, dpr } = sizeCanvasToDpr(canvas);
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);
      drawSantroFrame(ctx, w, h, now, patched);
      ctx.restore();
      if (!prefersReduced && inView) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    tick(performance.now());
    return () => window.cancelAnimationFrame(raf);
  }, [patched, inView]);

  return (
    <canvas
      ref={canvasRef}
      className="block h-[200px] w-full sm:h-[215px]"
      aria-label="2005 Santro I2C CD3313 hardware DSP spectrum analyzer comparing clean gain vs stock preamp hiss"
    />
  );
};

const SolarCanvas: React.FC<{ inView: boolean; elevDeg: number }> = ({ inView, elevDeg }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const elevRef = useRef(elevDeg);
  const renderRef = useRef<((now: number) => void) | null>(null);
  elevRef.current = elevDeg;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { render, dispose } = mountSolarWebgl(canvas, () => elevRef.current);
    renderRef.current = render;
    render(performance.now());
    return () => {
      renderRef.current = null;
      dispose();
    };
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderRef.current?.(performance.now());
    if (prefersReduced || !inView) return;

    let raf = 0;
    const tick = (now: number) => {
      renderRef.current?.(now);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [inView, elevDeg]);

  return (
    <canvas
      ref={canvasRef}
      className="block h-[200px] w-full sm:h-[215px]"
      aria-label="Real-time WebGL GLSL atmospheric solar elevation shader from SolarShift Live"
    />
  );
};

export const OffTheClockShowcase: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(sectionRef, { threshold: 0.05 });
  const [tab, setTab] = useState<SpotlightTab>("vbt");
  const [liftId, setLiftId] = useState<LiftId>("deadlift");
  const [patched, setPatched] = useState<boolean>(true);
  const [elevDeg, setElevDeg] = useState<number>(6);

  const lift = LIFTS.find((l) => l.id === liftId) ?? LIFTS[0];
  const solarPhase =
    elevDeg < -6 ? "Astronomical Night" : elevDeg < 10 ? "Golden Horizon" : "Solar Daylight";

  return (
    <div ref={sectionRef} className="grid gap-5 lg:grid-cols-12">
      <article className="hairline-card flex flex-col justify-between gap-3.5 rounded-2xl p-5 sm:p-6 lg:col-span-7">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/[0.08] bg-[#090B10] p-1.5">
          {SPOTLIGHT_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs transition ${
                tab === item.id ? item.activeCls : "text-[#9BA4B8] hover:text-[#ECF0F8]"
              }`}
            >
              {item.id === "vbt" && <Dumbbell className="h-3.5 w-3.5 shrink-0" />}
              {item.id === "santro" && <Wrench className="h-3.5 w-3.5 shrink-0" />}
              {item.id === "solar" && <Sun className="h-3.5 w-3.5 shrink-0" />}
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#07090E]">
          {tab === "vbt" && <VbtCanvas inView={inView} lift={lift} />}
          {tab === "santro" && <SantroCanvas inView={inView} patched={patched} />}
          {tab === "solar" && <SolarCanvas inView={inView} elevDeg={elevDeg} />}
        </div>

        {tab === "vbt" && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {LIFTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLiftId(item.id)}
                  className={`min-h-[36px] rounded-lg px-2.5 py-1 font-mono text-xs tabular-nums transition ${
                    liftId === item.id
                      ? "bg-amber-500/20 font-semibold text-amber-300 ring-1 ring-amber-400/50"
                      : "border border-white/[0.08] bg-[#090B10] text-[#9BA4B8] hover:text-[#ECF0F8]"
                  }`}
                >
                  {item.pill}
                </button>
              ))}
            </div>
            <span className="font-mono text-[11px] text-[#647087]">RAW · BAREFOOT · HOME RACK</span>
          </div>
        )}

        {tab === "santro" && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setPatched((p) => !p)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1 font-mono text-xs font-semibold transition ${
                patched
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-rose-500/40 bg-rose-500/15 text-rose-300"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {patched ? "I2C Clean Gain (-18 dB)" : "Stock Preamp Hiss"}
            </button>
            <span className="font-mono text-[11px] text-[#647087]">fix_bootmode.ko · cd3313_ctl</span>
          </div>
        )}

        {tab === "solar" && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex min-w-[190px] flex-1 items-center gap-3 rounded-lg border border-white/[0.08] bg-[#090B10] px-3 py-1.5">
              <span className="shrink-0 font-mono text-[11px] font-semibold uppercase text-[#9BA4B8]">
                Solar Angle
              </span>
              <input
                aria-label="Solar Elevation Angle Degrees"
                type="range"
                min={-18}
                max={65}
                step={1}
                value={elevDeg}
                onChange={(e) => setElevDeg(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
            <span className="font-mono text-xs text-emerald-300 tabular-nums">
              {elevDeg > 0 ? `+${elevDeg}°` : `${elevDeg}°`} · {solarPhase}
            </span>
          </div>
        )}
      </article>

      <article className="hairline-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:p-6 lg:col-span-5">
        <div className="space-y-4">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Off-Desk Principles
            </span>
            <h3 className="mt-1 font-display text-xl font-bold text-[#ECF0F8]">
              Why I Build This Way
            </h3>
          </div>
          <div className="space-y-3">
            {PRINCIPLES.map((item) => (
              <div key={item.code} className="rounded-xl border border-white/[0.06] bg-[#090B10] p-3.5">
                <div className={`font-mono text-[11px] font-bold tracking-wider ${item.accent}`}>
                  {item.code}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#9BA4B8]">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-white/[0.06] pt-3 font-mono text-[11px] tracking-wider text-[#647087]">
          OWN THE SPEC · READ THE WIRE · REMOVE DAILY FRICTION
        </div>
      </article>
    </div>
  );
};
