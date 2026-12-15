import React from "react";
import { Activity, Bot, Cpu, FileCode2, Landmark } from "lucide-react";

interface Pillar {
  id: string;
  href: string;
  tag: string;
  title: string;
  badge: string;
  accent: string;
  hoverRing: string;
  icon: React.ReactNode;
}

const PILLARS: Pillar[] = [
  {
    id: "treasury",
    href: "#experience",
    tag: "BANK TREASURY",
    title: "Institutional FX, Fixed Income & ALM Portals",
    badge: "HBL · UBL",
    accent: "text-amber-400",
    hoverRing:
      "hover:border-amber-500/45 hover:bg-amber-500/[0.07] focus-visible:border-amber-500/50 focus-visible:bg-amber-500/[0.07]",
    icon: <Landmark className="h-3.5 w-3.5 shrink-0 text-amber-400" />,
  },
  {
    id: "specs",
    href: "#case-studies",
    tag: "TRADING PLATFORM SPECS",
    title: "Equities & Options OMS/EMS Flows and SkiaSharp UI",
    badge: "Order · Algo · Risk",
    accent: "text-emerald-400",
    hoverRing:
      "hover:border-emerald-500/45 hover:bg-emerald-500/[0.07] focus-visible:border-emerald-500/50 focus-visible:bg-emerald-500/[0.07]",
    icon: <FileCode2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />,
  },
  {
    id: "qa",
    href: "#case-study-qa",
    tag: "VERIFIED DELIVERY",
    title: "Direct Fixes & Automated QA Certification Loop",
    badge: "MCP · Headless QA",
    accent: "text-emerald-300",
    hoverRing:
      "hover:border-emerald-400/45 hover:bg-emerald-500/[0.07] focus-visible:border-emerald-400/50 focus-visible:bg-emerald-500/[0.07]",
    icon: <Bot className="h-3.5 w-3.5 shrink-0 text-emerald-300" />,
  },
  {
    id: "wasm",
    href: "#live-lab",
    tag: "QUANT PROTOTYPES",
    title: "Spec-to-WASM Options Greeks & Payoff Terminals",
    badge: "Live In-Browser ↓",
    accent: "text-sky-400",
    hoverRing:
      "hover:border-sky-500/45 hover:bg-sky-500/[0.07] focus-visible:border-sky-500/50 focus-visible:bg-sky-500/[0.07]",
    icon: <Cpu className="h-3.5 w-3.5 shrink-0 text-sky-400" />,
  },
];

export const HeroArchitectureDeck: React.FC = () => {
  return (
    <div className="relative max-w-full overflow-hidden rounded-2xl border border-white/[0.10] bg-[#0D111A]/95 p-4 shadow-[0_28px_80px_rgba(0,0,0,0.65)] backdrop-blur sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <Activity className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="truncate font-mono text-xs font-semibold tracking-wider text-[#ECF0F8] uppercase">
            DOMAIN &amp; DELIVERY SCOPE
          </span>
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-300">
          SPEC &rarr; VERIFIED
        </span>
      </div>

      <div className="mt-3.5 flex flex-col gap-2.5">
        {PILLARS.map((pillar) => (
          <a
            key={pillar.id}
            href={pillar.href}
            className={`group flex min-w-0 flex-col gap-1 rounded-xl border border-white/[0.07] bg-[#090B10]/90 px-3.5 py-3 transition duration-200 ${pillar.hoverRing}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <div className="flex min-w-0 items-center gap-1.5">
                {pillar.icon}
                <span className="font-mono text-[10px] font-semibold tracking-wider text-[#9BA4B8]">
                  {pillar.tag}
                </span>
              </div>
              <span
                className={`shrink-0 whitespace-nowrap font-mono text-xs font-bold tabular-nums ${pillar.accent}`}
              >
                {pillar.badge}
              </span>
            </div>
            <div className="font-display text-sm font-bold leading-snug text-[#ECF0F8]">
              {pillar.title}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
