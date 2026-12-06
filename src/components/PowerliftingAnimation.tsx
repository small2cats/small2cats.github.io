import React, { useEffect, useState } from "react";
import { Dumbbell } from "lucide-react";

type LiftMode = "squat" | "bench";

export const PowerliftingAnimation: React.FC = () => {
  const [mode, setMode] = useState<LiftMode>("squat");
  const [phase, setPhase] = useState<number>(0.25);
  const [reduced, setReduced] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setReduced(true);
      setPhase(0.75);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const cycleSec = mode === "squat" ? 3.2 : 2.6;
      const t = ((now - start) / 1000) % cycleSec;
      const norm = t / cycleSec; // 0..1
      // Smooth sine-eased descent (0 -> 1 -> 0) with brief pause at top
      const smooth = 0.5 - 0.5 * Math.cos(norm * Math.PI * 2);
      setPhase(smooth);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [mode]);

  // Squat kinematics (viewBox 0 0 340 220)
  // phase 0 = lockout standing, phase 1 = bottom below parallel
  const squatDrop = phase * 52;
  const hipX = 148 - phase * 18;
  const hipY = 104 + squatDrop;
  const shoulderX = 158 + phase * 14;
  const shoulderY = 66 + squatDrop * 0.92;
  const kneeX = 178 + phase * 8;
  const kneeY = 142 + phase * 6;
  const barSquatY = shoulderY - 3;
  const barSquatX = shoulderX - 4;

  // Bench kinematics (viewBox 0 0 340 220)
  // phase 0 = lockout overhead, phase 1 = touch chest
  const benchDrop = phase * 40;
  const benchBarY = 92 + benchDrop;
  const elbowX = 150 - phase * 12;
  const elbowY = 122 + phase * 16;

  return (
    <div className="flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Dumbbell className="h-4 w-4 text-amber-400" />
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-400">
            Raw Home-Gym Sessions
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#090B10] p-1">
          <button
            type="button"
            onClick={() => setMode("squat")}
            className={`min-h-[32px] rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition ${
              mode === "squat"
                ? "bg-amber-500 text-slate-950"
                : "text-[#9BA4B8] hover:text-[#ECF0F8]"
            }`}
          >
            Back Squat
          </button>
          <button
            type="button"
            onClick={() => setMode("bench")}
            className={`min-h-[32px] rounded-md px-2.5 py-1 font-mono text-[11px] font-medium transition ${
              mode === "bench"
                ? "bg-amber-500 text-slate-950"
                : "text-[#9BA4B8] hover:text-[#ECF0F8]"
            }`}
          >
            Bench Press
          </button>
        </div>
      </div>

      {/* Stylized Vector Rack + Lifter */}
      <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#090B10]">
        <svg
          viewBox="0 0 340 215"
          className="block h-auto w-full"
          role="img"
          aria-label={
            mode === "squat"
              ? "Stylized vector animation of a barefoot belted barbell back squat in a yellow-and-black power rack"
              : "Stylized vector animation of a raw flat barbell bench press in a yellow-and-black power rack"
          }
        >
          {/* Subtle tiled home-gym floor & grid */}
          <defs>
            <linearGradient id="rackYellow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#CA8A04" />
            </linearGradient>
          </defs>

          <line x1="20" y1="190" x2="320" y2="190" stroke="#252C3D" strokeWidth="2" />
          {[60, 110, 160, 210, 260].map((tx) => (
            <line
              key={tx}
              x1={tx}
              y1="190"
              x2={tx - 16}
              y2="206"
              stroke="#1A202E"
              strokeWidth="1"
            />
          ))}

          {/* Yellow & Black Half/Power Rack Frame */}
          {/* Rear upright */}
          <rect x="86" y="26" width="7" height="164" rx="1.5" fill="#1F2430" stroke="#333B4E" />
          {/* Main yellow uprights */}
          <rect x="116" y="22" width="9" height="168" rx="1.5" fill="url(#rackYellow)" />
          <rect x="220" y="22" width="9" height="168" rx="1.5" fill="url(#rackYellow)" />
          {/* Top black crossbar & base */}
          <rect x="84" y="22" width="147" height="7" rx="2" fill="#181C26" stroke="#374151" strokeWidth="1" />
          <rect x="84" y="185" width="150" height="6" rx="2" fill="#181C26" />
          {/* Black safety spotter arm */}
          <rect x="116" y="138" width="96" height="5" rx="1.5" fill="#11151F" stroke="#475569" strokeWidth="1" />
          {/* J-Cup accent */}
          <rect x="113" y="66" width="8" height="10" rx="1.5" fill="#0F172A" stroke="#64748B" strokeWidth="1" />

          {mode === "squat" ? (
            <g>
              {/* Depth parallel guide */}
              <line
                x1="132"
                y1={kneeY}
                x2="206"
                y2={kneeY}
                stroke={hipY >= kneeY - 2 ? "#10B981" : "#334155"}
                strokeDasharray="3 3"
                strokeWidth="1.2"
              />
              {hipY >= kneeY - 2 && (
                <text
                  x="212"
                  y={kneeY + 3}
                  fill="#10B981"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                >
                  DEPTH
                </text>
              )}

              {/* Barefoot athlete legs (ankle at 164, 188) */}
              <line
                x1="164"
                y1="188"
                x2={kneeX}
                y2={kneeY}
                stroke="#94A3B8"
                strokeWidth="8"
                strokeLinecap="round"
              />
              {/* Barefoot foot silhouette */}
              <path d="M158 188 L178 188 L174 184 L160 184 Z" fill="#E2E8F0" />
              {/* Thigh */}
              <line
                x1={kneeX}
                y1={kneeY}
                x2={hipX}
                y2={hipY}
                stroke="#CBD5E1"
                strokeWidth="10"
                strokeLinecap="round"
              />
              {/* Torso */}
              <line
                x1={hipX}
                y1={hipY}
                x2={shoulderX}
                y2={shoulderY}
                stroke="#1E293B"
                strokeWidth="14"
                strokeLinecap="round"
              />
              {/* Dark lifting belt around waist */}
              <line
                x1={hipX + (shoulderX - hipX) * 0.25 - 6}
                y1={hipY + (shoulderY - hipY) * 0.25}
                x2={hipX + (shoulderX - hipX) * 0.25 + 8}
                y2={hipY + (shoulderY - hipY) * 0.25 - 2}
                stroke="#0F172A"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <line
                x1={hipX + (shoulderX - hipX) * 0.25 - 5}
                y1={hipY + (shoulderY - hipY) * 0.25}
                x2={hipX + (shoulderX - hipX) * 0.25 + 7}
                y2={hipY + (shoulderY - hipY) * 0.25 - 2}
                stroke="#F59E0B"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              {/* Head */}
              <circle cx={shoulderX + 8} cy={shoulderY - 14} r="9" fill="#CBD5E1" />
              {/* Arm gripping bar */}
              <polyline
                points={`${shoulderX},${shoulderY} ${shoulderX - 10},${shoulderY + 14} ${barSquatX},${barSquatY + 2}`}
                fill="none"
                stroke="#94A3B8"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Chrome barbell + black tri-grip plates (side view profile + perspective end) */}
              <line
                x1={barSquatX - 38}
                y1={barSquatY}
                x2={barSquatX + 42}
                y2={barSquatY}
                stroke="#E2E8F0"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Black tri-grip outer plate silhouette */}
              <circle
                cx={barSquatX}
                cy={barSquatY}
                r="20"
                fill="#111318"
                stroke="#475569"
                strokeWidth="2"
              />
              {/* Tri-grip spoke cutouts */}
              <circle cx={barSquatX} cy={barSquatY - 11} r="3.2" fill="#090B10" />
              <circle cx={barSquatX - 9.5} cy={barSquatY + 6} r="3.2" fill="#090B10" />
              <circle cx={barSquatX + 9.5} cy={barSquatY + 6} r="3.2" fill="#090B10" />
              <circle cx={barSquatX} cy={barSquatY} r="4.5" fill="#94A3B8" />
            </g>
          ) : (
            <g>
              {/* Flat black bench */}
              <rect x="94" y="148" width="128" height="10" rx="3" fill="#181C26" stroke="#334155" />
              <rect x="114" y="158" width="8" height="32" fill="#1E2430" />
              <rect x="196" y="158" width="8" height="32" fill="#1E2430" />

              {/* Lifter lying raw on bench (no belt/sleeves, teal sleeveless accent) */}
              {/* Legs planted */}
              <polyline
                points="214,148 242,150 248,188"
                fill="none"
                stroke="#64748B"
                strokeWidth="9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Torso */}
              <line x1="138" y1="143" x2="212" y2="144" stroke="#0D9488" strokeWidth="13" strokeLinecap="round" />
              {/* Head */}
              <circle cx="122" cy="140" r="9" fill="#CBD5E1" />
              {/* Arm pressing bar + small watch accent on wrist */}
              <polyline
                points={`156,141 ${elbowX},${elbowY} 166,${benchBarY + 2}`}
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="166" cy={benchBarY + 6} r="2.2" fill="#10B981" />

              {/* Chrome Barbell & Black Tri-Grip Plates */}
              <line
                x1="128"
                y1={benchBarY}
                x2="206"
                y2={benchBarY}
                stroke="#E2E8F0"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle
                cx="166"
                cy={benchBarY}
                r="19"
                fill="#111318"
                stroke="#475569"
                strokeWidth="2"
              />
              <circle cx="166" cy={benchBarY - 10} r="3" fill="#090B10" />
              <circle cx="157" cy={benchBarY + 6} r="3" fill="#090B10" />
              <circle cx="175" cy={benchBarY + 6} r="3" fill="#090B10" />
              <circle cx="166" cy={benchBarY} r="4" fill="#94A3B8" />
            </g>
          )}

          {/* Subtle status readout inside SVG */}
          <text
            x="14"
            y="22"
            fill="#647087"
            fontSize="9.5"
            fontFamily="JetBrains Mono, monospace"
          >
            {mode === "squat"
              ? `BAREFOOT · BELT · ${reduced ? "PAUSED AT DEPTH" : "LIVE KINEMATICS"}`
              : `RAW · NO WRAPS/BELT · ${reduced ? "LOCKOUT" : "LIVE PRESS"}`}
          </text>
        </svg>
      </div>

      {/* PR Badges */}
      <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
        <span className="rounded-md border border-white/[0.08] bg-[#090B10] px-2.5 py-1 text-[#ECF0F8] tabular-nums">
          <strong className="text-amber-400">155 kg</strong> Deadlift
        </span>
        <span className="rounded-md border border-white/[0.08] bg-[#090B10] px-2.5 py-1 text-[#ECF0F8] tabular-nums">
          <strong className="text-emerald-400">120 kg</strong> Squat
        </span>
        <span className="rounded-md border border-white/[0.08] bg-[#090B10] px-2.5 py-1 text-[#ECF0F8] tabular-nums">
          <strong className="text-sky-400">70 kg</strong> Bench
        </span>
      </div>
    </div>
  );
};
