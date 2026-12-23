"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { CalendarDays, Clock, MapPin, Navigation } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import {
  FloralDivider,
  WeddingRingEmblem,
} from "@/components/ornaments/FloralOrnaments";

export function EventScheduleSection({
  isOpened = true,
}: {
  isOpened?: boolean;
}) {
  const { event } = weddingConfig;

  return (
    <section
      id="acara"
      className="relative w-full overflow-hidden bg-[#241319] px-4 py-16 text-center text-white sm:px-6 md:py-24"
    >
      <Image
        src={weddingConfig.backgrounds.event}
        alt=""
        fill
        sizes="100vw"
        quality={75}
        aria-hidden="true"
        className="pointer-events-none object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#1B0E13]/55"
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 mx-auto max-w-3xl rounded-3xl border border-[#E6BE70]/35 bg-[#1A0E12]/78 px-5 py-10 shadow-[0_24px_60px_rgba(0,0,0,0.45)] backdrop-blur-md sm:px-10 sm:py-12"
      >
        <h2 className="font-script text-5xl font-bold text-[#F5D68E] sm:text-6xl">
          {event.sectionTitle}
        </h2>
        <div className="mx-auto my-3 h-7 w-px bg-[#E6BE70]/60" aria-hidden="true" />

        <div className="mt-4 flex flex-col items-center">
          <WeddingRingEmblem />

          <h3 className="mt-4 font-serif text-2xl font-bold tracking-wide text-white sm:text-3xl">
            {event.title}
          </h3>

          <div className="mt-4 space-y-1.5 text-sm text-white/95 sm:text-base">
            <p className="inline-flex items-center justify-center gap-2 font-medium">
              <CalendarDays
                className="h-4 w-4 text-[#E6BE70]"
                aria-hidden="true"
              />
              <span>{event.dateLabel}</span>
            </p>
            <br />
            <p className="inline-flex items-center justify-center gap-2 text-white/90">
              <Clock className="h-4 w-4 text-[#E6BE70]" aria-hidden="true" />
              <span>{event.timeLabel}</span>
            </p>
          </div>

          <FloralDivider tone="gold" className="my-7 opacity-80" />

          <div className="flex flex-col items-center">
            <span className="inline-flex items-center gap-1.5 font-serif text-xl font-bold text-[#F5D68E] sm:text-2xl">
              <MapPin className="h-5 w-5" aria-hidden="true" />
              <span>Lokasi Acara</span>
            </span>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/90 sm:text-base">
              {event.venueAddress}
            </p>
          </div>

          {/* Embedded Google Maps Saung Yo Kasawah — baru dimuat setelah undangan dibuka agar initial load ringan */}
          <div className="mt-6 w-full overflow-hidden rounded-2xl border border-white/15 bg-[#2A171E] shadow-inner">
            {isOpened ? (
              <iframe
                src={event.mapsEmbedUrl}
                title={`Peta Lokasi ${event.venueName}`}
                className="aspect-[16/10] w-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <div className="aspect-[16/10] w-full bg-[#2A171E]" />
            )}
          </div>

          <a
            href={event.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#E6BE70]/65 bg-[#9E5368] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#834154] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6BE70]"
          >
            <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Buka di Google Maps</span>
          </a>
        </div>
      </motion.div>
    </section>
  );
}
