import React, { useState } from "react";
import { Bot, CheckCircle2, FileCode2, ServerCog, ShieldCheck } from "lucide-react";

interface Stage {
  id: string;
  accentClass: string;
  title: string;
  metric: string;
  summary: string;
  icon: React.ReactNode;
}

const STAGES: Stage[] = [
  {
    id: "specs",
    accentClass: "bg-sky-400",
    title: "Engine & Product Specs",
    metric: "~9,000 ACs · 26 Backend FRs",
    summary:
      "Authored ~9,000 acceptance criteria plus full Algo Engine, Order Engine, and Risk Engine specs across 26 backend feature requests in ~2 months.",
    icon: <FileCode2 className="h-4 w-4 text-sky-400" />,
  },
  {
    id: "agents",
    accentClass: "bg-emerald-400",
    title: "16-Agent Delivery Org",
    metric: "~20% Overnight Unattended",
    summary:
      "Specialized agents governed by 16 mechanical control-plane hooks, external context-pressure supervision, adversarial audits, and cost-tiered model routing.",
    icon: <Bot className="h-4 w-4 text-emerald-400" />,
  },
  {
    id: "mcp",
    accentClass: "bg-amber-400",
    title: "Jira & Confluence MCP",
    metric: "14 Zero-Dep Tools",
    summary:
      "Custom STDIO Jira & Confluence MCP bridge (13 tools + attachment CLI) with ADF-to-Markdown sync, truncation guards, and post-write read-back verification.",
    icon: <ServerCog className="h-4 w-4 text-amber-400" />,
  },
  {
    id: "qa",
    accentClass: "bg-emerald-400",
    title: "Headless UI Verification",
    metric: "170+ Live Scripts · -60% Defects",
    summary:
      "Off-screen live UI harness and 45+ documented agent failure-mode invariants holding every release to hard pass/fail evidence—cutting feature defect rate by 60%.",
    icon: <ShieldCheck className="h-4 w-4 text-emerald-400" />,
  },
];

export const AiPipelineVisual: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>("specs");
  const active = STAGES.find((s) => s.id === selectedId) ?? STAGES[0];

  return (
    <div className="hairline-card min-w-0 rounded-2xl p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
            AI-ORCHESTRATED DELIVERY
          </span>
          <h3 className="mt-1 min-w-0 break-words font-display text-xl font-bold text-[#ECF0F8] sm:text-2xl">
            The AI-Orchestrated Delivery Loop
          </h3>
        </div>
        <span className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> <span className="min-w-0 break-words">~9,000 ACs · -60% Defects</span>
        </span>
      </div>

      {/* Responsive 4-Node Flow Grid */}
      <div className="mt-5 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((stage, idx) => {
          const isSelected = stage.id === selectedId;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setSelectedId(stage.id)}
              className={`group relative flex min-w-0 flex-col justify-between rounded-xl border p-4 text-left transition ${
                isSelected
                  ? "border-emerald-400/50 bg-[#141B29] shadow-[0_0_24px_rgba(16,185,129,0.10)]"
                  : "border-white/[0.08] bg-[#0B0E14] hover:border-white/20"
              }`}
            >
              <div className="flex min-w-0 items-center justify-between gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#10141E]">
                  {stage.icon}
                </span>
                <span className="inline-flex min-w-0 items-center gap-1.5" aria-hidden="true">
                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${stage.accentClass}`} />
                  <span className="font-mono text-xs text-[#647087]">
                    {idx < STAGES.length - 1 ? "→" : "✓"}
                  </span>
                </span>
              </div>
              <div className="mt-3 min-w-0">
                <div className="min-w-0 break-words font-display text-sm font-bold text-[#ECF0F8]">
                  {stage.title}
                </div>
                <div className="mt-1 min-w-0 break-words font-mono text-xs font-medium text-emerald-400 tabular-nums">
                  {stage.metric}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Concise Stage Detail */}
      <div className="mt-4 flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#090B10] px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
        <div className="flex min-w-0 items-start gap-3">
          <div className="mt-0.5 shrink-0">{active.icon}</div>
          <p className="min-w-0 break-words text-sm leading-relaxed text-[#9BA4B8]">{active.summary}</p>
        </div>
        <div className="min-w-0 break-words font-mono text-xs text-amber-400 tabular-nums">
          Algo · Order · Risk Engines
        </div>
      </div>

      {/* Always-Rendered Clean-Room Open-Source Links */}
      <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#0B0E14] px-4 py-3 font-mono text-xs">
        <span className="min-w-0 break-words text-[#647087]">Clean-Room Open Source (GPLv3):</span>
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1.5">
          <a
            href="https://github.com/small2cats/claude-harness-os"
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap text-emerald-400 hover:underline"
          >
            claude-harness-os ↗
          </a>
          <a
            href="https://github.com/small2cats/claude-harness-os/blob/main/docs/FAILURE-MODES.md"
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-0 break-words text-sky-400 hover:underline"
          >
            45+ Failure-Mode Field <span className="whitespace-nowrap">Guide ↗</span>
          </a>
          <a
            href="https://github.com/small2cats/atlassian-mcp-bridge"
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap text-amber-400 hover:underline"
          >
            atlassian-mcp-bridge ↗
          </a>
        </div>
      </div>
    </div>
  );
};
