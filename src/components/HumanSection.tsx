import React, { useState } from "react";
import { Eye, Gamepad2, Radio } from "lucide-react";

export const HumanSection: React.FC = () => {
  const [cockpitView, setCockpitView] = useState<boolean>(false);
  const [seatPinged, setSeatPinged] = useState<boolean>(false);

  const pingSeat = () => {
    setSeatPinged(true);
    window.setTimeout(() => setSeatPinged(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12" data-stage>
      {/* Card 1: Two Rescued Cats (Golden-hour Ken Burns drift) */}
      <figure className="group relative flex min-h-[260px] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-white/[0.08] bg-[#07090E] transition-colors duration-300 hover:border-amber-400/40 sm:min-h-[300px] lg:col-span-7">
        <div className="relative aspect-[16/10] w-full overflow-hidden sm:absolute sm:inset-0 sm:aspect-auto sm:h-full">
          <img
            src="/media/human/cats.webp"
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
          <span className="block font-mono text-xs font-semibold tracking-wider text-amber-400 uppercase">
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

      {/* Card 2: Private Streaming Link (Interactive Animated SVG Packet Arc) */}
      <figure className="group relative flex min-h-[260px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0F18]/90 p-5 transition-colors duration-300 hover:border-amber-400/40 sm:min-h-[300px] sm:p-6 lg:col-span-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold tracking-wider text-amber-400 uppercase">
            PRIVATE STREAMING LINK
          </span>
          <button
            type="button"
            onClick={pingSeat}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-500/10 px-3 py-1 font-mono text-[13px] font-semibold text-amber-300 transition hover:bg-amber-500/20"
          >
            <Radio className="h-3.5 w-3.5" /> {seatPinged ? "4K/144Hz Active!" : "Ping Seat"}
          </button>
        </div>

        <div className="my-auto py-4">
          <svg
            viewBox="0 0 360 150"
            className="w-full"
            aria-label="Animated link between home GPU workstation and remote wireless gamepad"
          >
            {/* Workstation Tower */}
            <rect x="20" y="34" width="66" height="90" rx="10" fill="#07090E" stroke="#38BDF8" strokeWidth="1.5" />
            <rect x="32" y="48" width="42" height="8" rx="3" fill="#1E293B" />
            <circle cx="53" cy="84" r="14" fill="none" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="53" y="138" textAnchor="middle" fill="#8B99B0" fontSize="9" fontFamily="monospace">
              RYZEN GPU SEAT
            </text>

            {/* Curved Packet Stream */}
            <path
              d="M 92 75 Q 180 14, 268 75"
              fill="none"
              stroke={seatPinged ? "#34D399" : "#F59E0B"}
              strokeWidth={seatPinged ? "2.8" : "2"}
              strokeDasharray="6 6"
            />
            <circle cx="180" cy="44" r={seatPinged ? "7" : "5"} fill={seatPinged ? "#34D399" : "#F59E0B"} />

            {/* Gamepad Node */}
            <rect x="272" y="48" width="68" height="62" rx="14" fill="#07090E" stroke="#F59E0B" strokeWidth="1.5" />
            <g transform="translate(294, 67)">
              <Gamepad2 className="h-6 w-6 text-amber-300" />
            </g>
            <text x="306" y="128" textAnchor="middle" fill="#8B99B0" fontSize="9" fontFamily="monospace">
              CHILDHOOD FRIEND
            </text>
          </svg>
        </div>

        <figcaption className="min-w-0 space-y-1.5">
          <h3 className="font-display text-lg font-bold tracking-tight text-[#F3F6FC] sm:text-xl">
            Built for a Childhood Friend
          </h3>
          <p className="text-sm leading-relaxed text-[#CED6E4] sm:text-base">
            A private Sunshine and Moonlight streaming link off my home GPU so a childhood friend can drop in on an isolated Linux seat anytime.
          </p>
        </figcaption>
      </figure>

      {/* Card 3: Home Rack Iron (Animated Kinetic Darkroom Barbell SVG) */}
      <figure className="group relative flex min-h-[260px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0F18]/90 p-5 transition-colors duration-300 hover:border-amber-400/40 sm:min-h-[295px] sm:p-6 lg:col-span-6">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs font-semibold tracking-wider text-amber-400 uppercase">
            HOME RACK IRON
          </span>
          <span className="font-mono text-[13px] text-[#8B99B0]">Zero Shortcuts</span>
        </div>

        <div className="my-auto py-4">
          <svg
            viewBox="0 0 380 155"
            className="w-full"
            aria-label="Darkroom architectural illustration of a power rack and Olympic barbell"
          >
            {/* Floor & Spotlight */}
            <ellipse cx="190" cy="140" rx="140" ry="8" fill="rgba(245,158,11,0.12)" />
            {/* Uprights */}
            <rect x="92" y="18" width="8" height="122" rx="2" fill="#1E293B" stroke="rgba(255,255,255,0.16)" />
            <rect x="280" y="18" width="8" height="122" rx="2" fill="#1E293B" stroke="rgba(255,255,255,0.16)" />
            <rect x="92" y="18" width="196" height="7" rx="2" fill="#243045" />
            {/* Safety Pins */}
            <line x1="92" y1="92" x2="288" y2="92" stroke="rgba(56,189,248,0.35)" strokeWidth="2" strokeDasharray="4 4" />
            {/* Animated Olympic Barbell Group */}
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; 0 -10; 0 0"
                dur="5.5s"
                repeatCount="indefinite"
              />
              <rect x="34" y="64" width="312" height="5" rx="2.5" fill="#CED6E4" />
              {/* Left Plates */}
              <rect x="46" y="40" width="12" height="54" rx="3" fill="#0E1420" stroke="#F59E0B" strokeWidth="1.5" />
              <rect x="61" y="45" width="9" height="44" rx="2" fill="#151D2E" stroke="#38BDF8" strokeWidth="1.2" />
              {/* Right Plates */}
              <rect x="322" y="40" width="12" height="54" rx="3" fill="#0E1420" stroke="#F59E0B" strokeWidth="1.5" />
              <rect x="310" y="45" width="9" height="44" rx="2" fill="#151D2E" stroke="#38BDF8" strokeWidth="1.2" />
            </g>
          </svg>
        </div>

        <figcaption className="min-w-0 space-y-1.5">
          <h3 className="font-display text-lg font-bold tracking-tight text-[#F3F6FC] sm:text-xl">
            Home Rack Iron
          </h3>
          <p className="text-sm leading-relaxed text-[#CED6E4] sm:text-base">
            Quiet barbell work in a spare room. Compound lifts, honest progression, and clear focus after the screens go dark.
          </p>
        </figcaption>
      </figure>

      {/* Card 4: 2004 Hyundai Santro with Interactive Cockpit Peek */}
      <figure className="group relative flex min-h-[260px] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-white/[0.08] bg-[#07090E] transition-colors duration-300 hover:border-amber-400/40 sm:min-h-[295px] lg:col-span-6">
        <div className="relative aspect-[16/10] w-full overflow-hidden sm:absolute sm:inset-0 sm:aspect-auto sm:h-full">
          <img
            src={cockpitView ? "/assets/projects/strada-cockpit.webp" : "/media/human/santro-2004.webp"}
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
          onClick={() => setCockpitView((prev) => !prev)}
          data-testid="santro-cockpit-toggle"
          className="absolute top-4 right-4 z-20 inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-white/20 bg-[#07090E]/85 px-3 py-1.5 font-mono text-[13px] font-semibold text-amber-300 backdrop-blur transition hover:border-amber-400/60"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>{cockpitView ? "2004 Exterior" : "Peek Cockpit"}</span>
        </button>

        <figcaption className="relative z-10 min-w-0 space-y-1.5 px-5 pt-2 pb-5 sm:p-6">
          <span className="block font-mono text-xs font-semibold tracking-wider text-amber-400 uppercase">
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
    </div>
  );
};
