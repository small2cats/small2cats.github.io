import React, { useState } from "react";
import { Bot, CheckCircle2, FileCode2, ServerCog, ShieldCheck } from "lucide-react";

interface Stage {
  id: string;
  step: string;
  title: string;
  metric: string;
  summary: string;
  icon: React.ReactNode;
}

const STAGES: Stage[] = [
  {
    id: "specs",
    step: "01",
    title: "Specs & Jira Architecture",
    metric: "2,900+ Items · 66 Epics",
    summary:
      "Distilled complex equity, options, risk, and admin edge cases across 50+ trading windows into crisp, testable acceptance specs.",
    icon: <FileCode2 className="h-4 w-4 text-sky-400" />,
  },
  {
    id: "agents",
    step: "02",
    title: "16-Agent AI Org",
    metric: "~20% Overnight Unattended",
    summary:
      "Orchestrated specialized agents for story drafting, adversarial edge-case audits, code review, and cost-tiered model routing.",
    icon: <Bot className="h-4 w-4 text-emerald-400" />,
  },
  {
    id: "mcp",
    step: "03",
    title: "Custom Jira/Confluence MCP",
    metric: "14 Zero-Dep Tools",
    summary:
      "Built a clean MCP bridge tying documentation, tickets, and code-level tracing together with zero manual copy-paste drift.",
    icon: <ServerCog className="h-4 w-4 text-amber-400" />,
  },
  {
    id: "qa",
    step: "04",
    title: "Evidence-Gated Headless QA",
    metric: "170+ Scripts · 2,947 Criteria",
    summary:
      "Engineered an off-screen live WPF test harness verifying 2,947 criteria one by one—cutting feature defect rate by 60%.",
    icon: <ShieldCheck className="h-4 w-4 text-emerald-400" />,
  },
];

export const AiPipelineVisual: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>("agents");
  const active = STAGES.find((s) => s.id === selectedId) ?? STAGES[1];

  return (
    <div className="hairline-card rounded-2xl p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
            AI-Augmented Delivery System
          </span>
          <h3 className="mt-1 font-display text-xl font-bold text-[#ECF0F8] sm:text-2xl">
            How One Person Ran a 16-Agent Delivery & Verification Org
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5" /> 2,947 Criteria Certified
        </span>
      </div>

      {/* Responsive 4-Node Flow Grid */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((stage, idx) => {
          const isSelected = stage.id === selectedId;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setSelectedId(stage.id)}
              className={`group relative flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                isSelected
                  ? "border-emerald-400/50 bg-[#141B29] shadow-[0_0_24px_rgba(16,185,129,0.10)]"
                  : "border-white/[0.08] bg-[#0B0E14] hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#10141E]">
                  {stage.icon}
                </span>
                <span className="font-mono text-xs text-[#647087]">
                  {stage.step} {idx < STAGES.length - 1 ? "->" : "✓"}
                </span>
              </div>
              <div className="mt-3">
                <div className="font-display text-sm font-bold text-[#ECF0F8]">
                  {stage.title}
                </div>
                <div className="mt-1 font-mono text-xs font-medium text-emerald-400 tabular-nums">
                  {stage.metric}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Inspectable Stage Detail */}
      <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#090B10] px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 shrink-0">{active.icon}</div>
          <p className="text-sm leading-relaxed text-[#9BA4B8]">{active.summary}</p>
        </div>
        <div className="shrink-0 font-mono text-xs text-amber-400 tabular-nums">
          -60% Defect Rate · 13 Certified Windows
        </div>
      </div>
    </div>
  );
};
