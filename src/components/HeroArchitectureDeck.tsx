import React, { useEffect, useRef, useState } from "react";
import { Activity, Bot, Cpu, FileCode2, Gauge } from "lucide-react";
import { useInView } from "./useInView";

interface Layer {
  id: string;
  href: string;
  tag: string;
  title: string;
  badge: string;
  accent: string;
  ring: string;
  icon: React.ReactNode;
}

const LAYERS: Layer[] = [
  {
    id: "specs",
    href: "#systems",
    tag: "01 · PRODUCT & SPECS",
    title: "OMS, EMS & Engine Architecture",
    badge: "Algo · Order · Risk",
    accent: "text-amber-400",
    ring: "border-amber-500/40 bg-amber-500/[0.08]",
    icon: <FileCode2 className="h-3.5 w-3.5 text-amber-400" />,
  },
  {
    id: "perf",
    href: "#systems",
    tag: "02 · PERFORMANCE",
    title: "Market-Data & UI Pipeline Diagnostics",
    badge: "Tick-to-Screen",
    accent: "text-emerald-400",
    ring: "border-emerald-500/40 bg-emerald-500/[0.08]",
    icon: <Gauge className="h-3.5 w-3.5 text-emerald-400" />,
  },
  {
    id: "wasm",
    href: "#live-lab",
    tag: "03 · QUANT PROTOTYPES",
    title: "Client-Side Rust + WebAssembly Engines",
    badge: "Live In-Browser ↓",
    accent: "text-sky-400",
    ring: "border-sky-500/40 bg-sky-500/[0.08]",
    icon: <Cpu className="h-3.5 w-3.5 text-sky-400" />,
  },
  {
    id: "ops",
    href: "#track-record",
    tag: "04 · DELIVERY OPS",
    title: "Evidence-Gated Multi-Agent AI & QA",
    badge: "MCP · Headless UI",
    accent: "text-emerald-300",
    ring: "border-emerald-400/40 bg-emerald-500/[0.08]",
    icon: <Bot className="h-3.5 w-3.5 text-emerald-300" />,
  },
];

export const HeroArchitectureDeck: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(containerRef, { threshold: 0.05 });
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !inView) return;
    const timer = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % LAYERS.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [inView]);

  return (
    <div
      ref={containerRef}
      className="relative rounded-2xl border border-white/[0.10] bg-[#0D111A]/95 p-4 shadow-[0_28px_80px_rgba(0,0,0,0.65)] backdrop-blur sm:p-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <Activity className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="truncate font-mono text-xs font-semibold tracking-wider text-[#ECF0F8] uppercase">
            SYSTEM SCOPE
          </span>
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-300">
          SPEC &rarr; PRODUCTION
        </span>
      </div>

      <div className="mt-3.5 flex flex-col gap-2.5">
        {LAYERS.map((layer, idx) => {
          const active = idx === activeIdx;
          return (
            <a
              key={layer.id}
              href={layer.href}
              onMouseEnter={() => setActiveIdx(idx)}
              className={`group flex flex-col gap-1 rounded-xl border px-3.5 py-2.5 transition ${
                active
                  ? layer.ring
                  : "border-white/[0.06] bg-[#090B10]/85 hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {layer.icon}
                  <span className="font-mono text-[10px] font-semibold tracking-wider text-[#9BA4B8]">
                    {layer.tag}
                  </span>
                </div>
                <span
                  className={`whitespace-nowrap font-mono text-xs font-bold tabular-nums ${layer.accent}`}
                >
                  {layer.badge}
                </span>
              </div>
              <div className="font-display text-sm font-bold leading-snug text-[#ECF0F8]">
                {layer.title}
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
};
