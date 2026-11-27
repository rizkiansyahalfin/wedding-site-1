"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, CreditCard, Gift } from "lucide-react";
import { weddingConfig, type BankAccountConfig } from "@/config/wedding";
import { FloralDivider } from "@/components/ornaments/FloralOrnaments";

function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}

function fallbackCopy(text: string): boolean {
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function BankAccountCard({ account }: { account: BankAccountConfig }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextSafely(account.accountNumber);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6 }}
      className="relative mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-[#E6BE70]/45 bg-gradient-to-br from-[#3D1B27] via-[#59293A] to-[#7D3C51] p-6 text-left text-white shadow-[0_20px_48px_rgba(74,35,48,0.28)] sm:p-7"
    >
      {/* Aksen lengkung halus di dalam kartu */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full border border-[#E6BE70]/20 bg-[#E6BE70]/5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-14 -left-10 h-36 w-36 rounded-full border border-white/10"
      />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E6BE70]/50 bg-[#E6BE70]/15 text-[#F5D68E]">
            <CreditCard className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-serif text-lg font-bold uppercase tracking-widest text-[#F5D68E]">
            {account.bankName}
          </span>
        </div>

        {/* Chip EMV dekoratif */}
        <div
          aria-hidden="true"
          className="h-7 w-10 rounded-md border border-[#E6BE70]/70 bg-gradient-to-br from-[#F5D68E]/80 to-[#B88E3F]/80 shadow-inner"
        />
      </div>

      <div className="relative z-10 mt-6">
        <p className="text-[11px] uppercase tracking-[0.2em] text-white/70">
          Nomor Rekening
        </p>
        <p className="mt-1 font-mono text-2xl font-semibold tracking-wider text-white sm:text-[26px]">
          {account.formattedNumber}
        </p>
      </div>

      <div className="relative z-10 mt-5 flex flex-col gap-4 border-t border-white/15 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-white/70">
            Atas Nama
          </p>
          <p className="mt-0.5 text-base font-semibold text-white">
            {account.accountHolder}
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#4A2330] shadow-sm transition-all hover:bg-[#F6E9ED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6BE70]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Nomor Rekening Disalin</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Salin No. Rekening</span>
            </>
          )}
        </button>
      </div>

      <span className="sr-only" aria-live="polite">
        {copied ? "Nomor rekening berhasil disalin ke clipboard." : ""}
      </span>
    </motion.div>
  );
}

export function DigitalGiftSection() {
  const { digitalGift } = weddingConfig;

  return (
    <section
      id="amplop"
      className="relative w-full overflow-hidden bg-[#FAF7F5] px-5 py-16 text-center text-[#3E3539] md:py-24"
    >
      <img
        src={weddingConfig.backgrounds.marble}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85"
      />

      <div className="relative z-10 mx-auto max-w-3xl">
        <span className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F6E9ED] text-[#9E5368]">
          <Gift className="h-5 w-5" aria-hidden="true" />
        </span>

        <h2 className="font-script text-5xl font-bold text-[#9E5368] sm:text-6xl">
          {digitalGift.title}
        </h2>
        <FloralDivider tone="rose" className="mt-3" />

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#66595F] sm:text-base">
          {digitalGift.subtitle}
        </p>

        <div className="mt-8 space-y-5">
          {digitalGift.accounts.map((account) => (
            <BankAccountCard key={account.id} account={account} />
          ))}
        </div>
      </div>
    </section>
  );
}
