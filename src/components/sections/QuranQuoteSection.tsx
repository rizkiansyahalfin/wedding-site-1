"use client";

import React from "react";
import { motion } from "framer-motion";
import { weddingConfig } from "@/config/wedding";
import {
  FloralCorner,
  FloralDivider,
} from "@/components/ornaments/FloralOrnaments";

export function QuranQuoteSection() {
  return (
    <section
      aria-label="Kutipan Al-Qur'an Surah Ar-Rum ayat 21"
      className="relative w-full overflow-hidden bg-[#9E5368] px-5 pb-16 pt-10 text-center text-white md:pb-20 md:pt-12"
    >
      <FloralCorner
        position="bottom-left"
        tone="light"
        className="opacity-20"
      />
      <FloralCorner
        position="bottom-right"
        tone="light"
        className="opacity-20"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.65 }}
        className="relative z-10 mx-auto max-w-3xl"
      >
        <p
          dir="rtl"
          lang="ar"
          className="font-arabic text-2xl leading-[2.3] text-white sm:text-3xl sm:leading-[2.35]"
        >
          {weddingConfig.quran.arabic}
        </p>

        <FloralDivider tone="light" className="my-6 opacity-85" />

        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-white/95 sm:text-base">
          {weddingConfig.quran.translation}
        </p>

        <p className="mt-4 font-serif text-base font-semibold italic tracking-wide text-[#F5D68E]">
          {weddingConfig.quran.reference}
        </p>
      </motion.div>
    </section>
  );
}
