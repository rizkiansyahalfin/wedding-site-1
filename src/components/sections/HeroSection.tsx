"use client";

import React from "react";
import { motion } from "framer-motion";
import { CalendarPlus, Download } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import { buildGoogleCalendarUrl, buildIcsContent } from "@/lib/calendar";
import { slugifyFilename } from "@/lib/message-template";
import { FloralCrestMonogram } from "@/components/ornaments/FloralOrnaments";
import {
  BokehParticles,
  WaveDivider,
} from "@/components/ornaments/WaveDivider";
import { CountdownTimer } from "@/components/sections/CountdownTimer";

export function HeroSection({ siteOrigin }: { siteOrigin?: string }) {
  const googleCalUrl = buildGoogleCalendarUrl();

  const handleDownloadIcs = () => {
    const content = buildIcsContent(siteOrigin);
    const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slugifyFilename(weddingConfig.event.title)}-${slugifyFilename(weddingConfig.headlineNames)}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="home"
      className="relative flex min-h-[86dvh] w-full flex-col justify-between overflow-hidden bg-[#4A2330] text-center text-white md:min-h-[90dvh]"
    >
      {/* Background floral penuh object-cover agar tidak terulang horizontal di desktop */}
      <img
        src={weddingConfig.backgrounds.hero}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#4A2330]/35 via-[#4A2330]/50 to-[#4A2330]/95"
      />

      <BokehParticles />

      <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-5 pb-12 pt-20 sm:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="flex w-full flex-col items-center"
        >
          <FloralCrestMonogram
            brideInitial={weddingConfig.bride.initial}
            groomInitial={weddingConfig.groom.initial}
            size="md"
          />

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-white/90 sm:text-sm md:tracking-[0.36em]">
            {weddingConfig.coverLabel}
          </p>

          <h2 className="mt-2 font-script text-6xl font-bold tracking-wide text-[#E6BE70] drop-shadow-[0_3px_12px_rgba(0,0,0,0.4)] sm:text-7xl md:text-8xl">
            {weddingConfig.headlineNames}
          </h2>

          <p className="mt-2 text-sm font-medium uppercase tracking-[0.18em] text-white/95 sm:text-base">
            {weddingConfig.event.heroDateLabel}
          </p>

          <CountdownTimer targetIso={weddingConfig.event.startIso} />

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href={googleCalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#9E5368] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#834154] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6BE70]"
            >
              <CalendarPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Save to Calendar</span>
            </a>

            <button
              type="button"
              onClick={handleDownloadIcs}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/35 bg-white/15 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6BE70]"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Unduh .ics</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Transisi wave 3-layer menyatu ke section Q.S. Ar-Rum : 21 */}
      <WaveDivider fillColor="#9E5368" className="relative z-10" />
    </section>
  );
}
