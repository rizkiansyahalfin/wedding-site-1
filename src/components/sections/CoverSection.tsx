"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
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
  return (
    <AnimatePresence>
      {!isOpen && (
        <motion.div
          key="wedding-cover"
          initial={{ opacity: 1, y: 0 }}
          exit={{
            opacity: 0,
            y: "-100%",
            transition: { duration: 0.72, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-50 flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#4A2330] px-5 py-8 text-center text-white"
          role="dialog"
          aria-modal="true"
          aria-label="Sampul Undangan Pernikahan"
        >
          {/* Background floral full-bleed tanpa tiling */}
          <img
            src={weddingConfig.backgrounds.cover}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#4A2330]/45 via-[#4A2330]/55 to-[#3D1B27]/92"
          />

          <BokehParticles />

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="relative z-10 flex w-full max-w-md flex-col items-center"
          >
            <FloralCrestMonogram
              brideInitial={weddingConfig.bride.initial}
              groomInitial={weddingConfig.groom.initial}
              size="sm"
            />

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.28em] text-white/90 sm:text-sm">
              {weddingConfig.coverLabel}
            </p>

            <h1 className="mt-2 font-script text-6xl font-bold tracking-wide text-[#F5D68E] drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)] sm:text-7xl">
              {weddingConfig.headlineNames}
            </h1>

            <div className="mt-7 w-full rounded-2xl border border-white/15 bg-[#3D1B27]/55 px-5 py-4 backdrop-blur-xs">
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
