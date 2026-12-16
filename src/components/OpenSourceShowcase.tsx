import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, Sun, Volume2 } from "lucide-react";
import { PROFILE_DATA } from "../data/profile";

interface ReelChapter {
  id: string;
  label: string;
  startSec: number;
  title: string;
  blurb: string;
  links: { label: string; url: string; accent: string }[];
}

const CHAPTERS: ReelChapter[] = [
  {
    id: "options",
    label: "01 Options WASM",
    startSec: 0.4,
    title: "Options Greeks Engine & Payoff Studio",
    blurb: "Zero-allocation Rust pricing, SVI volatility surface, and Reg T / TIMS-style margin shocks running natively in the browser.",
    links: [
      { label: "options-greeks-engine ↗", url: "https://github.com/small2cats/options-greeks-engine", accent: "text-emerald-400" },
      { label: "options-payoff-studio ↗", url: "https://github.com/small2cats/options-payoff-studio", accent: "text-sky-400" },
    ],
  },
  {
    id: "harness",
    label: "02 Harness & MCP",
    startSec: 3.6,
    title: "Claude Harness OS & Atlassian MCP Bridge",
    blurb: "Sixteen external governance hooks and a 13-tool Jira/Confluence MCP server built as clean-room GPLv3 tooling.",
    links: [
      { label: "claude-harness-os ↗", url: "https://github.com/small2cats/claude-harness-os", accent: "text-amber-300" },
      { label: "atlassian-mcp-bridge ↗", url: "https://github.com/small2cats/atlassian-mcp-bridge", accent: "text-sky-400" },
    ],
  },
  {
    id: "watch",
    label: "03 Watch & OLED",
    startSec: 6.8,
    title: "Watch Companion & Xiaomi Watchface Toolkit",
    blurb: "Rootless Health Connect telemetry, custom OLED watchfaces, and Gadgetbridge Bluetooth SPP patches freeing wearables from vendor clouds.",
    links: [
      { label: "watch-companion ↗", url: "https://github.com/small2cats/watch-companion", accent: "text-emerald-400" },
      { label: "xiaomi-watchface-toolkit ↗", url: "https://github.com/small2cats/xiaomi-watchface-toolkit", accent: "text-sky-400" },
    ],
  },
  {
    id: "solar",
    label: "04 SolarShift & Zong",
    startSec: 9.8,
    title: "SolarShift Live Shaders & Zong Pill",
    blurb: "Solar-elevation KDE Plasma 6 desktop shaders paired with a single-tap Android carrier usage quick tile.",
    links: [
      { label: "solarshift-live ↗", url: "https://github.com/small2cats/solarshift-live", accent: "text-sky-400" },
      { label: "zong-pill ↗", url: "https://github.com/small2cats/zong-pill", accent: "text-emerald-400" },
    ],
  },
  {
    id: "santro",
    label: "05 2004 Santro",
    startSec: 12.1,
    title: "2004 Santro Headunit Kernel & StradaOS",
    blurb: "A Linux kernel module clearing stuck PMIC sleep flags, I2C hardware preamp attenuation (-18 dB), and a custom cockpit UI.",
    links: [
      { label: "mt8163-headunit-toolkit ↗", url: "https://github.com/small2cats/mt8163-headunit-toolkit", accent: "text-amber-400" },
      { label: "StradaOS fork ↗", url: "https://github.com/small2cats/StradaOS", accent: "text-emerald-400" },
    ],
  },
];

type HardwareTab = "watch" | "santro" | "zong" | "gaming";

export const OpenSourceShowcase: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const solarCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [activeChapter, setActiveChapter] = useState<string>("options");
  const [videoPlaying, setVideoPlaying] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [hour, setHour] = useState<number>(17.5); // Golden hour default
  const [hardwareTab, setHardwareTab] = useState<HardwareTab>("watch");
  const [clockStr, setClockStr] = useState<string>("10:42");

  const flagshipRepos = PROFILE_DATA.repos.filter((r) => r.category === "flagship");

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => {
      setReducedMotion(mq.matches);
      const vid = videoRef.current;
      if (!vid) return;
      if (mq.matches) {
        vid.pause();
        setVideoPlaying(false);
      } else {
        setVideoPlaying(!vid.paused);
      }
    };
    syncMotion();
    mq.addEventListener("change", syncMotion);
    return () => mq.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockStr(
        `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(timer);
  }, []);

  // Live SolarShift Sky Preview Canvas
  useEffect(() => {
    const canvas = solarCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.save();
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    // Solar elevation curve (-1 midnight .. +1 noon)
    const sunElev = Math.sin(((hour - 6) / 24) * Math.PI * 2);
    const dayFactor = Math.max(0, Math.min(1, (sunElev + 0.25) / 1.1));
    const twilightFactor = Math.max(0, 1 - Math.abs(sunElev) * 3.2);

    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (dayFactor < 0.2) {
      skyGrad.addColorStop(0, "#05070E");
      skyGrad.addColorStop(0.65, "#0D1528");
      skyGrad.addColorStop(1, "#171D32");
    } else if (twilightFactor > 0.35) {
      skyGrad.addColorStop(0, "#141B33");
      skyGrad.addColorStop(0.55, "#4E2A4F");
      skyGrad.addColorStop(1, "#E27D42");
    } else {
      skyGrad.addColorStop(0, "#0D2B52");
      skyGrad.addColorStop(0.65, "#23649E");
      skyGrad.addColorStop(1, "#62A5CE");
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Stars at night / twilight
    if (dayFactor < 0.45) {
      const starAlpha = (0.45 - dayFactor) * 1.9;
      ctx.fillStyle = `rgba(243, 246, 252, ${starAlpha})`;
      for (let i = 0; i < 28; i++) {
        const sx = ((i * 73 + 19) % 100) * 0.01 * w;
        const sy = ((i * 41 + 11) % 62) * 0.01 * h;
        ctx.fillRect(sx, sy, i % 3 === 0 ? 2 : 1.3, i % 3 === 0 ? 2 : 1.3);
      }
    }

    // Sun or Moon position
    const sunX = ((hour / 24) * 0.8 + 0.1) * w;
    const horizonY = h * 0.72;
    const sunY = horizonY - sunElev * (h * 0.52);

    if (sunElev > -0.15) {
      const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 54);
      glow.addColorStop(0, "rgba(253, 224, 71, 0.95)");
      glow.addColorStop(0.35, "rgba(245, 158, 11, 0.42)");
      glow.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const moonY = horizonY + sunElev * (h * 0.4);
      ctx.fillStyle = "rgba(226, 232, 240, 0.9)";
      ctx.beginPath();
      ctx.arc(sunX, Math.max(24, moonY), 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered Mountain Silhouettes
    ctx.fillStyle = dayFactor < 0.25 ? "#090D16" : "#111A28";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.76);
    ctx.lineTo(w * 0.22, h * 0.58);
    ctx.lineTo(w * 0.45, h * 0.72);
    ctx.lineTo(w * 0.72, h * 0.54);
    ctx.lineTo(w, h * 0.7);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#07090E";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.84);
    ctx.lineTo(w * 0.3, h * 0.74);
    ctx.lineTo(w * 0.62, h * 0.82);
    ctx.lineTo(w, h * 0.72);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }, [hour]);

  const jumpToChapter = (chapter: ReelChapter) => {
    setActiveChapter(chapter.id);
    const vid = videoRef.current;
    if (vid) {
      try {
        vid.currentTime = chapter.startSec;
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          vid.dataset.userPaused = "false";
          vid.play().catch(() => {});
          setVideoPlaying(true);
        } else {
          vid.pause();
          setVideoPlaying(false);
        }
      } catch {
        // Ignore seek errors before metadata ready
      }
    }
  };

  const toggleVideo = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.dataset.userPaused = "false";
      vid.play().catch(() => {});
      setVideoPlaying(true);
    } else {
      vid.dataset.userPaused = "true";
      vid.pause();
      setVideoPlaying(false);
    }
  };

  const formatHour = (val: number) => {
    const hh = Math.floor(val) % 24;
    const mm = val % 1 >= 0.5 ? "30" : "00";
    return `${String(hh).padStart(2, "0")}:${mm}`;
  };

  const currentChapter = CHAPTERS.find((c) => c.id === activeChapter) ?? CHAPTERS[0];

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {/* Tier 1: Curated Career-Relevant Flagship Grid (Before Reel & Hardware Tools) */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" data-stage>
        {flagshipRepos.map((repo) => (
          <article
            key={repo.slug}
            className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#0B0F18]/90 p-3.5 transition hover:border-emerald-400/35"
          >
            <div>
              <div className="flex items-center justify-between gap-2 font-mono text-[13px]">
                <span className="text-emerald-400">{repo.license}</span>
                <span className="text-[#8B99B0]">{repo.version}</span>
              </div>
              <h3 className="mt-1.5 font-display text-base font-bold text-[#F3F6FC]">{repo.name}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#CED6E4]">{repo.summary}</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-3 border-t border-white/[0.06] pt-2.5 font-mono text-[13px]">
              <a href={repo.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-400 hover:underline">
                {repo.slug} ↗
              </a>
              {repo.liveUrl && (
                <a href={repo.liveUrl} className="font-semibold text-sky-400 hover:underline">
                  Live App →
                </a>
              )}
              {repo.extraLink && (
                <a href={repo.extraLink.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-amber-300 hover:underline">
                  {repo.extraLink.label} ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Divider separating career-relevant tools from personal hardware/Linux showcase */}
      <div className="flex items-center gap-3 pt-1">
        <span className="font-mono text-[13px] font-semibold tracking-wider text-[#9BA4B8] uppercase">
          PERSONAL HARDWARE, LINUX &amp; VISUAL REEL
        </span>
        <div className="h-px flex-1 bg-white/[0.08]" aria-hidden="true" />
      </div>

      {/* Cinema Centerpiece Video + Interactive Chapter Jump Pills */}
      <figure className="mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/[0.10] bg-[#0B0F18]/90 shadow-[0_32px_90px_rgba(0,0,0,0.7)]" data-stage>
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#07090E]">
          <video
            ref={videoRef}
            autoPlay={!reducedMotion}
            muted
            loop
            playsInline
            preload="metadata"
            poster="/media/oss-reel-poster.webp"
            data-auto-pause
            onPlay={() => setVideoPlaying(true)}
            onPause={() => setVideoPlaying(false)}
            aria-label="GPL-licensed open-source software product showcase reel"
            className="h-full w-full object-cover"
          >
            <source src="/media/oss-reel.webm" type="video/webm" />
            <source src="/media/oss-reel.mp4" type="video/mp4" />
          </video>
        </div>

        {/* Chapter Jump Bar */}
        <div className="border-t border-white/[0.08] bg-[#090C14] p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Jump to video chapter">
              {CHAPTERS.map((chap) => {
                const active = chap.id === activeChapter;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => jumpToChapter(chap)}
                    data-testid={`oss-chap-${chap.id}`}
                    className={`min-h-[40px] rounded-xl px-3 py-1.5 font-mono text-[13px] font-semibold transition ${
                      active
                        ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                        : "border border-white/[0.08] bg-[#0E131D] text-[#9BA4B8] hover:text-[#F3F6FC]"
                    }`}
                  >
                    {chap.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={toggleVideo}
              aria-label={videoPlaying ? "Pause showcase reel" : "Play showcase reel"}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#07090E] px-3 py-1.5 font-mono text-[13px] font-medium text-[#F3F6FC] transition hover:border-emerald-400/50"
            >
              {videoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{videoPlaying ? "Pause" : "Play"}</span>
            </button>
          </div>

          <figcaption className="mt-3.5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-1">
              <h3 className="font-display text-lg font-bold text-[#F3F6FC]">{currentChapter.title}</h3>
              <p className="text-sm leading-relaxed text-[#CED6E4]">{currentChapter.blurb}</p>
            </div>
            <div className="flex flex-wrap gap-3 font-mono text-[13px]">
              {currentChapter.links.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${link.accent} whitespace-nowrap hover:underline`}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </figcaption>
        </div>
        <details className="spec-drawer border-t border-white/[0.07] bg-[#07090E] px-4 py-2.5 text-[13px] text-[#CED6E4] sm:px-5">
          <summary className="flex items-center justify-between gap-2 font-mono text-[13px] font-medium text-[#9BA4B8] hover:text-[#F3F6FC]">
            <span>Read reel transcript</span>
            <span className="drawer-plus font-mono text-sm text-[#8B99B0]" aria-hidden="true">
              +
            </span>
          </summary>
          <p className="mt-2 leading-relaxed text-[#CED6E4]">{PROFILE_DATA.ossReelTranscript}</p>
        </details>
      </figure>

      {/* Two Interactive Mini-Labs Side-by-Side */}
      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        {/* Mini-Lab 1: SolarShift Live Sky Preview */}
        <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0F18]/85 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[13px] font-semibold tracking-wider text-sky-400 uppercase">
                LIVE GLSL PREVIEW
              </span>
              <h3 className="mt-0.5 font-display text-lg font-bold text-[#F3F6FC]">
                SolarShift Live Sky Engine
              </h3>
            </div>
            <a
              href="https://github.com/small2cats/solarshift-live"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[13px] text-sky-400 hover:underline"
            >
              solarshift-live ↗
            </a>
          </div>

          <div className="relative mt-3 h-[140px] w-full overflow-hidden rounded-xl border border-white/[0.08]">
            <canvas
              ref={solarCanvasRef}
              aria-label="Interactive SolarShift Live solar elevation sky preview"
              className="block h-full w-full"
            />
            <div className="pointer-events-none absolute top-3 left-3 rounded-lg border border-white/15 bg-[#07090E]/75 px-2.5 py-1 font-mono text-[13px] font-bold text-[#F3F6FC] backdrop-blur tabular-nums">
              {formatHour(hour)} Solar Sky
            </div>
          </div>

          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between font-mono text-[13px]">
              <label htmlFor="solar-time-slider" className="flex items-center gap-1.5 text-[#9BA4B8]">
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                <span>Time of Day</span>
              </label>
              <span className="font-bold text-amber-300 tabular-nums">{formatHour(hour)}</span>
            </div>
            <input
              id="solar-time-slider"
              type="range"
              min={0}
              max={23.5}
              step={0.5}
              value={hour}
              onChange={(e) => setHour(parseFloat(e.target.value))}
              className="story-slider"
            />
          </div>
        </div>

        {/* Mini-Lab 2: Hardware & Everyday Tools Switcher */}
        <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0F18]/85 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[13px] font-semibold tracking-wider text-emerald-400 uppercase">
              HARDWARE TOOLS
            </span>
            <div className="flex flex-wrap gap-1" role="tablist" aria-label="Hardware and personal projects">
              {(
                [
                  { id: "watch", label: "Watch" },
                  { id: "santro", label: "Santro" },
                  { id: "zong", label: "Zong Pill" },
                  { id: "gaming", label: "Audio & GPU" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={hardwareTab === tab.id}
                  onClick={() => setHardwareTab(tab.id)}
                  className={`min-h-[40px] rounded-lg px-2.5 py-1.5 font-mono text-[13px] font-semibold transition ${
                    hardwareTab === tab.id
                      ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                      : "text-[#8B99B0] hover:text-[#F3F6FC]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex min-h-[140px] items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#07090E] p-3">
            {hardwareTab === "watch" && (
              <div className="relative grid w-full grid-cols-3 items-center gap-3">
                <img
                  src="/assets/projects/wc_today.webp"
                  width={1080}
                  height={2400}
                  alt="Watch Companion Today dashboard"
                  loading="lazy"
                  className="mx-auto max-h-36 w-auto rounded-lg border border-white/10 object-contain"
                />
                <div className="relative col-span-2">
                  <img
                    src="/assets/projects/showcase_faces.webp"
                    width={1880}
                    height={606}
                    alt="Custom OLED watchface pack"
                    loading="lazy"
                    className="mx-auto max-h-36 w-full rounded-lg border border-white/10 object-contain"
                  />
                  <span className="absolute right-2 bottom-2 rounded bg-[#07090E]/90 px-2 py-0.5 font-mono text-[13px] font-bold text-emerald-300 tabular-nums">
                    LIVE {clockStr}
                  </span>
                </div>
              </div>
            )}

            {hardwareTab === "santro" && (
              <img
                src="/assets/projects/strada-cockpit.webp"
                width={1536}
                height={900}
                alt="Custom StradaOS cockpit dashboard on 2004 Santro headunit"
                loading="lazy"
                className="max-h-40 w-full rounded-lg object-cover"
              />
            )}

            {hardwareTab === "zong" && (
              <img
                src="/assets/projects/zong_main.webp"
                width={1080}
                height={2400}
                alt="Zong Pill minimal Android carrier widget"
                loading="lazy"
                className="mx-auto max-h-40 w-auto rounded-lg border border-white/10 object-contain"
              />
            )}

            {hardwareTab === "gaming" && (
              <div className="flex w-full items-center justify-around gap-4 px-2">
                <div className="flex flex-col items-center gap-2">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/10">
                    <Volume2 className="h-7 w-7 text-emerald-400" />
                  </div>
                  <span className="font-mono text-xs text-emerald-300">C LADSPA + ONNX Gate</span>
                </div>
                <svg viewBox="0 0 120 40" className="h-10 w-28" aria-hidden="true">
                  <path d="M 6 20 Q 60 2, 114 20" fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 4" />
                  <circle cx="60" cy="11" r="4" fill="#F59E0B" />
                </svg>
                <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2 font-mono text-xs text-amber-300">
                  Isolated CCX Seat
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-col justify-between gap-2 text-sm text-[#CED6E4]">
            {hardwareTab === "watch" && (
              <>
                <p>Rootless Health Connect dashboard, custom OLED watchfaces, and Gadgetbridge Bluetooth SPP patches.</p>
                <div className="flex flex-wrap gap-3 font-mono text-[13px]">
                  <a href="https://github.com/small2cats/watch-companion" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">watch-companion ↗</a>
                  <a href="https://github.com/small2cats/xiaomi-watchface-toolkit" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline">xiaomi-watchface-toolkit ↗</a>
                  <a href="https://github.com/small2cats/Gadgetbridge" target="_blank" rel="noopener noreferrer" className="text-[#9BA4B8] hover:underline">Gadgetbridge fork ↗</a>
                </div>
              </>
            )}
            {hardwareTab === "santro" && (
              <>
                <p>ARM Linux kernel module ending ACC bootloops plus zero-libc I2C -18 dB preamp DSP for my 2004 Santro.</p>
                <div className="flex flex-wrap gap-3 font-mono text-[13px]">
                  <a href="https://github.com/small2cats/mt8163-headunit-toolkit" target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">mt8163-headunit-toolkit ↗</a>
                  <a href="https://github.com/small2cats/StradaOS" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">StradaOS fork ↗</a>
                </div>
              </>
            )}
            {hardwareTab === "zong" && (
              <>
                <p>Minimal Android quick-settings carrier usage pill plus WAL-safe SQLite FTS5 workstation memory sync.</p>
                <div className="flex flex-wrap gap-3 font-mono text-[13px]">
                  <a href="https://github.com/small2cats/zong-pill" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">zong-pill ↗</a>
                  <a href="https://github.com/small2cats/agy-sync-distill" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline">agy-sync-distill ↗</a>
                </div>
              </>
            )}
            {hardwareTab === "gaming" && (
              <>
                <p>Ryzen CCX isolation for concurrent 4K/144Hz game streaming, PipeWire speaker firewall, and quiet Android TV P2P.</p>
                <div className="flex flex-wrap gap-3 font-mono text-[13px]">
                  <a href="https://github.com/small2cats/sunshine-multiseat-guard" target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">sunshine-multiseat-guard ↗</a>
                  <a href="https://github.com/small2cats/voiceprint-gate" target="_blank" rel="noopener noreferrer" className="text-sky-400 hover:underline">voiceprint-gate ↗</a>
                  <a href="https://github.com/small2cats/tv-p2p-quiet" target="_blank" rel="noopener noreferrer" className="text-[#9BA4B8] hover:underline">tv-p2p-quiet ↗</a>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Collapsible Full 15-Repo Semantic Catalog (For Deep Readers & Text-Only LLMs) */}
      <details className="spec-drawer rounded-2xl border border-white/[0.08] bg-[#0B0F18]/75 px-5 py-3.5 text-sm text-[#CED6E4]">
        <summary className="flex items-center justify-between gap-3 font-mono text-[13px] font-semibold text-emerald-300">
          <span>+ Complete GPL-licensed catalog (13 original tools + 2 upstream forks)</span>
          <span className="drawer-plus font-mono text-base text-[#8B99B0]" aria-hidden="true">
            +
          </span>
        </summary>
        <div className="mt-4 grid gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROFILE_DATA.repos.map((repo) => (
            <div key={repo.slug} className="flex flex-col justify-between rounded-xl border border-white/[0.07] bg-[#07090E] p-3.5">
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-emerald-400">{repo.license}</span>
                  <span className="text-[#8B99B0]">{repo.version}</span>
                </div>
                <div className="mt-1 font-display text-sm font-bold text-[#F3F6FC]">{repo.name}</div>
                <div className="mt-0.5 font-mono text-xs text-[#8B99B0]">{repo.stack}</div>
                <p className="mt-2 text-[13px] leading-relaxed text-[#CED6E4]">{repo.summary}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-3 font-mono text-xs">
                <a href={repo.url} target="_blank" rel="noopener noreferrer" className="text-emerald-400 hover:underline">
                  {repo.slug} ↗
                </a>
                {repo.liveUrl && (
                  <a href={repo.liveUrl} className="text-sky-400 hover:underline">
                    Live App →
                  </a>
                )}
                {repo.extraLink && (
                  <a href={repo.extraLink.url} target="_blank" rel="noopener noreferrer" className="text-amber-300 hover:underline">
                    {repo.extraLink.label} ↗
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
};
