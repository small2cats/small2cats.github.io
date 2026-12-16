import React, { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, ArrowUpRight, Compass, Cpu, Layers, Shield, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "../config/site";
import { PROFILE_DATA } from "../data/profile";

type GreeksView = "chain" | "surface" | "scenario" | "curves" | "inspector";
type PayoffWidget = "payoff-chart" | "blotter" | "matrix" | "margin";

interface GuidedStep {
  id: string;
  label: string;
  greeks: GreeksView;
  payoff: PayoffWidget;
  mobileTab: string;
  icon: React.ReactNode;
}

const GUIDED_STEPS: GuidedStep[] = [
  {
    id: "smile",
    label: "1. Vol Smile",
    greeks: "surface",
    payoff: "payoff-chart",
    mobileTab: "surface",
    icon: <Compass className="h-3.5 w-3.5" />,
  },
  {
    id: "strategy",
    label: "2. Strategy Builder",
    greeks: "chain",
    payoff: "blotter",
    mobileTab: "blotter",
    icon: <Layers className="h-3.5 w-3.5" />,
  },
  {
    id: "margin",
    label: "3. Reg T vs. TIMS",
    greeks: "scenario",
    payoff: "margin",
    mobileTab: "payoff",
    icon: <Shield className="h-3.5 w-3.5" />,
  },
];

const MOBILE_TABS: {
  id: string;
  label: string;
  app: "greeks" | "payoff";
  param: GreeksView | PayoffWidget;
}[] = [
  { id: "payoff", label: "Payoff Curve", app: "payoff", param: "payoff-chart" },
  { id: "blotter", label: "Strategy Builder", app: "payoff", param: "blotter" },
  { id: "chain", label: "Option Chain", app: "greeks", param: "chain" },
  { id: "surface", label: "Vol Surface", app: "greeks", param: "surface" },
];

const SPEED_BARS = [
  {
    id: "single-bsm",
    label: "Single BSM IV + 11 Greeks",
    nativeText: "833 ns",
    browserText: "3.18 µs",
    nativePct: 16,
    browserPct: 48,
  },
  {
    id: "chain-500",
    label: "500-Contract BSM Chain",
    nativeText: "137 µs (8T)",
    browserText: "929 µs (1T)",
    nativePct: 26,
    browserPct: 68,
  },
  {
    id: "ic-sweep",
    label: "4-Leg IC Expiration Sweep",
    nativeText: "68 ns",
    browserText: "9.89 µs",
    nativePct: 8,
    browserPct: 38,
  },
  {
    id: "ic-full",
    label: "Full 4-Leg IC Report + Margin",
    nativeText: "2.32 ms",
    browserText: "3.87 ms",
    nativePct: 58,
    browserPct: 92,
  },
];

export const LiveTradingDesk: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const greeksDesktopRef = useRef<HTMLIFrameElement | null>(null);
  const payoffDesktopRef = useRef<HTMLIFrameElement | null>(null);
  const greeksMobileRef = useRef<HTMLIFrameElement | null>(null);
  const payoffMobileRef = useRef<HTMLIFrameElement | null>(null);

  const [hydrated, setHydrated] = useState(false);
  const [mobileInteractive, setMobileInteractive] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 1024px)").matches : true
  );
  const [activeGuide, setActiveGuide] = useState<string>("strategy");
  const [greeksView, setGreeksView] = useState<GreeksView>("chain");
  const [payoffWidget, setPayoffWidget] = useState<PayoffWidget>("payoff-chart");
  const [mobileTab, setMobileTab] = useState<string>("payoff");
  const [mountedMobileApps, setMountedMobileApps] = useState<{ payoff: boolean; greeks: boolean }>({
    payoff: true,
    greeks: false,
  });
  const latestMobileParamRef = useRef<{ payoff: PayoffWidget; greeks: GreeksView }>({
    payoff: "payoff-chart",
    greeks: "chain",
  });

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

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
      { rootMargin: "420px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const switchGreeksDesktop = (next: GreeksView) => {
    setGreeksView(next);
    greeksDesktopRef.current?.contentWindow?.postMessage(
      { type: "host:set-widget", widget: next },
      "*"
    );
  };

  const switchPayoffDesktop = (next: PayoffWidget) => {
    setPayoffWidget(next);
    payoffDesktopRef.current?.contentWindow?.postMessage(
      { type: "host:set-widget", widget: next },
      "*"
    );
  };

  const switchMobileTab = (tabId: string) => {
    setMobileTab(tabId);
    setHydrated(true);
    const target = MOBILE_TABS.find((t) => t.id === tabId);
    if (!target) return;
    if (target.app === "payoff") {
      latestMobileParamRef.current.payoff = target.param as PayoffWidget;
    } else {
      latestMobileParamRef.current.greeks = target.param as GreeksView;
    }
    setMountedMobileApps((prev) =>
      prev[target.app] ? prev : { ...prev, [target.app]: true }
    );
    const ref = target.app === "greeks" ? greeksMobileRef : payoffMobileRef;
    ref.current?.contentWindow?.postMessage(
      { type: "host:set-widget", widget: target.param },
      "*"
    );
  };

  const applyGuide = (step: GuidedStep) => {
    setActiveGuide(step.id);
    setHydrated(true);
    switchGreeksDesktop(step.greeks);
    switchPayoffDesktop(step.payoff);
    switchMobileTab(step.mobileTab);
  };

  const currentMobile = MOBILE_TABS.find((t) => t.id === mobileTab) ?? MOBILE_TABS[0];

  return (
    <div ref={containerRef} className="flex min-w-0 flex-col gap-5">
      {/* Guided Exploration Bar + Discreet Full-Terminal Launch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#0B0F18]/85 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Guided live lab scenarios">
          {GUIDED_STEPS.map((step) => {
            const selected = activeGuide === step.id;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => applyGuide(step)}
                data-testid={`guide-${step.id}`}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-[13px] font-semibold transition ${
                  selected
                    ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/50"
                    : "border border-white/[0.08] bg-[#07090E] text-[#9BA4B8] hover:text-[#F3F6FC]"
                }`}
              >
                {step.icon}
                <span>{step.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 font-mono text-[13px]">
          <span
            title="Edits in either terminal sync two-way in real time and persist across visits"
            className="hidden items-center gap-1 text-emerald-400 xl:inline-flex"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" /> Two-Way Sync
          </span>
          <a
            href={SITE_CONFIG.apps.greeks}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/10 bg-[#07090E] px-2.5 py-1 text-[#CED6E4] transition hover:border-emerald-400/50 hover:text-emerald-300"
          >
            Full Greeks <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={SITE_CONFIG.apps.payoff}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/10 bg-[#07090E] px-2.5 py-1 text-[#CED6E4] transition hover:border-sky-400/50 hover:text-sky-300"
          >
            Full Payoff <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Desktop Dual-Pane Synced Lab (lg and up) */}
      <div className="hidden gap-4 lg:grid lg:grid-cols-2" data-stage>
        {/* Left Pane: Greeks Engine */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.10] bg-[#0B0F18]/90">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#090C14] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-emerald-400" />
              <span className="font-display text-sm font-bold text-[#F3F6FC]">
                Options Greeks Engine
              </span>
              <span className="font-mono text-[11px] text-emerald-400">v1.0.3</span>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: "chain", label: "Chain" },
                  { id: "surface", label: "Surface" },
                  { id: "scenario", label: "0DTE" },
                  { id: "inspector", label: "Bench" },
                ] as const
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => switchGreeksDesktop(v.id)}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] transition ${
                    greeksView === v.id
                      ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                      : "text-[#8B99B0] hover:text-[#F3F6FC]"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative h-[420px] w-full bg-[#07090D]">
            {hydrated && isDesktop ? (
              <iframe
                ref={greeksDesktopRef}
                title="Live Options Greeks Engine Terminal"
                src={`${SITE_CONFIG.apps.greeks}?widget=chain&embed=1`}
                onLoad={() =>
                  greeksDesktopRef.current?.contentWindow?.postMessage(
                    { type: "host:set-widget", widget: greeksView },
                    "*"
                  )
                }
                className="h-full w-full border-0"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <img
                  src="/assets/projects/greeks_desk_preview.webp"
                  alt="Options Greeks Engine Preview"
                  className="mb-3 max-h-[370px] rounded-lg border border-white/10 object-contain opacity-75"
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
        <div className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.10] bg-[#0B0F18]/90">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#090C14] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-400" />
              <span className="font-display text-sm font-bold text-[#F3F6FC]">
                Options Payoff Studio
              </span>
              <span className="font-mono text-[11px] text-sky-400">v1.1.1</span>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: "payoff-chart", label: "Curve" },
                  { id: "blotter", label: "Builder" },
                  { id: "matrix", label: "Matrix" },
                  { id: "margin", label: "Margin" },
                ] as const
              ).map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => switchPayoffDesktop(w.id)}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] transition ${
                    payoffWidget === w.id
                      ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/40"
                      : "text-[#8B99B0] hover:text-[#F3F6FC]"
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative h-[420px] w-full bg-[#07090D]">
            {hydrated && isDesktop ? (
              <iframe
                ref={payoffDesktopRef}
                title="Live Options Payoff Studio Terminal"
                src={`${SITE_CONFIG.apps.payoff}?widget=payoff-chart&embed=1`}
                onLoad={() =>
                  payoffDesktopRef.current?.contentWindow?.postMessage(
                    { type: "host:set-widget", widget: payoffWidget },
                    "*"
                  )
                }
                className="h-full w-full border-0"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <img
                  src="/assets/projects/payoff_desk_preview.webp"
                  alt="Options Payoff Studio Preview"
                  className="mb-3 max-h-[370px] rounded-lg border border-white/10 object-contain opacity-75"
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
      <div className="overflow-hidden rounded-2xl border border-white/[0.10] bg-[#0B0F18]/90 lg:hidden">
        <div className="grid grid-cols-2 gap-1.5 border-b border-white/[0.08] bg-[#090C14] p-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-2 sm:px-3">
          {MOBILE_TABS.map((tab) => {
            const active = tab.id === mobileTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchMobileTab(tab.id)}
                className={`inline-flex min-h-[40px] min-w-0 items-center justify-center rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition ${
                  active
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                    : "border border-white/[0.08] bg-[#0E131D] text-[#9BA4B8]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {mobileInteractive && (
          <div className="mb-2 flex min-w-0 items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#090C14] px-3 py-2 lg:hidden">
            <span className="min-w-0 font-mono text-[11px] font-medium text-emerald-300">
              Live Desk Unlocked
            </span>
            <button
              type="button"
              onClick={() => setMobileInteractive(false)}
              data-testid="lab-lock-btn"
              className="inline-flex min-h-[34px] shrink-0 items-center justify-center rounded-lg border border-white/20 bg-[#0E131D] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#F3F6FC] transition hover:border-amber-400/50 hover:text-amber-300"
            >
              Exit Interaction
            </button>
          </div>
        )}

        <div className="relative h-[480px] w-full min-w-0 bg-[#07090D] sm:h-[520px]">
          {!mobileInteractive && (
            <div
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/55 p-4 text-center backdrop-blur-[2px] lg:hidden"
              style={{ touchAction: "pan-y" }}
            >
              <button
                type="button"
                onClick={() => setMobileInteractive(true)}
                data-testid="lab-unlock-btn"
                className="min-h-[44px] rounded-xl bg-amber-500 px-5 py-2.5 font-mono text-xs font-bold text-slate-950 transition hover:bg-amber-400"
              >
                Tap to Interact with Live Desk
              </button>
              <p className="mt-3 text-xs text-[#F3F6FC]">Scroll stays smooth until unlocked</p>
            </div>
          )}

          {hydrated && !isDesktop ? (
            <div
              className={`absolute inset-0 ${mobileInteractive ? "" : "pointer-events-none lg:pointer-events-auto"}`}
            >
              {mountedMobileApps.payoff && (
                <iframe
                  ref={payoffMobileRef}
                  title="Interactive Options Payoff Studio"
                  src={`${SITE_CONFIG.apps.payoff}?widget=payoff-chart&embed=1`}
                  onLoad={() => {
                    payoffMobileRef.current?.contentWindow?.postMessage(
                      { type: "host:set-widget", widget: latestMobileParamRef.current.payoff },
                      "*"
                    );
                  }}
                  className={
                    currentMobile.app === "payoff" ? "block h-full w-full border-0" : "hidden"
                  }
                  loading="lazy"
                />
              )}
              {mountedMobileApps.greeks && (
                <iframe
                  ref={greeksMobileRef}
                  title="Interactive Options Greeks Engine"
                  src={`${SITE_CONFIG.apps.greeks}?widget=chain&embed=1`}
                  onLoad={() => {
                    greeksMobileRef.current?.contentWindow?.postMessage(
                      { type: "host:set-widget", widget: latestMobileParamRef.current.greeks },
                      "*"
                    );
                  }}
                  className={
                    currentMobile.app === "greeks" ? "block h-full w-full border-0" : "hidden"
                  }
                  loading="lazy"
                />
              )}
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center p-5 text-center">
              <img
                src="/assets/projects/payoff_desk_preview.webp"
                alt="Interactive Rust/WASM Trading Preview"
                className="mb-4 max-h-[290px] rounded-lg border border-white/10 object-contain opacity-80"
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

      {/* Sleek Visual Speed Bar Chart (Native Rust p50 vs Chrome 159 WASM) */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0B0F18]/80 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-2.5">
          <div className="flex flex-wrap items-center gap-4 font-mono text-[13px]">
            <span className="font-semibold tracking-wider text-sky-400 uppercase">
              LATENCY COMPARISON
            </span>
            <span className="flex items-center gap-1.5 text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Native Rust
            </span>
            <span className="flex items-center gap-1.5 text-sky-300">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> Browser WASM
            </span>
          </div>
          <span className="font-mono text-[13px] text-[#8B99B0]">Linux i7-1165G7</span>
        </div>

        <div className="mt-3.5 grid gap-3 md:grid-cols-2">
          {SPEED_BARS.map((bar) => (
            <div key={bar.id} className="space-y-2 rounded-xl border border-white/[0.06] bg-[#07090E] p-3">
              <div className="font-display text-sm font-semibold text-[#F3F6FC]">{bar.label}</div>
              <div className="space-y-1.5 font-mono text-[13px] tabular-nums">
                <div className="flex items-center gap-2.5">
                  <span className="w-14 shrink-0 text-[#8B99B0]">Native</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full bg-emerald-400" style={{ width: `${bar.nativePct}%` }} />
                  </div>
                  <span className="w-24 shrink-0 text-right font-bold text-emerald-400">{bar.nativeText}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-14 shrink-0 text-[#8B99B0]">WASM</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full bg-sky-400" style={{ width: `${bar.browserPct}%` }} />
                  </div>
                  <span className="w-24 shrink-0 text-right font-bold text-sky-300">{bar.browserText}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Collapsible Full Two-Tier Benchmark Suite (All 7 Metrics + JSON Links) */}
      <details className="spec-drawer rounded-2xl border border-white/[0.08] bg-[#0B0F18]/75 px-5 py-3.5 text-sm text-[#CED6E4]">
        <summary className="flex items-center justify-between gap-3 font-mono text-[13px] font-semibold text-sky-300">
          <span>+ Full benchmark suite (7 metrics) &amp; GitHub JSON</span>
          <span className="drawer-plus font-mono text-base text-[#8B99B0]" aria-hidden="true">
            +
          </span>
        </summary>
        <div className="mt-4 space-y-4 border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-[#9BA4B8]">
          <p>{PROFILE_DATA.benchmarks.environment}</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PROFILE_DATA.benchmarks.rows.map((row) => (
              <div key={row.id} className="rounded-xl border border-white/[0.07] bg-[#07090E] p-3">
                <div className="font-mono text-[11px] font-semibold text-[#F3F6FC]">{row.label}</div>
                <div className="mt-2 flex items-baseline justify-between font-mono tabular-nums">
                  <span className="text-[#8B99B0]">Native p50</span>
                  <span className="font-bold text-emerald-400">{row.nativeP50}</span>
                </div>
                <div className="mt-0.5 flex items-baseline justify-between font-mono tabular-nums">
                  <span className="text-[#8B99B0]">Browser WASM</span>
                  <span className="font-bold text-sky-300">{row.browserAvg}</span>
                </div>
                <p className="mt-2 border-t border-white/[0.06] pt-1.5 text-[11px] text-[#8B99B0]">
                  {row.nativeNote} · {row.browserNote} · {row.detail}
                </p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-[11px]">
            <a
              href="https://github.com/small2cats/options-greeks-engine/blob/main/docs/PERFORMANCE_BENCHMARKS.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:underline"
            >
              greeks PERFORMANCE_BENCHMARKS.md ↗
            </a>
            <a
              href="https://github.com/small2cats/options-greeks-engine/blob/main/BENCHMARK_RESULTS.json"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#CED6E4] hover:underline"
            >
              greeks BENCHMARK_RESULTS.json ↗
            </a>
            <a
              href="https://github.com/small2cats/options-payoff-studio/blob/main/docs/PERFORMANCE_BENCHMARKS.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 hover:underline"
            >
              payoff PERFORMANCE_BENCHMARKS.md ↗
            </a>
            <a
              href="https://github.com/small2cats/options-payoff-studio/blob/main/BENCHMARK_RESULTS.json"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#CED6E4] hover:underline"
            >
              payoff BENCHMARK_RESULTS.json ↗
            </a>
          </div>
        </div>
      </details>
    </div>
  );
};
