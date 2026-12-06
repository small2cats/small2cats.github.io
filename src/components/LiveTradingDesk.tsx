import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Cpu, Link2, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "../config/site";

type GreeksView = "chain" | "surface" | "curves" | "inspector";
type PayoffWidget = "payoff-chart" | "matrix" | "margin" | "blotter";

const GREEKS_VIEWS: { id: GreeksView; label: string }[] = [
  { id: "chain", label: "Option Chain" },
  { id: "surface", label: "Vol Surface" },
  { id: "curves", label: "Greeks Curves" },
  { id: "inspector", label: "Convergence" },
];

const PAYOFF_WIDGETS: { id: PayoffWidget; label: string }[] = [
  { id: "payoff-chart", label: "Payoff Curve" },
  { id: "matrix", label: "Risk Matrix" },
  { id: "margin", label: "Margin" },
  { id: "blotter", label: "Strategy Blotter" },
];

const MOBILE_TABS: {
  id: string;
  label: string;
  app: "greeks" | "payoff";
  param: string;
}[] = [
  { id: "payoff", label: "Payoff Curve", app: "payoff", param: "payoff-chart" },
  { id: "chain", label: "Option Chain", app: "greeks", param: "chain" },
  { id: "surface", label: "Vol Surface", app: "greeks", param: "surface" },
  { id: "matrix", label: "Risk Matrix", app: "payoff", param: "matrix" },
];

export const LiveTradingDesk: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [greeksView, setGreeksView] = useState<GreeksView>("chain");
  const [payoffWidget, setPayoffWidget] = useState<PayoffWidget>("payoff-chart");
  const [mobileTab, setMobileTab] = useState<string>("payoff");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setHydrated(true);
          observer.disconnect();
        }
      },
      { rootMargin: "380px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const currentMobile = MOBILE_TABS.find((t) => t.id === mobileTab) ?? MOBILE_TABS[0];
  const mobileSrc =
    currentMobile.app === "greeks"
      ? `${SITE_CONFIG.apps.greeks}?widget=${currentMobile.param}&embed=1`
      : `${SITE_CONFIG.apps.payoff}?widget=${currentMobile.param}&embed=1`;

  return (
    <div ref={containerRef} className="space-y-5">
      {/* Status Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-[#10141E] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse-dot" />
          <span className="font-mono text-xs font-medium text-[#ECF0F8] sm:text-sm">
            100% Client-Side Rust + WebAssembly
          </span>
          <span className="hidden items-center gap-1 rounded-md border border-sky-400/25 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] text-sky-300 sm:inline-flex">
            <Link2 className="h-3 w-3" /> Same-Origin BroadcastChannel Sync
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={SITE_CONFIG.apps.greeks}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/10 bg-[#090B10] px-3 py-1.5 font-mono text-xs text-[#ECF0F8] transition hover:border-emerald-400/50 hover:text-emerald-300"
          >
            Full Greeks Terminal <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={SITE_CONFIG.apps.payoff}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/10 bg-[#090B10] px-3 py-1.5 font-mono text-xs text-[#ECF0F8] transition hover:border-amber-400/50 hover:text-amber-300"
          >
            Full Payoff Studio <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Desktop Dual-Pane Synced Lab (lg and up) */}
      <div className="hidden gap-4 lg:grid lg:grid-cols-2">
        {/* Left Pane: Greeks Engine */}
        <div className="hairline-card flex flex-col overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0B0E14] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-emerald-400" />
              <span className="font-display text-sm font-bold text-[#ECF0F8]">
                Options Greeks Engine
              </span>
              <span className="font-mono text-[11px] text-emerald-400">v1.0.2</span>
            </div>
            <div className="flex items-center gap-1">
              {GREEKS_VIEWS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setGreeksView(v.id)}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition ${
                    greeksView === v.id
                      ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                      : "text-[#9BA4B8] hover:text-[#ECF0F8]"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative h-[520px] w-full bg-[#07090D]">
            {hydrated ? (
              <iframe
                title="Live Options Greeks Engine Terminal"
                src={`${SITE_CONFIG.apps.greeks}?widget=${greeksView}&embed=1`}
                className="h-full w-full border-0"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <img
                  src="/assets/projects/greeks_desk_preview.webp"
                  alt="Options Greeks Engine Preview"
                  className="mb-3 max-h-[380px] rounded-lg border border-white/10 object-contain opacity-70"
                />
                <button
                  type="button"
                  onClick={() => setHydrated(true)}
                  className="rounded-lg bg-emerald-500 px-4 py-2 font-mono text-xs font-semibold text-slate-950"
                >
                  Load Interactive WASM Terminal
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Payoff Studio */}
        <div className="hairline-card flex flex-col overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0B0E14] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-400" />
              <span className="font-display text-sm font-bold text-[#ECF0F8]">
                Options Payoff Studio
              </span>
              <span className="font-mono text-[11px] text-sky-400">v1.1.0</span>
            </div>
            <div className="flex items-center gap-1">
              {PAYOFF_WIDGETS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setPayoffWidget(w.id)}
                  className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition ${
                    payoffWidget === w.id
                      ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/40"
                      : "text-[#9BA4B8] hover:text-[#ECF0F8]"
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative h-[520px] w-full bg-[#07090D]">
            {hydrated ? (
              <iframe
                title="Live Options Payoff Studio Terminal"
                src={`${SITE_CONFIG.apps.payoff}?widget=${payoffWidget}&embed=1`}
                className="h-full w-full border-0"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <img
                  src="/assets/projects/payoff_desk_preview.webp"
                  alt="Options Payoff Studio Preview"
                  className="mb-3 max-h-[380px] rounded-lg border border-white/10 object-contain opacity-70"
                />
                <button
                  type="button"
                  onClick={() => setHydrated(true)}
                  className="rounded-lg bg-sky-500 px-4 py-2 font-mono text-xs font-semibold text-slate-950"
                >
                  Load Interactive WASM Terminal
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Clean Tabbed Frame (<1024px) */}
      <div className="hairline-card overflow-hidden rounded-2xl lg:hidden">
        <div className="grid grid-cols-2 gap-1.5 border-b border-white/[0.08] bg-[#0B0E14] p-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2 sm:px-3">
          {MOBILE_TABS.map((tab) => {
            const active = tab.id === mobileTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMobileTab(tab.id);
                  setHydrated(true);
                }}
                className={`inline-flex min-h-[40px] shrink-0 items-center rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition ${
                  active
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                    : "border border-white/[0.08] bg-[#10141E] text-[#9BA4B8]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative h-[470px] w-full bg-[#07090D] sm:h-[520px]">
          {hydrated ? (
            <iframe
              title={`Interactive ${currentMobile.label}`}
              src={mobileSrc}
              className="h-full w-full border-0"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-5 text-center">
              <img
                src="/assets/projects/payoff_desk_preview.webp"
                alt="Interactive Rust/WASM Trading Preview"
                className="mb-4 max-h-[300px] rounded-lg border border-white/10 object-contain opacity-80"
              />
              <button
                type="button"
                onClick={() => setHydrated(true)}
                className="min-h-[44px] rounded-xl bg-amber-500 px-5 py-2.5 font-mono text-xs font-bold text-slate-950"
              >
                Launch Live WASM Sandbox
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Verified Rust/WASM Benchmarks Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-white/[0.08] bg-[#10141E] px-4 py-3">
          <div className="font-mono text-lg font-bold text-emerald-400 tabular-nums sm:text-xl">
            833 ns
          </div>
          <div className="mt-0.5 text-xs text-[#9BA4B8]">
            BSM IV + 11 Greeks (1.12M/s · 0 B alloc)
          </div>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#10141E] px-4 py-3">
          <div className="font-mono text-lg font-bold text-sky-400 tabular-nums sm:text-xl">
            47 ns
          </div>
          <div className="mt-0.5 text-xs text-[#9BA4B8]">
            2-Leg Straddle Sweep (20.79M/s · 0 B)
          </div>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#10141E] px-4 py-3">
          <div className="font-mono text-lg font-bold text-amber-400 tabular-nums sm:text-xl">
            68 ns
          </div>
          <div className="mt-0.5 text-xs text-[#9BA4B8]">
            4-Leg Iron Condor (14.37M/s · 0 B)
          </div>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#10141E] px-4 py-3">
          <div className="font-mono text-lg font-bold text-[#ECF0F8] tabular-nums sm:text-xl">
            137 µs
          </div>
          <div className="mt-0.5 text-xs text-[#9BA4B8]">
            500-Contract Parallel Chain (3.48M/s)
          </div>
        </div>
      </div>
    </div>
  );
};
