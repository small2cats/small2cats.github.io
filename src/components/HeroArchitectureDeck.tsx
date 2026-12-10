import React from "react";
import { Activity, Bot, Cpu, FileCode2, Gauge } from "lucide-react";

interface Layer {
  id: string;
  href: string;
  tag: string;
  title: string;
  badge: string;
  accent: string;
  hoverRing: string;
  icon: React.ReactNode;
}

const LAYERS: Layer[] = [
  {
    id: "specs",
    href: "#systems",
    tag: "DOMAIN & SPECS",
    title: "OMS, EMS & Engine Architecture",
    badge: "Algo · Order · Risk",
    accent: "text-amber-400",
    hoverRing:
      "hover:border-amber-500/45 hover:bg-amber-500/[0.07] focus-visible:border-amber-500/50 focus-visible:bg-amber-500/[0.07]",
    icon: <FileCode2 className="h-3.5 w-3.5 shrink-0 text-amber-400"/>,
  },
  {
    id: "perf",
    href: "#systems",
    tag: "UI PERFORMANCE",
    title: "SkiaSharp L2 Market-Data Rendering",
    badge: "2.4 ms avg · 5 ms p95",
    accent: "text-emerald-400",
    hoverRing:
      "hover:border-emerald-500/45 hover:bg-emerald-500/[0.07] focus-visible:border-emerald-500/50 focus-visible:bg-emerald-500/[0.07]",
    icon: <Gauge className="h-3.5 w-3.5 shrink-0 text-emerald-400"/>,
  },
  {
    id: "wasm",
    href: "#live-lab",
    tag: "AI-ORCHESTRATED LAB",
    title: "Spec-to-WASM Quantitative Desks",
    badge: "Live In-Browser ↓",
    accent: "text-sky-400",
    hoverRing:
      "hover:border-sky-500/45 hover:bg-sky-500/[0.07] focus-visible:border-sky-500/50 focus-visible:bg-sky-500/[0.07]",
    icon: <Cpu className="h-3.5 w-3.5 shrink-0 text-sky-400"/>,
  },
  {
    id: "ops",
    href: "#track-record",
    tag: "DELIVERY & QA OPS",
    title: "Multi-Agent AI & Verification Harness",
    badge: "MCP · 170+ UI Checks",
    accent: "text-emerald-300",
    hoverRing:
      "hover:border-emerald-400/45 hover:bg-emerald-500/[0.07] focus-visible:border-emerald-400/50 focus-visible:bg-emerald-500/[0.07]",
    icon: <Bot className="h-3.5 w-3.5 shrink-0 text-emerald-300"/>,
  },
];

export const HeroArchitectureDeck: React.FC = () => {
  return (
    <div className="relative max-w-full overflow-hidden rounded-2xl border border-white/[0.10] bg-[#0D111A]/95 p-4 shadow-[0_28px_80px_rgba(0,0,0,0.65)] backdrop-blur sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <Activity className="h-4 w-4 shrink-0 text-emerald-400"/>
          <span className="truncate font-mono text-xs font-semibold tracking-wider text-[#ECF0F8] uppercase">
            ARCHITECTURE SCOPE
          </span>
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-300">
          SPEC &rarr; SHIPPED
        </span>
      </div>

      <div className="mt-3.5 flex flex-col gap-2.5">
        {LAYERS.map((layer) => (
          <a
            key={layer.id}
            href={layer.href}
            className={`group flex min-w-0 flex-col gap-1 rounded-xl border border-white/[0.07] bg-[#090B10]/90 px-3.5 py-3 transition duration-200 focus-visible:outline-none ${layer.hoverRing}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <div className="flex min-w-0 items-center gap-1.5">
                {layer.icon}
                <span className="font-mono text-[10px] font-semibold tracking-wider text-[#9BA4B8]">
                  {layer.tag}
                </span>
              </div>
              <span
                className={`shrink-0 whitespace-nowrap font-mono text-xs font-bold tabular-nums ${layer.accent}`}
              >
                {layer.badge}
              </span>
            </div>
            <div className="font-display text-sm font-bold leading-snug text-[#ECF0F8]">
              {layer.title}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
