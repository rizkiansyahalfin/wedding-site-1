"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { weddingConfig } from "@/config/wedding";
import {
  FloralCorner,
  FloralDivider,
  FloralInitialMedallion,
} from "@/components/ornaments/FloralOrnaments";

export function CoupleProfileSection() {
  const { bride, groom, displayOptions } = weddingConfig;

  return (
    <section
      id="mempelai"
      className="relative w-full overflow-hidden bg-[#FAF7F5] px-5 py-16 text-center text-[#3E3539] md:py-24"
    >
      <Image
        src={weddingConfig.backgrounds.marble}
        alt=""
        fill
        sizes="100vw"
        quality={75}
        aria-hidden="true"
        className="pointer-events-none object-cover opacity-85"
      />

      <FloralCorner position="top-left" tone="rose" className="opacity-45" />
      <FloralCorner position="top-right" tone="rose" className="opacity-45" />

      <div className="relative z-10 mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65 }}
        >
          <p className="font-serif text-xl font-semibold italic text-[#834154] sm:text-2xl">
            {weddingConfig.greetingArabicTitle}
          </p>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#66595F] sm:text-base">
            {weddingConfig.greetingIntro}
          </p>
          <FloralDivider tone="rose" className="mt-6" />
        </motion.div>

        <div className="mt-12 grid grid-cols-1 items-center gap-10 md:grid-cols-[1fr_auto_1fr] md:gap-6">
          {/* Mempelai Wanita (Nanda) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65 }}
            className="flex flex-col items-center px-2"
          >
            <FloralInitialMedallion
              initial={bride.initial}
              name={bride.fullName}
              photoUrl={bride.photoUrl}
              showPhoto={displayOptions.showCouplePhotos}
            />
            <h3 className="mt-7 font-serif text-3xl font-semibold text-[#834154] sm:text-4xl">
              {bride.fullName}
            </h3>
            {bride.parentText ? (
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#52464B] sm:text-base">
                {bride.parentText}
              </p>
            ) : null}
            {bride.city ? (
              <p className="mt-1 text-xs font-medium tracking-wide text-[#66595F]">
                ({bride.city})
              </p>
            ) : null}
          </motion.div>

          {/* Monogram Tengah */}
          <div
            aria-hidden="true"
            className="flex items-center justify-center py-1"
          >
            <span className="font-script text-7xl text-[#9E5368]/65 select-none md:text-8xl">
              &amp;
            </span>
          </div>

          {/* Mempelai Pria (Ilham) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="flex flex-col items-center px-2"
          >
            <FloralInitialMedallion
              initial={groom.initial}
              name={groom.fullName}
              photoUrl={groom.photoUrl}
              showPhoto={displayOptions.showCouplePhotos}
            />
            <h3 className="mt-7 font-serif text-3xl font-semibold text-[#834154] sm:text-4xl">
              {groom.fullName}
            </h3>
            {groom.parentText ? (
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#52464B] sm:text-base">
                {groom.parentText}
              </p>
            ) : null}
            {groom.city ? (
              <p className="mt-1 text-xs font-medium tracking-wide text-[#66595F]">
                ({groom.city})
              </p>
            ) : null}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
