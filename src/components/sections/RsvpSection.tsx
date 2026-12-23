"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import type { RsvpSummary } from "@/lib/db";
import { RsvpModal } from "@/components/sections/RsvpModal";

export function RsvpSection({
  initialSummary,
  defaultGuestName,
  guestSlug,
}: {
  initialSummary: RsvpSummary;
  defaultGuestName?: string;
  guestSlug?: string | null;
}) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [summary, setSummary] = useState<RsvpSummary>(initialSummary);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/rsvp", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: RsvpSummary | null) => {
        if (!cancelled && data) {
          setSummary(data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      aria-label="Konfirmasi Kehadiran RSVP"
      className="relative w-full overflow-hidden bg-[#FAF7F5] px-5 pb-16 pt-4 text-center md:pb-24"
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

      <div className="relative z-10 mx-auto max-w-3xl rounded-2xl bg-[#9E5368] px-6 py-8 text-white shadow-[0_16px_40px_rgba(158,83,104,0.22)] sm:px-10 sm:py-10">
        <p className="mx-auto max-w-xl text-sm italic leading-relaxed text-white/95 sm:text-base">
          Mari bantu kami mempersiapkan acara menjadi lebih baik dengan mengisi
          formulir RSVP di bawah ini
        </p>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#834154] shadow-sm transition-all hover:bg-[#F6E9ED] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:text-base"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Konfirmasi Kehadiran</span>
        </button>

        {summary.attendingResponses > 0 ? (
          <p className="mt-4 text-xs text-white/85">
            {summary.totalAttendingGuests} tamu telah mengonfirmasi kehadiran
          </p>
        ) : null}
      </div>

      <RsvpModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultGuestName={defaultGuestName}
        guestSlug={guestSlug}
        onSuccess={setSummary}
      />
    </section>
  );
}
