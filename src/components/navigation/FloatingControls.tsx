"use client";

import React from "react";
import { ArrowUp, ChevronsDown, Pause, Volume2, VolumeX } from "lucide-react";
import { weddingConfig } from "@/config/wedding";

export function FloatingControls({
  isOpened,
  isPlaying,
  hasAudio,
  isAutoScrolling,
  onToggleAudio,
  onToggleAutoScroll,
  onScrollTop,
}: {
  isOpened: boolean;
  isPlaying: boolean;
  hasAudio: boolean;
  isAutoScrolling: boolean;
  onToggleAudio: () => void;
  onToggleAutoScroll: () => void;
  onScrollTop: () => void;
}) {
  if (!isOpened) return null;

  return (
    <div
      data-floating-control="true"
      className="fixed bottom-20 right-3 z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-5"
    >
      {hasAudio ? (
        <button
          type="button"
          onClick={onToggleAudio}
          aria-pressed={isPlaying}
          aria-label={
            isPlaying
              ? `Matikan audio ${weddingConfig.audio.label}`
              : `Nyalakan audio ${weddingConfig.audio.label}`
          }
          title={
            isPlaying
              ? `Audio: ON (${weddingConfig.audio.label})`
              : `Audio: OFF (${weddingConfig.audio.label})`
          }
          className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border shadow-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6BE70] ${
            isPlaying
              ? "border-[#E6BE70] bg-[#9E5368] text-white hover:bg-[#834154]"
              : "border-[#E6BE70]/60 bg-[#4A2330]/90 text-white/90 hover:bg-[#9E5368]"
          }`}
        >
          {isPlaying ? (
            <Volume2 className="h-4 w-4 animate-pulse" aria-hidden="true" />
          ) : (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="sr-only">
            {isPlaying ? "Audio ON" : "Audio OFF"}
          </span>
        </button>
      ) : null}

      <button
        type="button"
        onClick={onToggleAutoScroll}
        aria-pressed={isAutoScrolling}
        aria-label={
          isAutoScrolling
            ? "Hentikan gulir otomatis pelan"
            : "Gulir ke bawah pelan otomatis"
        }
        title={
          isAutoScrolling
            ? "Auto-Scroll: ON (Klik untuk berhenti)"
            : "Auto-Scroll Pelan: OFF"
        }
        className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border shadow-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6BE70] ${
          isAutoScrolling
            ? "border-[#E6BE70] bg-[#9E5368] text-white hover:bg-[#834154]"
            : "border-[#E6BE70]/60 bg-[#4A2330]/85 text-white backdrop-blur-xs hover:bg-[#9E5368]"
        }`}
      >
        {isAutoScrolling ? (
          <Pause className="h-4 w-4" aria-hidden="true" />
        ) : (
          <ChevronsDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
        )}
      </button>

      <button
        type="button"
        onClick={onScrollTop}
        aria-label="Kembali ke atas"
        title="Kembali ke atas"
        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E6BE70]/60 bg-[#4A2330]/85 text-white shadow-lg backdrop-blur-xs transition hover:bg-[#9E5368] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6BE70]"
      >
        <ArrowUp className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
