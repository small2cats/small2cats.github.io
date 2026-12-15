import React, { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, ArrowUpRight, Cpu, Sparkles } from "lucide-react";
import { SITE_CONFIG } from "../config/site";

type GreeksView = "chain" | "surface" | "scenario" | "curves" | "inspector";
type PayoffWidget = "payoff-chart" | "blotter" | "matrix" | "margin";

const GREEKS_VIEWS: { id: GreeksView; label: string; tip: string }[] = [
  { id: "chain", label: "Option Chain", tip: "Live option chain, tick simulator, and leg selector" },
  { id: "surface", label: "Vol Surface", tip: "Implied volatility smile and Gatheral SVI calibration" },
  { id: "scenario", label: "0DTE Risk", tip: "2D Spot x Volatility x Intraday decay heatmap" },
  { id: "inspector", label: "Convergence", tip: "Model tree convergence and live browser WASM benchmark" },
];

const PAYOFF_WIDGETS: { id: PayoffWidget; label: string; tip: string }[] = [
  { id: "payoff-chart", label: "Payoff Curve", tip: "Zero-alloc exact kink sweep-line & pre-expiry T+0 curve" },
  { id: "blotter", label: "Strategy Builder", tip: "25 presets, multi-leg blotter, fees & two-way Greeks sync" },
  { id: "matrix", label: "Risk Matrix", tip: "2D Spot x Time/IV P&L and Return-on-Margin table" },
  { id: "margin", label: "Margin", tip: "Reg T (Cboe Rule 10.3) vs OCC TIMS Portfolio Margin shock bars" },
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

  const currentMobile = MOBILE_TABS.find((t) => t.id === mobileTab) ?? MOBILE_TABS[0];

  return (
    <div ref={containerRef} className="flex min-w-0 flex-col gap-5">
      {/* Status & Full-Terminal Launch Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/25 bg-[#10141E] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse-dot" />
          <span className="font-mono text-xs font-medium text-[#ECF0F8] sm:text-sm">
            Client-Side Rust + WebAssembly
          </span>
          <span
            title="Edits in either terminal sync two-way in real time and persist across visits"
            className="hidden items-center gap-1 rounded-md border border-sky-400/25 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] text-sky-300 sm:inline-flex"
          >
            <ArrowLeftRight className="h-3 w-3" /> Two-Way Live Sync &amp; Saved State
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={SITE_CONFIG.apps.greeks}
            title="Open full-screen Options Greeks Engine (retains active strategy)"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/10 bg-[#090B10] px-3 py-1.5 font-mono text-xs text-[#ECF0F8] transition hover:border-emerald-400/50 hover:text-emerald-300"
          >
            Full Greeks Terminal <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={SITE_CONFIG.apps.payoff}
            title="Open full-screen Options Payoff Studio (retains active strategy)"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/10 bg-[#090B10] px-3 py-1.5 font-mono text-xs text-[#ECF0F8] transition hover:border-sky-400/50 hover:text-sky-300"
          >
            Full Payoff Studio <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Compact Spec-to-WASM Framing & Interactive Try-It Hint */}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#10141E] px-4 py-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex min-w-0 max-w-full flex-wrap items-center rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 font-mono text-[11px] font-medium text-emerald-300">
            Domain &amp; Math Spec (Umer)
          </span>
          <span aria-hidden="true" className="hidden text-[#8290A6] sm:inline">→</span>
          <span className="inline-flex min-w-0 max-w-full flex-wrap items-center rounded-full border border-sky-500/25 bg-sky-500/10 px-3 py-1.5 font-mono text-[11px] font-medium text-sky-300">
            Rust / WASM Build
          </span>
          <span aria-hidden="true" className="hidden text-[#8290A6] sm:inline">→</span>
          <span className="inline-flex min-w-0 max-w-full flex-wrap items-center rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 font-mono text-[11px] font-medium text-amber-300">
            Digit-for-Digit Parity Verified
          </span>
        </div>
        <p className="text-xs text-[#9BA4B8]">
          <strong className="font-mono text-emerald-300">Try it:</strong> Edit legs in <span className="text-[#ECF0F8]">Strategy Builder</span> or click <span className="text-[#ECF0F8]">Convergence &rarr; Run Live</span> inside the terminals.
        </p>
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
              <span className="font-mono text-[11px] text-emerald-400">v1.0.3</span>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {GREEKS_VIEWS.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.tip}
                  onClick={() => switchGreeksDesktop(v.id)}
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

          <div className="relative h-[530px] w-full bg-[#07090D]">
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
              <span className="font-mono text-[11px] text-sky-400">v1.1.1</span>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {PAYOFF_WIDGETS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  title={w.tip}
                  onClick={() => switchPayoffDesktop(w.id)}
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

          <div className="relative h-[530px] w-full bg-[#07090D]">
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
                onClick={() => switchMobileTab(tab.id)}
                className={`inline-flex min-h-[40px] min-w-0 items-center justify-center rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition ${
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

        {/* Non-overlapping mobile unlocked bar immediately above iframe */}
        {mobileInteractive && (
          <div className="mb-2 flex min-w-0 items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#0B0E14] px-3 py-2 lg:hidden">
            <span className="min-w-0 font-mono text-[11px] font-medium text-emerald-300">
              Live Desk Unlocked
            </span>
            <button
              type="button"
              onClick={() => setMobileInteractive(false)}
              data-testid="lab-lock-btn"
              className="inline-flex min-h-[34px] shrink-0 items-center justify-center rounded-lg border border-white/20 bg-[#10141E] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#ECF0F8] transition hover:border-amber-400/50 hover:text-amber-300"
            >
              Exit Interaction
            </button>
          </div>
        )}

        <div className="relative h-[490px] w-full min-w-0 bg-[#07090D] sm:h-[530px]">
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
              <p className="mt-3 text-xs text-[#ECF0F8]">Scroll stays smooth until unlocked</p>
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

      {/* Explicit Two-Tier Verified Benchmark Readout */}
      <div className="hairline-card flex min-w-0 flex-col gap-4 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-400">
              TWO-TIER VERIFIED BENCHMARKS
            </span>
            <p className="mt-0.5 text-xs text-[#9BA4B8]">
              Native Rust kernel (<span className="font-mono text-[#ECF0F8]">p50</span>, zero-alloc in-process) vs. measured Chrome 159 Browser WASM (single-thread, incl. JS&harr;WASM JSON boundary).
            </p>
          </div>
          <span className="rounded-md border border-white/[0.08] bg-[#090B10] px-2.5 py-1 font-mono text-[11px] text-[#9BA4B8]">
            x86_64 Linux &middot; i7-1165G7
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="min-w-0 rounded-xl border border-white/[0.08] bg-[#090B10] p-3.5">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9BA4B8]">
              Single BSM IV + 11 Greeks
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-xs text-[#8290A6]">Native p50</span>
              <span className="text-base font-bold text-emerald-400">833 ns</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-xs text-[#8290A6]">Browser WASM</span>
              <span className="text-sm font-bold text-[#ECF0F8]">3.18 µs (314k/s)</span>
            </div>
            <div className="mt-2 border-t border-white/[0.06] pt-2 text-[11px] text-[#9BA4B8]">
              0 B native alloc; warm option tick: 692 ns native / 2.11 µs browser.
            </div>
          </div>

          <div className="min-w-0 rounded-xl border border-white/[0.08] bg-[#090B10] p-3.5">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9BA4B8]">
              500-Contract BSM Chain
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-xs text-[#8290A6]">Native (8T / 1T)</span>
              <span className="text-base font-bold text-sky-400">137 µs / 521 µs</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-xs text-[#8290A6]">Browser 1T WASM</span>
              <span className="text-sm font-bold text-[#ECF0F8]">929 µs (&lt; 1 ms)</span>
            </div>
            <div className="mt-2 border-t border-white/[0.06] pt-2 text-[11px] text-[#9BA4B8]">
              1,000-contract sticky spot tick: 185.4 µs native / 1.34 ms browser.
            </div>
          </div>

          <div className="min-w-0 rounded-xl border border-white/[0.08] bg-[#090B10] p-3.5">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9BA4B8]">
              4-Leg Iron Condor Sweep
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-xs text-[#8290A6]">Native p50</span>
              <span className="text-base font-bold text-amber-400">68 ns (14.4M/s)</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-xs text-[#8290A6]">Browser WASM</span>
              <span className="text-sm font-bold text-[#ECF0F8]">9.89 µs (101k/s)</span>
            </div>
            <div className="mt-2 border-t border-white/[0.06] pt-2 text-[11px] text-[#9BA4B8]">
              Expiration sweep step only (2-leg straddle: 47 ns native / 6.72 µs browser).
            </div>
          </div>

          <div className="min-w-0 rounded-xl border border-white/[0.08] bg-[#090B10] p-3.5">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#9BA4B8]">
              Full 4-Leg IC Analysis Report
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-xs text-[#8290A6]">Native p50</span>
              <span className="text-base font-bold text-emerald-300">2.32 ms (430/s)</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2 font-mono tabular-nums">
              <span className="text-xs text-[#8290A6]">Browser WASM</span>
              <span className="text-sm font-bold text-[#ECF0F8]">3.87 ms (259/s)</span>
            </div>
            <div className="mt-2 border-t border-white/[0.06] pt-2 text-[11px] text-[#9BA4B8]">
              End-to-end Greeks, Reg T/TIMS margin, venue routing, T+0 &amp; geometry.
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 font-mono text-[11px]">
          <span className="text-[#8290A6]">Reproducible benchmark suites &amp; raw JSON:</span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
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
              className="text-[#9BA4B8] hover:text-[#ECF0F8] hover:underline"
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
              className="text-[#9BA4B8] hover:text-[#ECF0F8] hover:underline"
            >
              payoff BENCHMARK_RESULTS.json ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
