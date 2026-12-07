import React, { useEffect, useRef, useState } from "react";
import { Flame, Gauge, Pause, Play } from "lucide-react";
import { useInView } from "./useInView";

interface Packet {
  id: number;
  x: number;
  speed: number;
  lane: "naive" | "opt";
  stalled: boolean;
}

export const TickLatencyRace: React.FC = () => {
  const [floodMode, setFloodMode] = useState<boolean>(true);
  const [paused, setPaused] = useState<boolean>(false);
  const [naiveMs, setNaiveMs] = useState<number>(43.8);
  const [optAvgMs, setOptAvgMs] = useState<number>(2.4);
  const [optP99Ms, setOptP99Ms] = useState<number>(4.9);
  const [drops, setDrops] = useState<number>(19);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(containerRef, { threshold: 0.05 });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    packets: Packet[];
    nextId: number;
    lastSpawn: number;
  }>({
    packets: [],
    nextId: 1,
    lastSpawn: 0,
  });

  const active = !paused && inView;

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setPaused(true);
    }
  }, []);

  // Update realistic telemetry readouts only while active & visible
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      if (floodMode) {
        setNaiveMs(Number((41 + Math.random() * 14).toFixed(1)));
        setOptAvgMs(Number((2.3 + Math.random() * 0.25).toFixed(1)));
        setOptP99Ms(Number((4.7 + Math.random() * 0.45).toFixed(1)));
        setDrops((d) => (d > 80 ? 24 : d + Math.floor(Math.random() * 3)));
      } else {
        setNaiveMs(Number((18 + Math.random() * 6).toFixed(1)));
        setOptAvgMs(Number((1.8 + Math.random() * 0.2).toFixed(1)));
        setOptP99Ms(Number((3.4 + Math.random() * 0.4).toFixed(1)));
        setDrops(2);
      }
    }, 650);
    return () => window.clearInterval(timer);
  }, [floodMode, active]);

  // Lightweight 60fps canvas animation showing queue pileup vs sub-3ms flow
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;

    const drawFrame = (ts: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
          canvas.width = Math.round(rect.width * dpr);
          canvas.height = Math.round(rect.height * dpr);
        }
      }
      const w = rect.width || 600;
      const h = rect.height || 170;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const naiveY = Math.round(h * 0.30);
      const optY = Math.round(h * 0.74);

      // Spawn packets
      const spawnInterval = floodMode ? 95 : 260;
      if (active && ts - stateRef.current.lastSpawn > spawnInterval) {
        stateRef.current.lastSpawn = ts;
        stateRef.current.packets.push({
          id: stateRef.current.nextId++,
          x: 16,
          speed: floodMode ? 1.55 : 2.2,
          lane: "naive",
          stalled: floodMode && Math.random() < 0.72,
        });
        stateRef.current.packets.push({
          id: stateRef.current.nextId++,
          x: 16,
          speed: 6.4,
          lane: "opt",
          stalled: false,
        });
      }

      // Track tracks
      const drawTrack = (y: number, gateX: number, labelColor: string, trackTint: string) => {
        ctx.strokeStyle = trackTint;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(18, y);
        ctx.lineTo(w - 22, y);
        ctx.stroke();

        // Pipeline nodes: Socket -> Dispatcher -> Screen
        const nodes = [18, gateX, w - 24];
        nodes.forEach((nx, i) => {
          ctx.fillStyle = i === 1 ? labelColor : "#1E293B";
          ctx.strokeStyle = labelColor;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(nx, y, i === 1 ? 6 : 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      };

      const gateX = Math.round(w * 0.56);
      drawTrack(naiveY, gateX, "#F59E0B", "rgba(245, 158, 11, 0.2)");
      drawTrack(optY, gateX, "#10B981", "rgba(16, 185, 129, 0.25)");

      // Labels inside canvas top-left of each lane
      ctx.font = "600 11px 'JetBrains Mono', monospace";
      ctx.fillStyle = "#9BA4B8";
      ctx.fillText("WIRE", 10, 16);
      ctx.fillText("UI PIPELINE", gateX - 36, 16);
      ctx.fillText("SCREEN", w - 58, 16);

      // Update & draw packets
      const nextPackets: Packet[] = [];
      for (const p of stateRef.current.packets) {
        if (active) {
          if (p.lane === "naive" && p.stalled && p.x > gateX - 42 && p.x < gateX - 6) {
            p.x += p.speed * 0.22; // UI thread dispatch bottleneck
          } else {
            p.x += p.speed;
          }
        }
        if (p.x <= w - 20) {
          nextPackets.push(p);
          const y = p.lane === "naive" ? naiveY : optY;
          const isStalling = p.lane === "naive" && p.x > gateX - 48 && p.x < gateX + 4;
          ctx.fillStyle =
            p.lane === "opt"
              ? "#10B981"
              : isStalling
                ? "#EF4444"
                : "#F59E0B";
          ctx.beginPath();
          ctx.roundRect(p.x - 6, y - 5, 12, 10, 3);
          ctx.fill();
        }
      }
      stateRef.current.packets = nextPackets.slice(-90);
      ctx.restore();

      if (active) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(performance.now());
    return () => window.cancelAnimationFrame(rafId);
  }, [floodMode, active]);

  return (
    <div ref={containerRef} className="hairline-card rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Production Telemetry Model (Simulated)
          </span>
          <h3 className="mt-1 font-display text-lg font-bold text-[#ECF0F8]">
            Feel the Difference Between 44 ms and 2.4 ms
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFloodMode(false)}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition ${
              !floodMode
                ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/50"
                : "border border-white/[0.08] bg-[#090B10] text-[#9BA4B8] hover:text-[#ECF0F8]"
            }`}
          >
            <Gauge className="h-3.5 w-3.5" /> Normal Flow
          </button>
          <button
            type="button"
            onClick={() => setFloodMode(true)}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition ${
              floodMode
                ? "bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/50"
                : "border border-white/[0.08] bg-[#090B10] text-[#9BA4B8] hover:text-[#ECF0F8]"
            }`}
          >
            <Flame className="h-3.5 w-3.5" /> Market-Open Flood
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Resume simulation" : "Pause simulation"}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#090B10] px-3 py-1.5 font-mono text-xs text-[#9BA4B8] transition hover:text-[#ECF0F8]"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {paused ? "Run" : "Pause"}
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-amber-500/20 bg-[#090B10]/90 px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium text-amber-300">
              Native UI-Thread Dispatch (Before)
            </span>
            <span className="font-mono text-xs text-rose-400 tabular-nums">
              {drops} queued stalls
            </span>
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-amber-400 tabular-nums">
            ~{naiveMs.toFixed(1)} ms{" "}
            <span className="text-xs font-normal text-[#9BA4B8]">tick-to-paint</span>
          </div>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-[#090B10]/90 px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-medium text-emerald-400">
              Optimized Render Pipeline (After)
            </span>
            <span className="font-mono text-xs text-emerald-300 tabular-nums">
              0 dropped frames
            </span>
          </div>
          <div className="mt-1 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
            {optAvgMs.toFixed(1)} ms{" "}
            <span className="text-xs font-normal text-[#9BA4B8]">
              avg · {optP99Ms.toFixed(1)} ms p99
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-white/[0.06] bg-[#07090D] p-2">
        <canvas
          ref={canvasRef}
          className="block h-[150px] w-full sm:h-[170px]"
          aria-label="Live tick-to-screen latency comparison pipeline animation"
        />
      </div>
    </div>
  );
};
