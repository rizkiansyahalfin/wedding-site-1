"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { weddingConfig, type GalleryPhotoItem } from "@/config/wedding";
import { FloralDivider } from "@/components/ornaments/FloralOrnaments";

function GalleryLightbox({
  photos,
  activeIndex,
  onClose,
  onNavigate,
}: {
  photos: GalleryPhotoItem[];
  activeIndex: number;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}) {
  const [zoomedIndex, setZoomedIndex] = useState<number | null>(null);
  const zoomed = zoomedIndex === activeIndex;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft") {
        onNavigate((activeIndex - 1 + photos.length) % photos.length);
      } else if (event.key === "ArrowRight") {
        onNavigate((activeIndex + 1) % photos.length);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, onClose, onNavigate, photos.length]);

  const current = photos[activeIndex];
  if (!current) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau Foto Galeri"
      onClick={onClose}
    >
      <div
        className="absolute left-4 top-4 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white"
        aria-live="polite"
      >
        {activeIndex + 1} / {photos.length}
      </div>

      <div className="absolute right-4 top-4 flex items-center gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setZoomedIndex((prev) => (prev === activeIndex ? null : activeIndex));
          }}
          aria-label={zoomed ? "Perkecil foto" : "Perbesar foto"}
          className="cursor-pointer rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25"
        >
          {zoomed ? (
            <ZoomOut className="h-5 w-5" />
          ) : (
            <ZoomIn className="h-5 w-5" />
          )}
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pratinjau foto"
          className="cursor-pointer rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate((activeIndex - 1 + photos.length) % photos.length);
        }}
        aria-label="Foto sebelumnya"
        className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-white/15 p-2.5 text-white transition hover:bg-white/25"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>

      <div
        className="max-h-[84vh] max-w-4xl overflow-hidden rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={current.src}
          alt={current.alt}
          className={`max-h-[84vh] w-auto object-contain transition-transform duration-300 ${
            zoomed ? "scale-125" : "scale-100"
          }`}
        />
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onNavigate((activeIndex + 1) % photos.length);
        }}
        aria-label="Foto berikutnya"
        className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-white/15 p-2.5 text-white transition hover:bg-white/25"
      >
        <ChevronRight className="h-6 w-6" />
      </button>
    </motion.div>
  );
}

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const { displayOptions, gallery } = weddingConfig;

  if (!displayOptions.showGallery || gallery.length === 0) {
    return null;
  }

  return (
    <section
      id="galeri"
      className="relative w-full overflow-hidden bg-[#FAF7F5] px-5 py-16 text-center md:py-24"
    >
      <img
        src={weddingConfig.backgrounds.marble}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85"
      />

      <div className="relative z-10 mx-auto max-w-5xl">
        <h2 className="font-script text-5xl font-bold text-[#9E5368] sm:text-6xl">
          Our Gallery
        </h2>
        <FloralDivider tone="rose" className="mt-3" />

        {/* Grid 2 kolom di mobile, 3 kolom simetris di tablet & desktop */}
        <div className="mt-10 rounded-2xl bg-white p-3 shadow-[0_12px_36px_rgba(158,83,104,0.08)] sm:p-4">
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3.5">
            {gallery.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Lihat foto ${idx + 1}: ${photo.alt}`}
                className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl bg-[#F6E9ED] focus-visible:outline-2 focus-visible:outline-[#9E5368]"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {activeIndex !== null && (
          <GalleryLightbox
            photos={gallery}
            activeIndex={activeIndex}
            onClose={() => setActiveIndex(null)}
            onNavigate={setActiveIndex}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
