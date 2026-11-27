import React from "react";

type CornerPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

const CORNER_TRANSFORMS: Record<CornerPosition, string> = {
  "top-left": "top-0 left-0",
  "top-right": "top-0 right-0 -scale-x-100",
  "bottom-left": "bottom-0 left-0 -scale-y-100",
  "bottom-right": "bottom-0 right-0 -scale-x-100 -scale-y-100",
};

export function FloralCorner({
  position,
  tone = "rose",
  className = "",
}: {
  position: CornerPosition;
  tone?: "rose" | "light" | "gold";
  className?: string;
}) {
  const petalMain =
    tone === "light" ? "#FFFFFF" : tone === "gold" ? "#E6BE70" : "#D99AAA";
  const petalDeep =
    tone === "light" ? "#F6E9ED" : tone === "gold" ? "#B88E3F" : "#9E5368";
  const leafFill =
    tone === "light" ? "#F6E9ED" : tone === "gold" ? "#D6B77C" : "#8DA290";
  const stemStroke =
    tone === "light" ? "#FFFFFF" : tone === "gold" ? "#E6BE70" : "#B88E3F";

  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute h-28 w-28 sm:h-36 sm:w-36 md:h-44 md:w-44 select-none ${CORNER_TRANSFORMS[position]} ${className}`}
    >
      {/* Ranting lengkung & garis emas */}
      <path
        d="M8 148 C18 96, 44 48, 148 12"
        stroke={stemStroke}
        strokeWidth="1.4"
        strokeOpacity="0.65"
      />
      <path
        d="M14 112 C42 74, 72 44, 118 24"
        stroke={stemStroke}
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      {/* Daun eucalyptus */}
      <ellipse
        cx="38"
        cy="98"
        rx="14"
        ry="6.5"
        transform="rotate(-38 38 98)"
        fill={leafFill}
        fillOpacity="0.7"
      />
      <ellipse
        cx="68"
        cy="66"
        rx="15"
        ry="6.5"
        transform="rotate(-24 68 66)"
        fill={leafFill}
        fillOpacity="0.65"
      />
      <ellipse
        cx="102"
        cy="34"
        rx="13"
        ry="5.5"
        transform="rotate(-14 102 34)"
        fill={leafFill}
        fillOpacity="0.6"
      />
      <ellipse
        cx="20"
        cy="68"
        rx="12"
        ry="5"
        transform="rotate(-70 20 68)"
        fill={leafFill}
        fillOpacity="0.55"
      />
      {/* Mawar utama */}
      <g transform="translate(38, 38)">
        <circle cx="0" cy="0" r="22" fill={petalMain} fillOpacity="0.72" />
        <ellipse
          cx="-8"
          cy="-6"
          rx="12"
          ry="9"
          transform="rotate(-25 -8 -6)"
          fill={petalMain}
        />
        <ellipse
          cx="9"
          cy="-4"
          rx="11"
          ry="8.5"
          transform="rotate(28 9 -4)"
          fill={petalMain}
        />
        <ellipse cx="0" cy="8" rx="12" ry="9" fill={petalMain} />
        <circle cx="0" cy="0" r="9.5" fill={petalDeep} fillOpacity="0.88" />
        <path
          d="M-4 -1 C-2 -5, 4 -5, 5 0 C5 4, -2 6, -5 2"
          stroke="#FAF7F5"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeOpacity="0.75"
        />
      </g>
      {/* Kuncup bunga kedua */}
      <g transform="translate(78, 20) scale(0.65)">
        <circle cx="0" cy="0" r="16" fill={petalMain} fillOpacity="0.78" />
        <circle cx="0" cy="0" r="7.5" fill={petalDeep} fillOpacity="0.85" />
      </g>
      {/* Kuncup bunga ketiga */}
      <g transform="translate(20, 78) scale(0.6)">
        <circle cx="0" cy="0" r="15" fill={petalMain} fillOpacity="0.75" />
        <circle cx="0" cy="0" r="7" fill={petalDeep} fillOpacity="0.85" />
      </g>
      {/* Aksen putik emas */}
      <circle cx="122" cy="18" r="2.6" fill={stemStroke} fillOpacity="0.85" />
      <circle cx="132" cy="24" r="1.8" fill={stemStroke} fillOpacity="0.7" />
      <circle cx="18" cy="120" r="2.4" fill={stemStroke} fillOpacity="0.8" />
    </svg>
  );
}

export function FloralDivider({
  tone = "rose",
  className = "",
}: {
  tone?: "rose" | "gold" | "light";
  className?: string;
}) {
  const lineClass =
    tone === "light"
      ? "from-transparent via-white/70 to-transparent"
      : tone === "gold"
        ? "from-transparent via-[#E6BE70]/80 to-transparent"
        : "from-transparent via-[#9E5368]/60 to-transparent";

  const blossomMain =
    tone === "light" ? "#FFFFFF" : tone === "gold" ? "#E6BE70" : "#9E5368";
  const blossomSoft =
    tone === "light" ? "#F6E9ED" : tone === "gold" ? "#F5D68E" : "#D99AAA";
  const leafColor =
    tone === "light" ? "#FFFFFF" : tone === "gold" ? "#E6BE70" : "#8DA290";

  return (
    <div
      className={`mx-auto flex w-full max-w-xs items-center justify-center gap-3 ${className}`}
      aria-hidden="true"
    >
      <span className={`h-px flex-1 bg-gradient-to-r ${lineClass}`} />
      <svg viewBox="0 0 84 28" className="h-6 w-20 shrink-0" fill="none">
        <ellipse
          cx="24"
          cy="14"
          rx="10"
          ry="4"
          transform="rotate(-14 24 14)"
          fill={leafColor}
          fillOpacity="0.72"
        />
        <ellipse
          cx="60"
          cy="14"
          rx="10"
          ry="4"
          transform="rotate(14 60 14)"
          fill={leafColor}
          fillOpacity="0.72"
        />
        <circle cx="34" cy="14" r="5" fill={blossomSoft} />
        <circle cx="50" cy="14" r="5" fill={blossomSoft} />
        <circle cx="42" cy="14" r="8" fill={blossomMain} />
        <circle cx="42" cy="14" r="3" fill="#E6BE70" />
      </svg>
      <span className={`h-px flex-1 bg-gradient-to-r ${lineClass}`} />
    </div>
  );
}

export function FloralCrestMonogram({
  brideInitial,
  groomInitial,
  size = "md",
}: {
  brideInitial: string;
  groomInitial: string;
  size?: "sm" | "md";
}) {
  const dims =
    size === "sm"
      ? "h-24 w-24 text-2xl"
      : "h-28 w-28 sm:h-32 sm:w-32 text-3xl sm:text-4xl";

  return (
    <div
      className={`relative mx-auto flex items-center justify-center rounded-full border border-[#E6BE70]/60 bg-[#4A2330]/45 shadow-[0_8px_32px_rgba(0,0,0,0.28)] backdrop-blur-xs ${dims}`}
    >
      <div className="pointer-events-none absolute inset-1.5 rounded-full border border-[#F5D68E]/35" />
      <svg
        viewBox="0 0 120 120"
        className="pointer-events-none absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)]"
        fill="none"
        aria-hidden="true"
      >
        <g transform="translate(60, 12)">
          <ellipse cx="-14" cy="2" rx="8" ry="3.5" transform="rotate(-18 -14 2)" fill="#8DA290" fillOpacity="0.85" />
          <ellipse cx="14" cy="2" rx="8" ry="3.5" transform="rotate(18 14 2)" fill="#8DA290" fillOpacity="0.85" />
          <circle cx="-7" cy="2" r="4.5" fill="#D99AAA" />
          <circle cx="7" cy="2" r="4.5" fill="#D99AAA" />
          <circle cx="0" cy="2" r="6" fill="#E6BE70" />
        </g>
        <g transform="translate(60, 108)">
          <ellipse cx="-14" cy="-2" rx="8" ry="3.5" transform="rotate(18 -14 -2)" fill="#8DA290" fillOpacity="0.85" />
          <ellipse cx="14" cy="-2" rx="8" ry="3.5" transform="rotate(-18 14 -2)" fill="#8DA290" fillOpacity="0.85" />
          <circle cx="-7" cy="-2" r="4.5" fill="#D99AAA" />
          <circle cx="7" cy="-2" r="4.5" fill="#D99AAA" />
          <circle cx="0" cy="-2" r="6" fill="#E6BE70" />
        </g>
      </svg>
      <span className="font-serif tracking-wider text-[#F5D68E]">
        {brideInitial}
        <span className="mx-1 font-script text-[1.15em] text-white/90">&amp;</span>
        {groomInitial}
      </span>
    </div>
  );
}

export function FloralInitialMedallion({
  initial,
  name,
  photoUrl,
  showPhoto,
}: {
  initial: string;
  name: string;
  photoUrl: string | null;
  showPhoto: boolean;
}) {
  return (
    <div className="relative mx-auto flex h-56 w-44 items-center justify-center sm:h-64 sm:w-48">
      {/* Lingkaran tepi bunga luar */}
      <div className="absolute inset-0 rounded-[999px] border-2 border-[#D99AAA]/80 bg-gradient-to-b from-[#FAF7F5] via-[#F6E9ED] to-[#EBD2DA] shadow-[0_12px_30px_rgba(158,83,104,0.14)]" />
      <div className="absolute inset-2 rounded-[999px] border border-[#E6BE70]/70" />

      {showPhoto && photoUrl ? (
        <div className="relative z-10 h-[calc(100%-1.25rem)] w-[calc(100%-1.25rem)] overflow-hidden rounded-[999px]">
          <img
            src={photoUrl}
            alt={name}
            className="h-full w-full object-cover object-top"
          />
        </div>
      ) : (
        <div className="relative z-10 flex flex-col items-center justify-center px-4 text-center">
          <span className="font-serif text-6xl font-semibold text-[#9E5368] sm:text-7xl">
            {initial}
          </span>
          <span className="mt-2 h-px w-10 bg-[#E6BE70]" />
        </div>
      )}

      {/* Aksen bunga bawah bingkai oval */}
      <svg
        viewBox="0 0 120 44"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-3 z-20 h-10 w-28"
      >
        <ellipse cx="32" cy="22" rx="16" ry="6" transform="rotate(-14 32 22)" fill="#8DA290" fillOpacity="0.88" />
        <ellipse cx="88" cy="22" rx="16" ry="6" transform="rotate(14 88 22)" fill="#8DA290" fillOpacity="0.88" />
        <circle cx="46" cy="22" r="8" fill="#D99AAA" />
        <circle cx="74" cy="22" r="8" fill="#D99AAA" />
        <circle cx="60" cy="20" r="11" fill="#9E5368" />
        <circle cx="60" cy="20" r="4.5" fill="#E6BE70" />
      </svg>
    </div>
  );
}

export function WeddingRingEmblem({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`mx-auto h-14 w-14 text-white ${className}`}
    >
      <path
        d="M32 10.5C30.4 8.2 26.8 8.2 25.4 10.7C24 13.1 26.3 16.4 32 20.5C37.7 16.4 40 13.1 38.6 10.7C37.2 8.2 33.6 8.2 32 10.5Z"
        stroke="#E6BE70"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="37" r="13.5" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="24" cy="37" r="10.2" stroke="currentColor" strokeWidth="1" strokeOpacity="0.55" />
      <circle cx="40" cy="37" r="13.5" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="40" cy="37" r="10.2" stroke="currentColor" strokeWidth="1" strokeOpacity="0.55" />
    </svg>
  );
}
