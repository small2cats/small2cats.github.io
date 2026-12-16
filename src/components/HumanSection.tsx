import React, { useState } from "react";
import { Eye, Gamepad2, Radio } from "lucide-react";

export const HumanSection: React.FC = () => {
  const [cockpitView, setCockpitView] = useState<boolean>(false);
  const [flowHighlighted, setFlowHighlighted] = useState<boolean>(false);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12" data-stage>
      {/* Card 1: Two Rescued Cats (Golden-hour Ken Burns drift) */}
      <figure className="group relative flex min-h-[250px] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-white/[0.08] bg-[#07090E] transition-colors duration-300 hover:border-amber-400/40 sm:min-h-[275px] lg:col-span-7">
        <div className="relative aspect-[16/10] w-full overflow-hidden sm:absolute sm:inset-0 sm:aspect-auto sm:h-full">
          <img
            src="/media/human/cats.webp"
            width={1120}
            height={640}
            alt="Two rescued cats outdoors in golden-hour sunlight: a white long-haired cat on concrete tiles and a tabby-and-white cat resting its paws on a rooftop rail"
            loading="lazy"
            decoding="async"
            className="animate-ken-burns h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#07090E] to-transparent sm:hidden"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none hidden bg-gradient-to-t from-[#07090E] via-[#07090E]/72 via-35% to-transparent sm:absolute sm:inset-0 sm:block"
        />
        <figcaption className="relative z-10 min-w-0 space-y-1.5 px-5 pt-2 pb-5 sm:p-6">
          <span className="block font-mono text-[13px] font-semibold tracking-wider text-amber-400 uppercase">
            ANIMAL WELFARE · SINCE 17
          </span>
          <h3 className="font-display text-lg font-bold tracking-tight text-[#F3F6FC] sm:text-xl">
            Two Cats &amp; Animal Welfare Since 17
          </h3>
          <p className="text-sm leading-relaxed text-[#CED6E4] sm:text-base">
            Two rescues at home alongside funding neighborhood TNR and street-cat care across Karachi since age 17.
          </p>
        </figcaption>
      </figure>

      {/* Card 2: 2004 Hyundai Santro with Interactive Cockpit Peek */}
      <figure className="group relative flex min-h-[250px] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-white/[0.08] bg-[#07090E] transition-colors duration-300 hover:border-amber-400/40 sm:min-h-[275px] lg:col-span-5">
        <div className="relative aspect-[16/10] w-full overflow-hidden sm:absolute sm:inset-0 sm:aspect-auto sm:h-full">
          <img
            src={cockpitView ? "/assets/projects/strada-cockpit.webp" : "/media/human/santro-2004.webp"}
            width={cockpitView ? 1536 : 960}
            height={cockpitView ? 900 : 640}
            alt={
              cockpitView
                ? "Custom dark-cockpit StradaOS speedometer interface running inside the 2004 Hyundai Santro headunit"
                : "White 2004 Hyundai Santro hatchback parked on a dark studio floor"
            }
            loading="lazy"
            decoding="async"
            className={`h-full w-full transition-all duration-500 ${
              cockpitView ? "object-cover object-center" : "object-cover object-center sm:object-[50%_58%]"
            }`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#07090E] to-transparent sm:hidden"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none hidden bg-gradient-to-t from-[#07090E] via-[#07090E]/75 via-38% to-transparent sm:absolute sm:inset-0 sm:block"
        />

        <button
          type="button"
          aria-pressed={cockpitView}
          onClick={() => setCockpitView((prev) => !prev)}
          data-testid="santro-cockpit-toggle"
          className="absolute top-4 right-4 z-20 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/20 bg-[#07090E]/85 px-3 py-1.5 font-mono text-[13px] font-semibold text-amber-300 backdrop-blur transition hover:border-amber-400/60"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{cockpitView ? "2004 Exterior" : "Peek Cockpit"}</span>
        </button>

        <figcaption className="relative z-10 min-w-0 space-y-1.5 px-5 pt-2 pb-5 sm:p-6">
          <span className="block font-mono text-[13px] font-semibold tracking-wider text-amber-400 uppercase">
            16 YEARS · ONE CAR
          </span>
          <h3 className="font-display text-lg font-bold tracking-tight text-[#F3F6FC] sm:text-xl">
            16 Years With One 2004 Santro
          </h3>
          <p className="text-sm leading-relaxed text-[#CED6E4] sm:text-base">
            Kept the same white 2004 Hyundai Santro running for 16 years down to its headunit kernel and audio DSP.
          </p>
        </figcaption>
      </figure>

      {/* Card 3: Split Darkroom Card (Private GPU Link + Off-Screen Strength Training) */}
      <div className="grid grid-cols-1 gap-6 rounded-2xl border border-white/[0.08] bg-[#0B0F18]/90 p-4 transition-colors duration-300 hover:border-amber-400/40 sm:p-5 lg:col-span-12 lg:grid-cols-12">
        {/* Left Half: Private GPU Streaming Link */}
        <figure className="flex min-w-0 flex-col justify-between gap-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[13px] font-semibold tracking-wider text-amber-400 uppercase">
              PRIVATE STREAMING LINK
            </span>
            <button
              type="button"
              aria-pressed={flowHighlighted}
              onClick={() => setFlowHighlighted((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-1.5 font-mono text-[13px] font-semibold text-amber-300 transition hover:bg-amber-500/20"
            >
              <Radio className="h-3.5 w-3.5" /> {flowHighlighted ? "Highlight Off" : "Preview Link Flow"}
            </button>
          </div>

          <div className="rounded-xl border border-white/[0.06] bg-[#07090E]/70 px-4 py-3">
            <svg
              viewBox="0 0 380 135"
              role="img"
              className="mx-auto w-full max-w-sm"
              aria-label="Conceptual topology between home Ryzen GPU workstation and remote wireless gamepad"
            >
              {/* Workstation Tower */}
              <rect x="18" y="24" width="70" height="80" rx="10" fill="#07090E" stroke="#38BDF8" strokeWidth="1.5" />
              <rect x="30" y="38" width="46" height="8" rx="3" fill="#1E293B" />
              <circle cx="53" cy="70" r="14" fill="none" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 3" />
              <text x="53" y="122" textAnchor="middle" fill="#9BA4B8" fontSize="12" fontFamily="monospace">
                RYZEN GPU SEAT
              </text>

              {/* Curved Link Arc */}
              <path
                d="M 94 64 Q 190 8, 286 64"
                fill="none"
                stroke={flowHighlighted ? "#34D399" : "#F59E0B"}
                strokeWidth={flowHighlighted ? "3" : "2"}
                strokeDasharray="6 6"
              />
              <circle cx="190" cy="36" r={flowHighlighted ? "7" : "5"} fill={flowHighlighted ? "#34D399" : "#F59E0B"} />

              {/* Gamepad Node */}
              <rect x="290" y="36" width="72" height="58" rx="14" fill="#07090E" stroke="#F59E0B" strokeWidth="1.5" />
              <g transform="translate(314, 53)">
                <Gamepad2 className="h-6 w-6 text-amber-300" />
              </g>
              <text x="326" y="114" textAnchor="middle" fill="#9BA4B8" fontSize="12" fontFamily="monospace">
                FRIEND SEAT
              </text>
            </svg>
          </div>

          <figcaption className="min-w-0 space-y-1">
            <h3 className="font-display text-lg font-bold tracking-tight text-[#F3F6FC] sm:text-xl">
              Built for a Childhood Friend
            </h3>
            <p className="text-sm leading-relaxed text-[#CED6E4] sm:text-base">
              A private Sunshine and Moonlight streaming link off my home GPU so a childhood friend can drop in on an isolated Linux seat anytime.
            </p>
          </figcaption>
        </figure>

        {/* Right Half: Home Rack Strength Training */}
        <div className="flex min-w-0 flex-col justify-between gap-4 border-t border-white/[0.08] pt-5 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[13px] font-semibold tracking-wider text-amber-400 uppercase">
              OFF-SCREEN HABITS
            </span>
            <span className="font-mono text-[13px] text-[#9BA4B8]">Zero Shortcuts</span>
          </div>

          <div className="my-auto space-y-2.5 rounded-xl border border-white/[0.06] bg-[#07090E]/70 p-4">
            <div className="font-mono text-[13px] text-emerald-400">SPARE-ROOM POWER RACK</div>
            <h3 className="font-display text-lg font-bold tracking-tight text-[#F3F6FC] sm:text-xl">
              Home Rack Strength Training
            </h3>
            <p className="text-sm leading-relaxed text-[#CED6E4] sm:text-base">
              Quiet compound barbell work in a spare-room rack: progressive overload, zero shortcuts, and clear focus after the screens go dark.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
