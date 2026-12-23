"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface BurstItem {
  id: number;
  kind: "petal" | "sparkle";
  dx: number;
  dy: number;
  size: number;
  rotate: number;
  delay: number;
  duration: number;
  color: string;
}

const OPENING_BURST: BurstItem[] = [
  { id: 1, kind: "petal", dx: -210, dy: -65, size: 18, rotate: -140, delay: 0.08, duration: 2.0, color: "#E8B8C4" },
  { id: 2, kind: "sparkle", dx: -165, dy: 45, size: 16, rotate: 90, delay: 0.12, duration: 1.85, color: "#F5D68E" },
  { id: 3, kind: "petal", dx: -120, dy: -115, size: 16, rotate: -85, delay: 0.05, duration: 2.1, color: "#F5E6D3" },
  { id: 4, kind: "sparkle", dx: -75, dy: 95, size: 14, rotate: 120, delay: 0.16, duration: 1.9, color: "#E6BE70" },
  { id: 5, kind: "petal", dx: -40, dy: -135, size: 19, rotate: 65, delay: 0.04, duration: 2.2, color: "#D99AAA" },
  { id: 6, kind: "sparkle", dx: 0, dy: -90, size: 18, rotate: 180, delay: 0.06, duration: 1.8, color: "#F5D68E" },
  { id: 7, kind: "petal", dx: 45, dy: -130, size: 17, rotate: -70, delay: 0.05, duration: 2.15, color: "#F5E6D3" },
  { id: 8, kind: "sparkle", dx: 85, dy: 88, size: 15, rotate: -110, delay: 0.14, duration: 1.9, color: "#E6BE70" },
  { id: 9, kind: "petal", dx: 128, dy: -108, size: 19, rotate: 130, delay: 0.07, duration: 2.1, color: "#E8B8C4" },
  { id: 10, kind: "sparkle", dx: 170, dy: 40, size: 16, rotate: -95, delay: 0.11, duration: 1.85, color: "#F5D68E" },
  { id: 11, kind: "petal", dx: 215, dy: -60, size: 17, rotate: 155, delay: 0.09, duration: 2.05, color: "#D99AAA" },
  { id: 12, kind: "sparkle", dx: -195, dy: 125, size: 13, rotate: 75, delay: 0.18, duration: 2.0, color: "#F5D68E" },
  { id: 13, kind: "sparkle", dx: 195, dy: 120, size: 13, rotate: -80, delay: 0.17, duration: 2.0, color: "#F5D68E" },
  { id: 14, kind: "petal", dx: 12, dy: 135, size: 16, rotate: 110, delay: 0.15, duration: 2.2, color: "#F2D5DC" },
];

interface PetalSpec {
  id: number;
  leftPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  swayDurationSec: number;
  opacity: number;
  color: string;
  accent: string;
  initialRotateDeg: number;
}

const PETALS: PetalSpec[] = [
  { id: 1, leftPercent: 5, sizePx: 18, durationSec: 11, delaySec: 0, swayDurationSec: 4.2, opacity: 0.65, color: "#E8B8C4", accent: "#D99AAA", initialRotateDeg: 12 },
  { id: 2, leftPercent: 12, sizePx: 14, durationSec: 13.5, delaySec: 1.4, swayDurationSec: 5.1, opacity: 0.55, color: "#F5E6D3", accent: "#E6BE70", initialRotateDeg: 45 },
  { id: 3, leftPercent: 19, sizePx: 20, durationSec: 10.5, delaySec: 0.4, swayDurationSec: 3.9, opacity: 0.62, color: "#D99AAA", accent: "#B97387", initialRotateDeg: -24 },
  { id: 4, leftPercent: 27, sizePx: 15, durationSec: 14.5, delaySec: 3.2, swayDurationSec: 4.8, opacity: 0.52, color: "#F2D5DC", accent: "#D99AAA", initialRotateDeg: 68 },
  { id: 5, leftPercent: 34, sizePx: 19, durationSec: 12, delaySec: 0.9, swayDurationSec: 4.4, opacity: 0.6, color: "#F5E6D3", accent: "#E8C9A0", initialRotateDeg: -15 },
  { id: 6, leftPercent: 42, sizePx: 14, durationSec: 15, delaySec: 5.0, swayDurationSec: 5.4, opacity: 0.48, color: "#D99AAA", accent: "#9E5368", initialRotateDeg: 30 },
  { id: 7, leftPercent: 49, sizePx: 21, durationSec: 11.5, delaySec: 0.2, swayDurationSec: 4.1, opacity: 0.64, color: "#E8B8C4", accent: "#C98598", initialRotateDeg: -40 },
  { id: 8, leftPercent: 56, sizePx: 15, durationSec: 13.8, delaySec: 2.6, swayDurationSec: 4.9, opacity: 0.54, color: "#F7EDE0", accent: "#E6BE70", initialRotateDeg: 22 },
  { id: 9, leftPercent: 63, sizePx: 18, durationSec: 12.2, delaySec: 1.1, swayDurationSec: 4.5, opacity: 0.6, color: "#D99AAA", accent: "#B97387", initialRotateDeg: -55 },
  { id: 10, leftPercent: 71, sizePx: 14, durationSec: 14.2, delaySec: 4.3, swayDurationSec: 5.2, opacity: 0.5, color: "#F2D5DC", accent: "#D99AAA", initialRotateDeg: 80 },
  { id: 11, leftPercent: 78, sizePx: 20, durationSec: 10.8, delaySec: 0.6, swayDurationSec: 3.8, opacity: 0.64, color: "#E8B8C4", accent: "#B97387", initialRotateDeg: -18 },
  { id: 12, leftPercent: 85, sizePx: 15, durationSec: 13.0, delaySec: 2.1, swayDurationSec: 4.6, opacity: 0.54, color: "#F5E6D3", accent: "#E6BE70", initialRotateDeg: 36 },
  { id: 13, leftPercent: 92, sizePx: 18, durationSec: 11.8, delaySec: 0.8, swayDurationSec: 4.3, opacity: 0.6, color: "#D99AAA", accent: "#9E5368", initialRotateDeg: -30 },
  { id: 14, leftPercent: 23, sizePx: 16, durationSec: 15.6, delaySec: 7.4, swayDurationSec: 5.5, opacity: 0.46, color: "#F5E6D3", accent: "#E6BE70", initialRotateDeg: 52 },
  { id: 15, leftPercent: 58, sizePx: 17, durationSec: 14.8, delaySec: 6.2, swayDurationSec: 5.0, opacity: 0.5, color: "#E8B8C4", accent: "#D99AAA", initialRotateDeg: -48 },
  { id: 16, leftPercent: 82, sizePx: 16, durationSec: 16.0, delaySec: 8.5, swayDurationSec: 5.6, opacity: 0.46, color: "#F2D5DC", accent: "#C98598", initialRotateDeg: 15 },
];

export function FallingPetals({ active }: { active: boolean }) {
  const [showBurst, setShowBurst] = useState(true);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      setShowBurst(false);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [active]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="falling-petals-layer pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {showBurst ? (
        <div className="pointer-events-none absolute left-1/2 top-[28%] h-0 w-0">
          {OPENING_BURST.map((item) => (
            <motion.span
              key={`burst-${item.id}`}
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.35, rotate: 0 }}
              animate={{
                opacity: [0, 0.95, 0.85, 0],
                x: item.dx,
                y: item.dy,
                scale: [0.4, 1.15, 0.95, 0.7],
                rotate: item.rotate,
              }}
              transition={{
                duration: item.duration,
                delay: item.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute -left-2 -top-2 block will-change-transform"
            >
              {item.kind === "sparkle" ? (
                <svg
                  width={item.size}
                  height={item.size}
                  viewBox="0 0 24 24"
                  fill="none"
                >
                  <path
                    d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
                    fill={item.color}
                  />
                </svg>
              ) : (
                <svg
                  width={item.size}
                  height={Math.round(item.size * 1.25)}
                  viewBox="0 0 24 30"
                  fill="none"
                >
                  <path
                    d="M12 1C6.5 5.2 2 11.4 3.2 18.4C4.2 24.4 8.2 28.4 12 29C15.8 28.4 19.8 24.4 20.8 18.4C22 11.4 17.5 5.2 12 1Z"
                    fill={item.color}
                  />
                </svg>
              )}
            </motion.span>
          ))}
        </div>
      ) : null}

      {PETALS.map((petal) => (
        <span
          key={petal.id}
          className="animate-petal-fall absolute -top-8 will-change-transform"
          style={{
            left: `${petal.leftPercent}%`,
            animationDuration: `${petal.durationSec}s`,
            animationDelay: `${petal.delaySec}s`,
            opacity: petal.opacity,
          }}
        >
          <span
            className="animate-petal-sway block will-change-transform"
            style={{
              animationDuration: `${petal.swayDurationSec}s`,
            }}
          >
            <svg
              width={petal.sizePx}
              height={Math.round(petal.sizePx * 1.25)}
              viewBox="0 0 24 30"
              fill="none"
              style={{ transform: `rotate(${petal.initialRotateDeg}deg)` }}
            >
              <path
                d="M12 1C6.5 5.2 2 11.4 3.2 18.4C4.2 24.4 8.2 28.4 12 29C15.8 28.4 19.8 24.4 20.8 18.4C22 11.4 17.5 5.2 12 1Z"
                fill={petal.color}
              />
              <path
                d="M12 3.5C10.2 8.8 10.4 17.8 12 27.2C14.8 23.2 17.4 18.6 17.2 13.2C17 8.4 14.8 5.4 12 3.5Z"
                fill={petal.accent}
                fillOpacity="0.35"
              />
            </svg>
          </span>
        </span>
      ))}
    </div>
  );
}
