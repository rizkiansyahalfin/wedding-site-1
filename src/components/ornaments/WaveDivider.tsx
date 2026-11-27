import React from "react";

export function WaveDivider({
  fillColor = "#9E5368",
  className = "",
}: {
  fillColor?: string;
  className?: string;
}) {
  return (
    <div
      className={`pointer-events-none relative w-full overflow-hidden leading-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="block h-[54px] w-[calc(100%+2px)] -translate-x-px sm:h-[72px]"
      >
        <path
          d="M0,36 C240,94 480,10 720,44 C960,78 1200,18 1440,56 L1440,120 L0,120 Z"
          fill={fillColor}
          fillOpacity="0.32"
        />
        <path
          d="M0,56 C280,12 560,96 860,48 C1100,10 1280,68 1440,42 L1440,120 L0,120 Z"
          fill={fillColor}
          fillOpacity="0.58"
        />
        <path
          d="M0,68 C320,108 620,24 940,72 C1160,104 1320,52 1440,70 L1440,120 L0,120 Z"
          fill={fillColor}
        />
      </svg>
    </div>
  );
}

const BOKEH_DOTS = [
  { top: "14%", left: "12%", size: "h-4 w-4", delay: "0s" },
  { top: "24%", left: "82%", size: "h-6 w-6", delay: "1.4s" },
  { top: "42%", left: "22%", size: "h-3 w-3", delay: "2.3s" },
  { top: "58%", left: "74%", size: "h-5 w-5", delay: "0.7s" },
  { top: "74%", left: "18%", size: "h-7 w-7", delay: "3.1s" },
  { top: "80%", left: "86%", size: "h-4 w-4", delay: "1.9s" },
  { top: "32%", left: "56%", size: "h-3 w-3", delay: "2.7s" },
  { top: "68%", left: "44%", size: "h-5 w-5", delay: "0.4s" },
];

export function BokehParticles() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {BOKEH_DOTS.map((dot, idx) => (
        <span
          key={idx}
          style={{ top: dot.top, left: dot.left, animationDelay: dot.delay }}
          className={`animate-bokeh absolute rounded-full bg-white/25 blur-[1px] ${dot.size}`}
        />
      ))}
    </div>
  );
}
