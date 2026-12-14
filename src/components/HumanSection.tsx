import React from "react";

interface HumanCard {
  id: string;
  eyebrow: string;
  title: string;
  copy: string;
  image: string;
  alt: string;
  spanClass: string;
  imgPosClass: string;
}

const HUMAN_CARDS: readonly HumanCard[] = [
  {
    id: "cats",
    eyebrow: "ANIMAL WELFARE · SINCE 17",
    title: "Two Cats & Animal Welfare Since 17",
    copy: "Two rescues at home—and funding neighborhood TNR, vet care, and street-cat feeding across Karachi since age 17. It's also where @small2cats comes from.",
    image: "/media/human/cats.webp",
    alt: "Two rescued cats photographed in darkroom chiaroscuro lighting",
    spanClass: "lg:col-span-7",
    imgPosClass: "object-top sm:object-[50%_20%] lg:object-center",
  },
  {
    id: "gaming-link",
    eyebrow: "PRIVATE STREAMING LINK",
    title: "Built for a Childhood Friend",
    copy: "A private Sunshine/Moonlight streaming link off my home GPU so a childhood friend can drop in and play on an isolated Linux seat anytime.",
    image: "/media/human/gaming-link.webp",
    alt: "Minimalist workstation to gamepad streaming arc representing a private Sunshine and Moonlight link",
    spanClass: "lg:col-span-5",
    imgPosClass: "object-top sm:object-[50%_16%] lg:object-center",
  },
  {
    id: "santro",
    eyebrow: "16 YEARS · ONE CAR",
    title: "16 Years With One 2005 Santro",
    copy: "Kept the same white 2005 Hyundai Santro running and quietly refined for 16 years instead of chasing upgrades—fixing what breaks, right down to its headunit kernel and audio DSP.",
    image: "/media/human/santro-2005.webp",
    alt: "Stock white 2005 Hyundai Santro photographed in darkroom studio lighting with warm headlights",
    spanClass: "lg:col-span-6",
    imgPosClass: "object-top sm:object-[50%_28%] lg:object-center",
  },
  {
    id: "lifting",
    eyebrow: "HOME RACK IRON",
    title: "Home Rack Iron",
    copy: "Quiet barbell work in a spare room—compound lifts, honest progression, and zero shortcuts after the screens go dark.",
    image: "/media/human/lifting-poster.webp",
    alt: "Barbell bench press lockout in darkroom chiaroscuro lighting",
    spanClass: "lg:col-span-6",
    imgPosClass: "object-top sm:object-[50%_30%] lg:object-center",
  },
];

export const HumanSection: React.FC = () => {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {HUMAN_CARDS.map((card) => (
        <article
          key={card.id}
          className={`group relative flex min-h-[320px] min-w-0 flex-col justify-end overflow-hidden rounded-2xl border border-white/[0.08] bg-[#090B10] transition-colors duration-300 hover:border-amber-400/40 sm:min-h-[400px] lg:min-h-[380px] ${card.spanClass}`}
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden sm:absolute sm:inset-0 sm:aspect-auto sm:h-full">
            <img
              src={card.image}
              alt={card.alt}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] ${card.imgPosClass}`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#090B10] to-transparent sm:hidden"
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none hidden bg-gradient-to-t from-[#090B10] via-[#090B10]/70 via-35% to-transparent sm:absolute sm:inset-0 sm:block"
          />

          <div className="relative z-10 min-w-0 space-y-1.5 px-5 pt-2 pb-5 sm:p-6">
            <span className="block font-mono text-[11px] font-semibold tracking-wider text-amber-400 uppercase">
              {card.eyebrow}
            </span>
            <h3 className="font-display text-lg font-bold tracking-tight text-[#ECF0F8] sm:text-xl">
              {card.title}
            </h3>
            <p className="text-sm leading-relaxed text-[#9BA4B8]">{card.copy}</p>
          </div>
        </article>
      ))}
    </div>
  );
};
