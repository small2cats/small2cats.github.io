import React, { useState } from "react";
import { Wrench } from "lucide-react";

interface Hotspot {
  id: string;
  label: string;
  detail: string;
  cx: number;
  cy: number;
}

const HOTSPOTS: Hotspot[] = [
  {
    id: "rad",
    label: "Cooling & Belts",
    detail: "Radiator servicing, coolant flushes, drive belts, and keeping a 2005 daily driver dependable in Karachi heat.",
    cx: 268,
    cy: 122,
  },
  {
    id: "sensors",
    label: "Sensors & Ignition",
    detail: "Spark plugs, throttle/sensor calibrations, custom wiring fixes, and replacing headlights cleanly.",
    cx: 222,
    cy: 106,
  },
  {
    id: "headunit",
    label: "Rooted Android Headunit",
    detail: "Installed an aftermarket unit + reverse camera, then rooted it, tuned I2C hardware DSP, and patched its sleep kernel module.",
    cx: 174,
    cy: 88,
  },
  {
    id: "camera",
    label: "16 Years & Counting",
    detail: "Kept this exact 2005 Hyundai Santro running since age 14—learning mechanics and embedded Linux side by side.",
    cx: 78,
    cy: 98,
  },
];

export const SantroBlueprintVisual: React.FC = () => {
  const [activeId, setActiveId] = useState<string>("headunit");
  const active = HOTSPOTS.find((h) => h.id === activeId) ?? HOTSPOTS[2];

  return (
    <div className="flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Wrench className="h-4 w-4 text-sky-400" />
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
            2005 Hyundai Santro · 16 Years Alive
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#647087]">Tap markers</span>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#090B10]">
        <svg
          viewBox="0 0 340 165"
          className="block h-auto w-full"
          role="img"
          aria-label="Interactive mechanical and electronics schematic of a 2005 Hyundai Santro hatchback"
        >
          {/* Subtle grid */}
          <line x1="18" y1="138" x2="322" y2="138" stroke="#1F2937" strokeWidth="1.5" />

          {/* Tall-boy compact hatchback silhouette */}
          <path
            d="M54 124 L54 92 L76 58 L184 52 L224 84 L280 94 L286 118 L272 126 L248 126 A22 22 0 0 0 204 126 L124 126 A22 22 0 0 0 80 126 Z"
            fill="#111827"
            stroke="#38BDF8"
            strokeOpacity="0.65"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Greenhouse / Windows */}
          <path
            d="M84 64 L132 60 L132 88 L68 88 Z M140 60 L180 58 L212 86 L140 88 Z"
            fill="#0B0E14"
            stroke="#334155"
            strokeWidth="1.2"
          />
          {/* Wheels */}
          <circle cx="102" cy="126" r="18" fill="#0B0E14" stroke="#64748B" strokeWidth="2.5" />
          <circle cx="102" cy="126" r="7" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.2" />
          <circle cx="226" cy="126" r="18" fill="#0B0E14" stroke="#64748B" strokeWidth="2.5" />
          <circle cx="226" cy="126" r="7" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.2" />

          {/* Interactive Hotspots */}
          {HOTSPOTS.map((h) => {
            const isSel = h.id === activeId;
            return (
              <g
                key={h.id}
                onClick={() => setActiveId(h.id)}
                style={{ cursor: "pointer" }}
              >
                <circle
                  cx={h.cx}
                  cy={h.cy}
                  r={isSel ? 12 : 9}
                  fill={isSel ? "rgba(245, 158, 11, 0.22)" : "rgba(56, 189, 248, 0.14)"}
                />
                <circle
                  cx={h.cx}
                  cy={h.cy}
                  r="4.5"
                  fill={isSel ? "#F59E0B" : "#38BDF8"}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {HOTSPOTS.map((h) => (
          <button
            key={h.id}
            type="button"
            onClick={() => setActiveId(h.id)}
            className={`min-h-[32px] rounded-md px-2.5 py-1 font-mono text-[11px] transition ${
              h.id === activeId
                ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/50"
                : "border border-white/[0.08] bg-[#090B10] text-[#9BA4B8] hover:text-[#ECF0F8]"
            }`}
          >
            {h.label}
          </button>
        ))}
      </div>

      <p className="text-sm leading-relaxed text-[#9BA4B8]">{active.detail}</p>
    </div>
  );
};
