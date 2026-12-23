"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { MailOpen } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import { FloralCrestMonogram } from "@/components/ornaments/FloralOrnaments";
import { BokehParticles } from "@/components/ornaments/WaveDivider";

interface CoverSectionProps {
  isOpen: boolean;
  guestName: string;
  guestNote?: string;
  onOpen: () => void;
}

export function CoverSection({
  isOpen,
  guestName,
  guestNote,
  onOpen,
}: CoverSectionProps) {
  const [isUnmounted, setIsUnmounted] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      setIsUnmounted(true);
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  if (isUnmounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex min-h-dvh flex-col items-center justify-center overflow-hidden px-5 py-8 text-center text-white ${
        isOpen ? "pointer-events-none" : ""
      }`}
      role="dialog"
      aria-modal={!isOpen}
      aria-label="Sampul Undangan Pernikahan"
    >
      {/* Panel Tirai Kiri */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r border-[#E6BE70]/65 bg-[#4A2330] shadow-[4px_0_24px_rgba(0,0,0,0.35)] transition-transform duration-[850ms] delay-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
          isOpen ? "-translate-x-full" : "translate-x-0"
        }`}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 h-full w-[200%]">
          <Image
            src={weddingConfig.backgrounds.cover}
            alt=""
            fill
            priority
            sizes="100vw"
            quality={75}
            aria-hidden="true"
            className="object-cover object-center"
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#4A2330]/45 via-[#4A2330]/55 to-[#3D1B27]/92" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-[#E6BE70]/20 to-transparent" />
      </div>

      {/* Panel Tirai Kanan */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l border-[#E6BE70]/65 bg-[#4A2330] shadow-[-4px_0_24px_rgba(0,0,0,0.35)] transition-transform duration-[850ms] delay-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
          isOpen ? "translate-x-full" : "translate-x-0"
        }`}
      >
        <div className="pointer-events-none absolute inset-y-0 right-0 h-full w-[200%]">
          <Image
            src={weddingConfig.backgrounds.cover}
            alt=""
            fill
            priority
            sizes="100vw"
            quality={75}
            aria-hidden="true"
            className="object-cover object-center"
          />
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#4A2330]/45 via-[#4A2330]/55 to-[#3D1B27]/92" />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#E6BE70]/20 to-transparent" />
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
          isOpen ? "opacity-0" : "opacity-100"
        }`}
      >
        <BokehParticles />
      </div>

      <div
        className={`relative z-10 flex w-full max-w-md flex-col items-center transition-all duration-300 delay-[140ms] ease-in ${
          isOpen ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
      >
        <div
          className={`relative flex items-center justify-center ${
            isOpen ? "cover-monogram-exiting" : ""
          }`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-full border-2 border-[#F5D68E] shadow-[0_0_24px_rgba(245,214,142,0.8)] ${
              isOpen ? "cover-halo-exiting" : "opacity-0"
            }`}
          />
          <FloralCrestMonogram
            brideInitial={weddingConfig.bride.initial}
            groomInitial={weddingConfig.groom.initial}
            size="sm"
          />
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.28em] text-white/90 sm:text-sm">
          {weddingConfig.coverLabel}
        </p>

        <h1 className="mt-2 font-script text-6xl font-bold tracking-wide text-[#F5D68E] drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)] sm:text-7xl">
          {weddingConfig.headlineNames}
        </h1>

        {weddingConfig.bride.parentText || weddingConfig.groom.parentText ? (
          <div className="mt-3 space-y-1 text-xs leading-relaxed text-white/90 sm:text-sm">
            {weddingConfig.bride.parentText ? (
              <p className="font-serif italic tracking-wide">
                {weddingConfig.bride.parentText}
              </p>
            ) : null}
            {weddingConfig.groom.parentText ? (
              <p className="font-serif italic tracking-wide">
                {weddingConfig.groom.parentText}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-6 w-full rounded-2xl border border-white/15 bg-[#3D1B27]/55 px-5 py-4 backdrop-blur-xs">
          <p className="text-sm text-white/85">
            Kepada Yth. Bapak/Ibu/Saudara/i
          </p>
          <p className="mt-1.5 font-serif text-2xl font-semibold leading-snug text-white sm:text-[26px]">
            {guestName}
          </p>
          {guestNote ? (
            <p className="mt-1 text-sm text-white/85">{guestNote}</p>
          ) : null}
          <p className="mt-2.5 text-xs italic text-white/75">
            {weddingConfig.coverDisclaimer}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpen}
          className="mt-7 inline-flex cursor-pointer items-center gap-2.5 rounded-full border-2 border-[#E6BE70]/75 bg-[#9E5368] px-7 py-3 text-sm font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.3)] transition-all duration-200 hover:scale-[1.02] hover:bg-[#834154] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6BE70] sm:text-base"
        >
          <MailOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Buka Undangan</span>
        </button>
      </div>
    </div>
  );
}
