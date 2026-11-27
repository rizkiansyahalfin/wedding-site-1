"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function calculateTimeLeft(targetIso: string): TimeLeft {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0 || Number.isNaN(diff)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isPast: false };
}

function padTwo(val: number): string {
  return String(val).padStart(2, "0");
}

export function CountdownTimer({ targetIso }: { targetIso: string }) {
  const mounted = useIsClient();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isPast: false,
  });

  useEffect(() => {
    const syncTimer = window.setTimeout(() => {
      setTimeLeft(calculateTimeLeft(targetIso));
    }, 0);
    const interval = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetIso));
    }, 1000);

    return () => {
      window.clearTimeout(syncTimer);
      window.clearInterval(interval);
    };
  }, [targetIso]);

  const items = [
    { label: "Hari", value: mounted ? padTwo(timeLeft.days) : "00" },
    { label: "Jam", value: mounted ? padTwo(timeLeft.hours) : "00" },
    { label: "Menit", value: mounted ? padTwo(timeLeft.minutes) : "00" },
    { label: "Detik", value: mounted ? padTwo(timeLeft.seconds) : "00" },
  ];

  return (
    <div className="mt-6 w-full max-w-md">
      <div
        className="grid grid-cols-4 gap-2 sm:gap-4"
        role="timer"
        aria-label="Hitung mundur hari pernikahan"
      >
        {items.map((item) => (
          <div
            key={item.label}
            className="flex flex-col items-center rounded-2xl border border-white/20 bg-[#3D1B27]/45 px-2 py-3 backdrop-blur-xs"
          >
            <span className="font-sans text-3xl font-light italic tabular-nums leading-none text-white sm:text-5xl">
              {item.value}
            </span>
            <span className="mt-1.5 font-serif text-xs italic tracking-wide text-[#F5D68E] sm:text-sm">
              {item.label}
            </span>
          </div>
        ))}
      </div>
      {mounted && timeLeft.isPast ? (
        <p className="mt-2.5 text-xs font-medium tracking-wider text-[#F5D68E]">
          Alhamdulillah, Hari Bahagia Telah Tiba
        </p>
      ) : null}
    </div>
  );
}
