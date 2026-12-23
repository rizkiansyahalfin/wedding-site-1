import React from "react";
import Image from "next/image";
import { weddingConfig, type CreatorBrandingConfig } from "@/config/wedding";
import { buildCreatorWhatsAppUrl } from "@/lib/message-template";
import {
  FloralCorner,
  FloralCrestMonogram,
} from "@/components/ornaments/FloralOrnaments";
import { BokehParticles } from "@/components/ornaments/WaveDivider";

function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.49 0 .14 5.35.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.9 11.9 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.18-1.24-6.17-3.47-8.42ZM12.06 21.8h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.73.98 1-3.64-.24-.37a9.88 9.88 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.88-9.9 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
    </svg>
  );
}

export function ClosingFooterSection({
  creator,
}: {
  creator: CreatorBrandingConfig;
}) {
  const hasWhatsapp = Boolean(creator.whatsappNumber);
  const hasCreatorBlock = Boolean(creator.name || hasWhatsapp);
  const creatorWaUrl = hasWhatsapp
    ? buildCreatorWhatsAppUrl(creator.whatsappNumber, creator.whatsappMessage)
    : null;

  return (
    <footer className="relative w-full overflow-hidden bg-[#4A2330] px-5 pb-28 pt-20 text-center text-white md:pb-28 md:pt-24">
      <Image
        src={weddingConfig.backgrounds.closing}
        alt=""
        fill
        sizes="100vw"
        quality={75}
        aria-hidden="true"
        className="pointer-events-none object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#4A2330]/40 via-[#4A2330]/60 to-[#3D1B27]/92"
      />

      <BokehParticles />
      <FloralCorner position="bottom-left" tone="light" className="opacity-25" />
      <FloralCorner position="bottom-right" tone="light" className="opacity-25" />

      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
        <FloralCrestMonogram
          brideInitial={weddingConfig.bride.initial}
          groomInitial={weddingConfig.groom.initial}
          size="sm"
        />

        <p className="mt-7 max-w-lg text-sm leading-relaxed text-white/90 sm:text-base">
          {weddingConfig.closing.message}
        </p>

        <p className="mt-5 font-serif text-xl font-medium italic text-white sm:text-2xl">
          {weddingConfig.closing.salam}
        </p>

        <p className="mt-5 font-serif text-sm font-semibold italic text-white/85 sm:text-base">
          {weddingConfig.closing.regards}
        </p>

        <h2 className="mt-2 font-script text-5xl font-bold text-[#F5D68E] sm:text-6xl">
          {weddingConfig.headlineNames}
        </h2>

        <p className="mt-8 text-xs tracking-wide text-white/75">
          {weddingConfig.event.dateLabel} &bull; {weddingConfig.event.venueName}
        </p>

        {hasCreatorBlock ? (
          <div className="mt-7 flex flex-col items-center border-t border-[#E6BE70]/30 pt-6">
            <p className="text-xs tracking-wide text-white/85">
              Made with{" "}
              <span className="text-[#F5D68E]" aria-hidden="true">
                &hearts;
              </span>
              <span className="sr-only">love</span> by
            </p>

            {creator.name ? (
              creatorWaUrl ? (
                <a
                  href={creatorWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 font-serif text-lg font-semibold tracking-wider text-[#F5D68E] transition hover:text-white"
                >
                  {creator.name}
                </a>
              ) : (
                <p className="mt-1.5 font-serif text-lg font-semibold tracking-wider text-[#F5D68E]">
                  {creator.name}
                </p>
              )
            ) : null}

            {creator.tagline ? (
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.2em] text-white/70">
                {creator.tagline}
              </p>
            ) : null}

            {creatorWaUrl ? (
              <a
                href={creatorWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Hubungi ${creator.name || "pembuat undangan"} melalui WhatsApp`}
                className="mt-3.5 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#4A2330] shadow-md transition hover:scale-[1.03] hover:bg-[#F5D68E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6BE70]"
              >
                <WhatsAppIcon className="h-4 w-4 text-emerald-700" />
                <span>Pesan Undangan via WhatsApp</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </footer>
  );
}
