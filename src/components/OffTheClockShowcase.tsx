import React, { useEffect, useRef, useState } from "react";
import { Cpu, Dumbbell, ShieldCheck, Sun, Wrench } from "lucide-react";

/* ============================================================================
 * 1. HOME-GYM POWERLIFTING: MACHINED OLYMPIC SLEEVE & VBT BAR-PATH CONSOLE
 * ========================================================================== */
type LiftId = "deadlift" | "squat" | "bench";

interface LiftSpec {
  id: LiftId;
  label: string;
  weightKg: number;
  platesPerSide: number[]; // exact calibrated plates per side on a 20 kg bar
  meanVel: number;
  peakForceN: number;
  setupTag: string;
}

const LIFTS: LiftSpec[] = [
  {
    id: "deadlift",
    label: "Deadlift",
    weightKg: 155,
    platesPerSide: [20, 20, 20, 5, 2.5], // 20 + 2 * 67.5 = 155 kg
    meanVel: 0.38,
    peakForceN: 1860,
    setupTag: "RAW · BAREFOOT · BELT",
  },
  {
    id: "squat",
    label: "Back Squat",
    weightKg: 120,
    platesPerSide: [20, 20, 10], // 20 + 2 * 50 = 120 kg
    meanVel: 0.46,
    peakForceN: 1480,
    setupTag: "BAREFOOT · BELT · FULL DEPTH",
  },
  {
    id: "bench",
    label: "Bench Press",
    weightKg: 70,
    platesPerSide: [20, 5], // 20 + 2 * 25 = 70 kg
    meanVel: 0.41,
    peakForceN: 890,
    setupTag: "RAW · J-CURVE PRESS",
  },
];

function plateVisualSpec(kg: number): {
  height: number;
  width: number;
  rim: string;
  body: string;
} {
  if (kg >= 20) return { height: 116, width: 17, rim: "#F59E0B", body: "#151A26" };
  if (kg >= 10) return { height: 92, width: 14, rim: "#10B981", body: "#171E2C" };
  if (kg >= 5) return { height: 68, width: 11, rim: "#38BDF8", body: "#1A2232" };
  return { height: 52, width: 9, rim: "#E2E8F0", body: "#1E2738" };
}

// Anatomically accurate sagittal bar-path coordinates (normalized x in -1..1, y in 0..1 bottom->top)
function sampleBarPath(lift: LiftId, u: number, descending: boolean): { x: number; y: number } {
  // u = 0 at bottom of ROM, u = 1 at top lockout
  if (lift === "deadlift") {
    // Tight vertical mid-foot pull hugging shins with subtle lockout hip-through
    const x = descending ? -0.04 * (1 - u) : -0.08 * Math.sin(u * Math.PI);
    return { x, y: u };
  }
  if (lift === "squat") {
    // Controlled descent over mid-foot; concentric drive slightly back through sticking point
    const x = descending
      ? 0.14 * (1 - u)
      : 0.14 * (1 - u) - 0.09 * Math.sin(u * Math.PI);
    return { x, y: u };
  }
  // Bench press: genuine biomechanical J-curve!
  // Descends forward to lower sternum (+0.44 toward feet at u=0), drives back toward shoulders first, then vertical lockout (x=0 at u=1)
  const x = descending
    ? 0.44 * Math.pow(1 - u, 0.85)
    : 0.44 * Math.pow(1 - u, 1.65);
  return { x, y: u };
}

const PowerliftingVbtConsole: React.FC = () => {
  const [liftId, setLiftId] = useState<LiftId>("deadlift");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lift = LIFTS.find((l) => l.id === liftId) ?? LIFTS[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const mountTime = performance.now();

    const draw = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = rect.width || 480;
      const h = rect.height || 195;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Background subtle instrument grid
      ctx.strokeStyle = "rgba(255,255,255,0.035)";
      ctx.lineWidth = 1;
      for (let gx = 24; gx < w; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 24; gy < h; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      const elapsed = (now - mountTime) / 1000;
      const slideIn = prefersReduced ? 1 : Math.min(1, elapsed / 0.42);
      const easeOut = 1 - Math.pow(1 - slideIn, 3);

      const splitX = Math.round(w * 0.52);
      const cy = Math.round(h * 0.54);

      // Divider
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.beginPath();
      ctx.moveTo(splitX, 14);
      ctx.lineTo(splitX, h - 14);
      ctx.stroke();

      // Zone headers
      ctx.font = "600 10px 'JetBrains Mono', monospace";
      ctx.fillStyle = "#647087";
      ctx.fillText("20KG OLYMPIC SLEEVE (PER SIDE)", 14, 18);
      ctx.fillText("SAGITTAL VBT BAR-PATH", splitX + 14, 18);

      /* --- LEFT: MACHINED STEEL OLYMPIC BARBELL SLEEVE & CALIBRATED PLATES --- */
      const shaftGrad = ctx.createLinearGradient(0, cy - 8, 0, cy + 8);
      shaftGrad.addColorStop(0, "#475569");
      shaftGrad.addColorStop(0.35, "#E2E8F0");
      shaftGrad.addColorStop(0.7, "#64748B");
      shaftGrad.addColorStop(1, "#1E293B");

      // Inner 28.5mm knurled shaft
      ctx.fillStyle = shaftGrad;
      ctx.beginPath();
      ctx.roundRect(12, cy - 5, 34, 10, 2);
      ctx.fill();

      // Inner sleeve collar flange
      const flangeX = 44;
      ctx.fillStyle = shaftGrad;
      ctx.beginPath();
      ctx.roundRect(flangeX, cy - 18, 9, 36, 2);
      ctx.fill();

      // 50mm machined loading sleeve
      const sleeveLen = Math.max(96, splitX - flangeX - 24);
      const sleeveGrad = ctx.createLinearGradient(0, cy - 9, 0, cy + 9);
      sleeveGrad.addColorStop(0, "#64748B");
      sleeveGrad.addColorStop(0.3, "#F8FAFC");
      sleeveGrad.addColorStop(0.65, "#64748B");
      sleeveGrad.addColorStop(1, "#0F172A");
      ctx.fillStyle = sleeveGrad;
      ctx.beginPath();
      ctx.roundRect(flangeX + 9, cy - 8, sleeveLen, 16, 3);
      ctx.fill();

      // Stack calibrated plates flush against collar flange
      let cursorX = flangeX + 10;
      lift.platesPerSide.forEach((kg, idx) => {
        const spec = plateVisualSpec(kg);
        const offsetSlide = (1 - easeOut) * (22 + idx * 14);
        const px = cursorX + offsetSlide;
        const py = cy - spec.height / 2;

        // Cast shadow
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.beginPath();
        ctx.roundRect(px + 2, py + 3, spec.width, spec.height, 3);
        ctx.fill();

        // Anodized iron body
        const pGrad = ctx.createLinearGradient(px, py, px + spec.width, py);
        pGrad.addColorStop(0, "#242D40");
        pGrad.addColorStop(0.5, spec.body);
        pGrad.addColorStop(1, "#0B0E15");
        ctx.fillStyle = pGrad;
        ctx.strokeStyle = spec.rim;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(px, py, spec.width, spec.height, 3);
        ctx.fill();
        ctx.stroke();

        // Center machined hub ring
        ctx.fillStyle = "rgba(255,255,255,0.14)";
        ctx.fillRect(px + 1.5, cy - 10, spec.width - 3, 20);

        // Engraved kg label
        if (spec.width >= 11) {
          ctx.fillStyle = "#ECF0F8";
          ctx.font = "700 8.5px 'JetBrains Mono', monospace";
          ctx.textAlign = "center";
          ctx.fillText(String(kg), px + spec.width / 2, py + 12);
          ctx.textAlign = "left";
        }

        cursorX += spec.width + 2;
      });

      // Competition lock-jaw collar
      const lockX = cursorX + (1 - easeOut) * 34;
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(lockX, cy - 14, 10, 28, 2);
      ctx.fill();
      ctx.stroke();

      // Bottom plate math summary
      const perSideKg = (lift.weightKg - 20) / 2;
      ctx.fillStyle = "#9BA4B8";
      ctx.font = "500 10px 'JetBrains Mono', monospace";
      ctx.fillText(`20kg + 2×${perSideKg}kg = ${lift.weightKg}kg`, 14, h - 12);

      /* --- RIGHT: BIOMECHANICAL SAGITTAL BAR-PATH & VELOCITY TRACE --- */
      const plotCx = splitX + (w - splitX) * 0.48;
      const plotTop = 36;
      const plotBot = h - 32;
      const plotH = plotBot - plotTop;
      const xScale = Math.min(44, (w - splitX) * 0.28);

      // Vertical mid-foot plumb line
      ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(plotCx, plotTop - 4);
      ctx.lineTo(plotCx, plotBot + 6);
      ctx.stroke();

      // Parallel / chest reference marker
      ctx.strokeStyle = "rgba(16, 185, 129, 0.25)";
      ctx.beginPath();
      ctx.moveTo(plotCx - xScale, plotBot);
      ctx.lineTo(plotCx + xScale, plotBot);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw full ideal eccentric (muted cyan) & concentric (emerald/amber) loop
      const drawCurve = (descending: boolean, stroke: string, width: number) => {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const u = i / 40;
          const pt = sampleBarPath(lift.id, u, descending);
          const sx = plotCx + pt.x * xScale;
          const sy = plotBot - pt.y * plotH;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      };

      drawCurve(true, "rgba(56, 189, 248, 0.32)", 1.5);
      drawCurve(false, "rgba(16, 185, 129, 0.85)", 2.2);

      // Live rep tracer dot
      const cycle = prefersReduced ? 0.72 : (now / 2600) % 1;
      const descending = lift.id === "deadlift" ? cycle > 0.55 : cycle < 0.48;
      let u = 1;
      if (lift.id === "deadlift") {
        // Pull from floor (0 -> 1) then controlled return (1 -> 0)
        u =
          cycle <= 0.55
            ? 0.5 - 0.5 * Math.cos((cycle / 0.55) * Math.PI)
            : 0.5 + 0.5 * Math.cos(((cycle - 0.55) / 0.45) * Math.PI);
      } else {
        // Unrack at top (1 -> 0) then press/drive up (0 -> 1)
        u =
          cycle < 0.48
            ? 0.5 + 0.5 * Math.cos((cycle / 0.48) * Math.PI)
            : 0.5 - 0.5 * Math.cos(((cycle - 0.48) / 0.52) * Math.PI);
      }

      const activePt = sampleBarPath(lift.id, u, descending);
      const tx = plotCx + activePt.x * xScale;
      const ty = plotBot - activePt.y * plotH;

      // Glowing tracer
      const glow = ctx.createRadialGradient(tx, ty, 1, tx, ty, 13);
      glow.addColorStop(0, "rgba(245, 158, 11, 0.9)");
      glow.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(tx, ty, 13, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.arc(tx, ty, 4.2, 0, Math.PI * 2);
      ctx.fill();

      // Instantaneous concentric velocity readout
      const instVel = descending
        ? -(lift.meanVel * 0.85 * Math.sin(u * Math.PI)).toFixed(2)
        : +(lift.meanVel * (0.45 + 0.85 * Math.sin(u * Math.PI))).toFixed(2);

      ctx.fillStyle = "#10B981";
      ctx.font = "700 10.5px 'JetBrains Mono', monospace";
      ctx.fillText(
        `${instVel >= 0 ? "+" : ""}${instVel.toFixed(2)} m/s · ${lift.peakForceN} N`,
        splitX + 14,
        h - 12
      );

      ctx.restore();
      if (!prefersReduced) {
        raf = window.requestAnimationFrame(draw);
      }
    };

    raf = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(raf);
  }, [lift]);

  return (
    <article className="hairline-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Dumbbell className="h-4 w-4 text-amber-400" />
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-400">
            Home-Gym Barbell &amp; VBT
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#647087]">{lift.setupTag}</span>
      </div>

      {/* Lift PR Switcher */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/[0.08] bg-[#090B10] p-1">
        {LIFTS.map((item) => {
          const active = item.id === lift.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setLiftId(item.id)}
              className={`min-h-[38px] rounded-lg px-2 py-1.5 text-center font-mono text-xs transition ${
                active
                  ? "bg-amber-500 font-bold text-slate-950"
                  : "text-[#9BA4B8] hover:text-[#ECF0F8]"
              }`}
            >
              <span className="block text-[11px]">{item.label}</span>
              <span className="tabular-nums font-bold">{item.weightKg} kg</span>
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#07090E]">
        <canvas
          ref={canvasRef}
          className="block h-[195px] w-full"
          aria-label={`Calibrated Olympic sleeve plate loading and sagittal VBT bar-path for ${lift.weightKg} kg ${lift.label}`}
        />
      </div>

      <p className="text-sm leading-relaxed text-[#9BA4B8]">
        Gravity doesn&apos;t negotiate with slide decks—lifting raw in the home rack keeps discipline honest.
      </p>
    </article>
  );
};

/* ============================================================================
 * 2. 2005 HYUNDAI SANTRO (16 YRS): I2C HARDWARE DSP & KERNEL LOGIC ANALYZER
 * ========================================================================== */
type SantroTab = "dsp" | "kernel" | "wrench";

const WRENCH_LOG = [
  { tag: "COOLING & BELTS", note: "Radiator service, coolant flushes & drive belts for Karachi summers." },
  { tag: "IGNITION & SENSORS", note: "Plugs, throttle/sensor diagnostics, custom harness & optics." },
  { tag: "KERNEL ACC FIX", note: "Wrote fix_bootmode.ko to clear stuck PMIC flags on ignition sleep." },
  { tag: "I2C CLEAN GAIN", note: "Built cd3313_ctl over /dev/i2c-1 (0x44) to drop amp hiss by 18 dB." },
];

const SantroHardwareConsole: React.FC = () => {
  const [tab, setTab] = useState<SantroTab>("dsp");
  const [patched, setPatched] = useState<boolean>(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (tab === "wrench") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const draw = (ts: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = rect.width || 480;
      const h = rect.height || 170;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const t = ts / 1000;

      if (tab === "dsp") {
        // 28-band I2C CD3313 spectrum + noise floor comparison
        ctx.font = "600 10px 'JetBrains Mono', monospace";
        ctx.fillStyle = patched ? "#10B981" : "#F59E0B";
        ctx.fillText(
          patched
            ? "I2C 0x44 · cd3313_ctl MASTER_ATTEN=-6dB · FLOOR -72 dBFS"
            : "STOCK HEADUNIT PREAMP · +14dB GAIN HISS · FLOOR -54 dBFS",
          14,
          18
        );

        const padL = 16;
        const padR = 16;
        const topY = 30;
        const botY = h - 22;
        const plotH = botY - topY;
        const bands = 26;
        const step = (w - padL - padR) / bands;

        // Reference hiss threshold line
        const floorRatio = patched ? 0.14 : 0.44;
        const floorY = botY - floorRatio * plotH;
        ctx.strokeStyle = patched ? "rgba(16, 185, 129, 0.35)" : "rgba(244, 63, 94, 0.5)";
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(padL, floorY);
        ctx.lineTo(w - padR, floorY);
        ctx.stroke();
        ctx.setLineDash([]);

        for (let i = 0; i < bands; i++) {
          const signal =
            0.38 * Math.max(0, Math.sin(t * 2.7 + i * 0.42)) * Math.exp(-i * 0.035) +
            0.22 * Math.max(0, Math.cos(t * 4.1 - i * 0.3));
          const hissJitter = patched
            ? 0.03 * Math.abs(Math.sin(t * 5 + i * 1.7))
            : 0.14 * Math.abs(Math.sin(t * 13 + i * 2.3));
          const level = Math.min(0.95, floorRatio + signal + hissJitter);
          const barH = level * plotH;
          const bx = padL + i * step + 2;
          const bw = Math.max(4, step - 4);

          const grad = ctx.createLinearGradient(0, botY - barH, 0, botY);
          if (patched) {
            grad.addColorStop(0, "#38BDF8");
            grad.addColorStop(1, "rgba(16, 185, 129, 0.35)");
          } else {
            grad.addColorStop(0, "#FB7185");
            grad.addColorStop(1, "rgba(245, 158, 11, 0.4)");
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(bx, botY - barH, bw, barH, 2);
          ctx.fill();
        }

        ctx.fillStyle = "#647087";
        ctx.font = "500 9.5px 'JetBrains Mono', monospace";
        ctx.fillText("20 Hz", padL, h - 6);
        ctx.fillText("1 kHz", w * 0.48, h - 6);
        ctx.fillText("20 kHz", w - 48, h - 6);
      } else {
        // 3-Channel Digital Logic Analyzer: IGN_ACC, PMIC_BOOT_FLAG, SYSTEM_STATE
        ctx.font = "600 10px 'JetBrains Mono', monospace";
        ctx.fillStyle = patched ? "#38BDF8" : "#FB7185";
        ctx.fillText(
          patched
            ? "fix_bootmode.ko LOADED · ACC WAKE < 2ms · 0 BOOTLOOPS"
            : "STOCK MT8163 KERNEL · STUCK PMIC FLAG · COLD BOOTLOOP",
          14,
          18
        );

        const traces = [
          { name: "IGN_12V", yBase: 54, color: "#38BDF8" },
          { name: "BOOT_REG", yBase: 100, color: patched ? "#10B981" : "#F59E0B" },
          { name: "HU_STATE", yBase: 146, color: patched ? "#10B981" : "#FB7185" },
        ];

        const leftX = 76;
        const plotW = w - leftX - 16;

        traces.forEach((tr, idx) => {
          ctx.fillStyle = "#9BA4B8";
          ctx.font = "600 9.5px 'JetBrains Mono', monospace";
          ctx.fillText(tr.name, 12, tr.yBase - 4);

          ctx.strokeStyle = tr.color;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let px = 0; px <= plotW; px += 3) {
            const phase = ((px / plotW) * 2.2 + (prefersReduced ? 0.2 : t * 0.35)) % 1;
            let high = 0;
            if (idx === 0) {
              // Ignition key cycle: ON -> SLEEP -> WAKE
              high = phase < 0.32 || phase > 0.62 ? 1 : 0;
            } else if (idx === 1) {
              // PMIC boot flag: cleared instantly if patched, stuck high if stock
              high = patched ? (phase > 0.32 && phase < 0.35 ? 1 : 0) : phase > 0.32 ? 1 : 0;
            } else {
              // System resume: smooth wake vs sawtooth crash-reboot loop
              high = patched
                ? phase < 0.33 || phase > 0.63
                  ? 1
                  : 0.15
                : phase < 0.32
                  ? 1
                  : phase > 0.62
                    ? ((phase * 18) % 1) * 0.85
                    : 0;
            }
            const y = tr.yBase - high * 18;
            if (px === 0) ctx.moveTo(leftX + px, y);
            else ctx.lineTo(leftX + px, y);
          }
          ctx.stroke();
        });
      }

      ctx.restore();
      if (!prefersReduced) {
        raf = window.requestAnimationFrame(draw);
      }
    };

    raf = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(raf);
  }, [tab, patched]);

  return (
    <article className="hairline-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wrench className="h-4 w-4 text-sky-400" />
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
            2005 Santro · 16 Years Alive
          </span>
        </div>
        {tab !== "wrench" && (
          <button
            type="button"
            onClick={() => setPatched((p) => !p)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
              patched
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : "border-rose-500/40 bg-rose-500/15 text-rose-300"
            }`}
          >
            {patched ? "Patched: ON" : "Stock Bug: ON"}
          </button>
        )}
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/[0.08] bg-[#090B10] p-1">
        {(
          [
            { id: "dsp", label: "I2C DSP Gain" },
            { id: "kernel", label: "ACC Kernel" },
            { id: "wrench", label: "16-Yr Log" },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setTab(m.id)}
            className={`min-h-[38px] rounded-lg px-2 py-1.5 font-mono text-xs font-medium transition ${
              tab === m.id
                ? "bg-sky-500 font-bold text-slate-950"
                : "text-[#9BA4B8] hover:text-[#ECF0F8]"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {tab === "wrench" ? (
        <div className="grid h-[195px] grid-cols-2 gap-2 overflow-auto rounded-xl border border-white/[0.08] bg-[#07090E] p-3">
          {WRENCH_LOG.map((row) => (
            <div
              key={row.tag}
              className="flex flex-col justify-between rounded-lg border border-white/[0.06] bg-[#10141E] p-2.5"
            >
              <span className="font-mono text-[10px] font-bold text-sky-400">{row.tag}</span>
              <p className="mt-1 text-xs leading-snug text-[#9BA4B8]">{row.note}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#07090E]">
          <canvas
            ref={canvasRef}
            className="block h-[195px] w-full"
            aria-label="Automotive I2C CD3313 hardware DSP spectrum and MT8163 ACC sleep/wake kernel analyzer"
          />
        </div>
      )}

      <p className="text-sm leading-relaxed text-[#9BA4B8]">
        Kept the same 2005 Hyundai Santro running since age 14—from radiator and sensor wrenching to writing its headunit&apos;s kernel and I2C audio patches.
      </p>
    </article>
  );
};

/* ============================================================================
 * 3. REAL-TIME GPU WEBGL GLSL ATMOSPHERIC SHADER (SOLARSHIFT LIVE & AI)
 * ========================================================================== */
const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
uniform vec2 u_res;
uniform float u_elev;
uniform float u_time;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / max(u_res.y, 1.0);

  // Normalize solar elevation (-18..65 deg -> 0..1)
  float e = clamp((u_elev + 18.0) / 83.0, 0.0, 1.0);
  float horizonY = 0.24;

  // Sky palette interpolation: astronomical night -> golden dawn -> zenith cyan
  vec3 nightTop = vec3(0.025, 0.038, 0.082);
  vec3 nightHor = vec3(0.055, 0.082, 0.165);
  vec3 dawnTop  = vec3(0.11, 0.18, 0.36);
  vec3 dawnHor  = vec3(0.92, 0.46, 0.16);
  vec3 dayTop   = vec3(0.07, 0.29, 0.58);
  vec3 dayHor   = vec3(0.38, 0.73, 0.94);

  float dawnWeight = smoothstep(0.05, 0.28, e) * (1.0 - smoothstep(0.30, 0.62, e));
  float dayWeight  = smoothstep(0.28, 0.68, e);

  vec3 topCol = mix(nightTop, dayTop, dayWeight) + dawnTop * dawnWeight * 0.55;
  vec3 horCol = mix(nightHor, dayHor, dayWeight);
  horCol = mix(horCol, dawnHor, dawnWeight);

  float skyGrad = pow(clamp((uv.y - horizonY) / (1.0 - horizonY), 0.0, 1.0), 0.68);
  vec3 col = mix(horCol, topCol, skyGrad);

  // Sun position & Mie corona
  float sunY = horizonY + mix(-0.08, 0.62, e);
  vec2 sunPos = vec2(0.66 + 0.06 * sin(u_time * 0.25), sunY);
  vec2 d = vec2((uv.x - sunPos.x) * aspect, uv.y - sunPos.y);
  float dist = length(d);

  vec3 sunColor = mix(vec3(1.0, 0.48, 0.16), vec3(1.0, 0.96, 0.86), dayWeight);
  float glow = exp(-dist * 5.2) * (0.35 + 0.55 * smoothstep(0.06, 0.35, e));
  float disc = smoothstep(0.048, 0.036, dist) * smoothstep(0.08, 0.22, e);
  col += sunColor * (glow + disc * 1.15);

  // Stars at negative solar elevation
  float nightVis = 1.0 - smoothstep(0.08, 0.30, e);
  if (nightVis > 0.01 && uv.y > horizonY + 0.04) {
    vec2 grid = floor(uv * vec2(74.0, 38.0));
    float h = hash(grid);
    if (h > 0.965) {
      float twinkle = 0.55 + 0.45 * sin(u_time * 2.2 + h * 40.0);
      col += vec3(0.78, 0.88, 1.0) * nightVis * twinkle * smoothstep(horizonY, 0.6, uv.y);
    }
  }

  // Layered ridge silhouette & calm water reflection below horizonY
  float ridge = horizonY + 0.032 * sin(uv.x * 8.5 + 0.6) + 0.016 * sin(uv.x * 21.0);
  if (uv.y < ridge && uv.y >= horizonY) {
    col = mix(vec3(0.03, 0.04, 0.07), vec3(0.07, 0.10, 0.16), dayWeight * 0.5);
  } else if (uv.y < horizonY) {
    float wy = (horizonY - uv.y) / horizonY;
    float ripple = 0.012 * sin(wy * 46.0 - u_time * 2.4);
    float reflDist = abs((uv.x + ripple - sunPos.x) * aspect);
    vec3 waterBase = mix(horCol * 0.42, topCol * 0.35, wy);
    float shimmer = exp(-reflDist * 9.0) * (1.0 - wy * 0.6) * smoothstep(0.06, 0.32, e);
    col = waterBase + sunColor * shimmer * 0.65;
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

const SolarGlslConsole: React.FC = () => {
  const [elevDeg, setElevDeg] = useState<number>(6);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const elevRef = useRef<number>(elevDeg);
  elevRef.current = elevDeg;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl");
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    if (!gl) {
      // Crisp 2D gradient fallback if WebGL is disabled
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const draw2d = () => {
        const w = (canvas.width = 480);
        const h = (canvas.height = 155);
        const e = Math.max(0, Math.min(1, (elevRef.current + 18) / 83));
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, e > 0.4 ? "#124A94" : "#0A1024");
        g.addColorStop(0.75, e > 0.2 ? "#EA7529" : "#162447");
        g.addColorStop(1, "#090D16");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      };
      draw2d();
      return;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const prog = gl.createProgram()!;
    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uElev = gl.getUniformLocation(prog, "u_elev");
    const uTime = gl.getUniformLocation(prog, "u_time");

    const t0 = performance.now();
    const render = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const cw = Math.max(1, Math.round((rect.width || 460) * dpr));
      const ch = Math.max(1, Math.round((rect.height || 155) * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
        gl.viewport(0, 0, cw, ch);
      }
      gl.uniform2f(uRes, cw, ch);
      gl.uniform1f(uElev, elevRef.current);
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!prefersReduced) {
        raf = window.requestAnimationFrame(render);
      }
    };

    raf = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(raf);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [elevDeg]);

  const phaseLabel =
    elevDeg < -6
      ? "Astronomical Night"
      : elevDeg < 10
        ? "Golden Horizon"
        : "Solar Daylight";

  return (
    <article className="hairline-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sun className="h-4 w-4 text-amber-400" />
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-400">
            Live GLSL Shader &amp; Daily AI
          </span>
        </div>
        <span className="font-mono text-xs text-amber-300 tabular-nums">
          {elevDeg > 0 ? `+${elevDeg}°` : `${elevDeg}°`} · {phaseLabel}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#07090E]">
        <canvas
          ref={canvasRef}
          className="block h-[155px] w-full"
          aria-label="Real-time WebGL GLSL atmospheric solar elevation shader from SolarShift Live"
        />
      </div>

      <label
        title="Scrub solar elevation angle in degrees to drive the live WebGL fragment shader"
        className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#090B10] px-3.5 py-2"
      >
        <span className="shrink-0 font-mono text-[11px] font-semibold text-[#9BA4B8] uppercase">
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
          className="w-full accent-amber-400"
        />
      </label>

      <p className="text-sm leading-relaxed text-[#9BA4B8]">
        From real-time KDE GLSL shaders to multi-LLM wearable health tools and FTS5 AI memory—I build software to remove daily friction.
      </p>
    </article>
  );
};

/* ============================================================================
 * 4. PHOENIX MULTI-SEAT LINUX RIG: AMD DUAL-CCX L3 ISOLATION CONSOLE
 * ========================================================================== */
const PhoenixMultiseatConsole: React.FC = () => {
  const [isolated, setIsolated] = useState<boolean>(true);
  const [tick, setTick] = useState<number>(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => setTick((v) => (v + 1) % 60), 420);
    return () => window.clearInterval(id);
  }, []);

  const ccx0Loads = [62, 48, 71, 35].map((b, i) =>
    Math.min(96, Math.max(18, b + (((tick + i * 7) % 5) - 2) * 6))
  );
  const ccx1Loads = isolated
    ? [78, 82, 76, 80].map((b, i) => b + (((tick + i * 3) % 3) - 1) * 2)
    : [94, 42, 98, 51].map((b, i) =>
        Math.min(99, Math.max(25, b + (((tick + i * 11) % 7) - 3) * 8))
      );

  return (
    <article className="hairline-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-emerald-400" />
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Arch Linux &amp; Phoenix 4K 144Hz
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsolated((v) => !v)}
          title="Toggle dynamic AMD CCX/L3 cache pinning and udev input isolation"
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition ${
            isolated
              ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
              : "border-amber-500/40 bg-amber-500/15 text-amber-300"
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          {isolated ? "CCX Guard: ON" : "Unpinned: Jitter"}
        </button>
      </div>

      {/* Dual-CCX Silicon Die Grid */}
      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-white/[0.08] bg-[#07090E] p-3.5 sm:grid-cols-2">
        <div className="rounded-lg border border-sky-500/25 bg-[#0C101A] p-3">
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span className="font-bold text-sky-400">CCX 0 · 32MB L3</span>
            <span className="text-[#9BA4B8]">DESK + AI</span>
          </div>
          <div className="mt-2.5 space-y-1.5">
            {ccx0Loads.map((pct, i) => (
              <div key={i} className="flex items-center gap-2 font-mono text-[10px]">
                <span className="w-7 text-[#647087]">C0{i}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-sky-400/80 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-7 text-right text-[#9BA4B8] tabular-nums">{pct}%</span>
              </div>
            ))}
          </div>
        </div>

        <div
          className={`rounded-lg border p-3 transition ${
            isolated
              ? "border-emerald-500/30 bg-[#0C1219]"
              : "border-amber-500/35 bg-[#151112]"
          }`}
        >
          <div className="flex items-center justify-between font-mono text-[10px]">
            <span className={isolated ? "font-bold text-emerald-400" : "font-bold text-amber-400"}>
              CCX 1 · 32MB L3
            </span>
            <span className="text-[#9BA4B8]">4K 144HZ STREAM</span>
          </div>
          <div className="mt-2.5 space-y-1.5">
            {ccx1Loads.map((pct, i) => (
              <div key={i} className="flex items-center gap-2 font-mono text-[10px]">
                <span className="w-7 text-[#647087]">C1{i}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isolated ? "bg-emerald-400/85" : "bg-amber-400/85"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-7 text-right text-[#9BA4B8] tabular-nums">{pct}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#0B0F17] px-3 py-2 font-mono text-[11px] sm:col-span-2">
          <span className="text-[#9BA4B8]">
            {isolated ? "udev Seat Lock · Zero L3 Thrash" : "Cross-CCX Cache Eviction Spikes"}
          </span>
          <span className={`font-bold tabular-nums ${isolated ? "text-emerald-400" : "text-amber-400"}`}>
            {isolated ? "6.94 ms · 144.0 FPS" : "18.4 ms p99 Stutter"}
          </span>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-[#9BA4B8]">
        I daily-drive Linux and unwind on <em>Phoenix</em>—pinned per-CCX so 4K 144Hz couch Moonlight sessions never collide with desktop builds.
      </p>
    </article>
  );
};

export const OffTheClockShowcase: React.FC = () => {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <PowerliftingVbtConsole />
      <SantroHardwareConsole />
      <SolarGlslConsole />
      <PhoenixMultiseatConsole />
    </div>
  );
};
