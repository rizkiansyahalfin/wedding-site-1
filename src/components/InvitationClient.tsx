"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Sparkles } from "lucide-react";
import { weddingConfig, type CreatorBrandingConfig } from "@/config/wedding";
import type { RsvpSummary, WishesPageResult } from "@/lib/db";
import type { ResolvedGuest } from "@/lib/guest";
import { CoverSection } from "@/components/sections/CoverSection";
import { HeroSection } from "@/components/sections/HeroSection";

const QuranQuoteSection = dynamic(() =>
  import("@/components/sections/QuranQuoteSection").then(
    (mod) => mod.QuranQuoteSection
  )
);
const CoupleProfileSection = dynamic(() =>
  import("@/components/sections/CoupleProfileSection").then(
    (mod) => mod.CoupleProfileSection
  )
);
const EventScheduleSection = dynamic(() =>
  import("@/components/sections/EventScheduleSection").then(
    (mod) => mod.EventScheduleSection
  )
);
const GallerySection = dynamic(() =>
  import("@/components/sections/GallerySection").then(
    (mod) => mod.GallerySection
  )
);
const DigitalGiftSection = dynamic(() =>
  import("@/components/sections/DigitalGiftSection").then(
    (mod) => mod.DigitalGiftSection
  )
);
const WishesSection = dynamic(() =>
  import("@/components/sections/WishesSection").then(
    (mod) => mod.WishesSection
  )
);
const RsvpSection = dynamic(() =>
  import("@/components/sections/RsvpSection").then((mod) => mod.RsvpSection)
);
const ClosingFooterSection = dynamic(() =>
  import("@/components/sections/ClosingFooterSection").then(
    (mod) => mod.ClosingFooterSection
  )
);
const FloatingControls = dynamic(() =>
  import("@/components/navigation/FloatingControls").then(
    (mod) => mod.FloatingControls
  )
);
const FloatingBottomNav = dynamic(() =>
  import("@/components/navigation/FloatingBottomNav").then(
    (mod) => mod.FloatingBottomNav
  )
);
const FallingPetals = dynamic(() =>
  import("@/components/ornaments/FallingPetals").then(
    (mod) => mod.FallingPetals
  )
);

const AUTO_SCROLL_PX_PER_SECOND = 46;

export function InvitationClient({
  guest,
  initialWishes,
  initialRsvpSummary,
  siteOrigin,
  creator,
}: {
  guest: ResolvedGuest;
  initialWishes: WishesPageResult;
  initialRsvpSummary: RsvpSummary;
  siteOrigin?: string;
  creator: CreatorBrandingConfig;
}) {
  const [isOpened, setIsOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [showWelcomeToast, setShowWelcomeToast] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const openTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      openTimersRef.current.forEach((id) => window.clearTimeout(id));
      openTimersRef.current = [];
    };
  }, []);

  const hasAudio = weddingConfig.audio.hasAudioFile;

  // Kunci scroll halaman selama sampul undangan masih tertutup
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    if (!isOpened) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpened]);

  // Auto-scroll pelan manual; berhenti otomatis bila pengguna menggulir atau mencapai bawah halaman
  useEffect(() => {
    if (!isOpened || !isAutoScrolling) return;

    let rafId = 0;
    let lastTime = performance.now();
    let virtualY = window.scrollY;

    const stopAutoScroll = () => {
      setIsAutoScrolling(false);
    };

    const handlePointerOrTouch = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-floating-control="true"]')) return;
      stopAutoScroll();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
          " ",
        ].includes(event.key)
      ) {
        stopAutoScroll();
      }
    };

    window.addEventListener("wheel", stopAutoScroll, { passive: true });
    window.addEventListener("touchstart", handlePointerOrTouch, {
      passive: true,
    });
    window.addEventListener("pointerdown", handlePointerOrTouch, {
      passive: true,
    });
    window.addEventListener("keydown", handleKeyDown);

    const step = (now: number) => {
      const deltaSeconds = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const maxScrollY =
        document.documentElement.scrollHeight - window.innerHeight;
      if (virtualY >= maxScrollY - 1) {
        setIsAutoScrolling(false);
        return;
      }

      virtualY = Math.min(
        maxScrollY,
        virtualY + AUTO_SCROLL_PX_PER_SECOND * deltaSeconds
      );
      window.scrollTo({ top: Math.round(virtualY), behavior: "instant" });
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", stopAutoScroll);
      window.removeEventListener("touchstart", handlePointerOrTouch);
      window.removeEventListener("pointerdown", handlePointerOrTouch);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpened, isAutoScrolling]);

  const handleOpenInvitation = () => {
    setIsOpened(true);

    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];

    const showToastTimer = window.setTimeout(() => {
      setShowWelcomeToast(true);
    }, 350);

    const hideToastTimer = window.setTimeout(() => {
      setShowWelcomeToast(false);
    }, 3650);

    openTimersRef.current.push(showToastTimer, hideToastTimer);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!prefersReducedMotion) {
      const autoScrollTimer = window.setTimeout(() => {
        setIsAutoScrolling(true);
      }, 1200);
      openTimersRef.current.push(autoScrollTimer);
    }

    // Putar nasyid hanya setelah user gesture klik Buka Undangan (bebas NotAllowedError)
    if (hasAudio && audioRef.current) {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleToggleAudio = () => {
    if (!hasAudio || !audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleToggleAutoScroll = () => {
    setIsAutoScrolling((prev) => {
      if (!prev) {
        const atBottom =
          window.scrollY >=
          document.documentElement.scrollHeight - window.innerHeight - 2;
        if (atBottom) {
          window.scrollTo({ top: 0, behavior: "smooth" });
          return false;
        }
      }
      return !prev;
    });
  };

  const handleScrollTop = () => {
    setIsAutoScrolling(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const defaultFormName = guest.isPersonalized ? guest.displayName : "";

  return (
    <>
      {hasAudio ? (
        <audio
          ref={audioRef}
          src={weddingConfig.audio.src}
          loop
          preload="none"
          aria-label={weddingConfig.audio.label}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
        />
      ) : null}

      <CoverSection
        isOpen={isOpened}
        guestName={guest.displayName}
        guestNote={guest.note}
        onOpen={handleOpenInvitation}
      />

      <FallingPetals active={isOpened} />

      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed left-1/2 top-5 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showWelcomeToast
            ? "translate-y-0 scale-100 opacity-100"
            : "-translate-y-4 scale-95 opacity-0"
        }`}
      >
        <div className="flex items-center justify-center gap-2 rounded-full border border-[#E6BE70]/65 bg-[#3D1B27]/90 px-5 py-2.5 text-center text-xs font-medium text-white shadow-[0_10px_28px_rgba(0,0,0,0.3)] backdrop-blur-md sm:text-sm">
          <Sparkles
            className="h-4 w-4 shrink-0 text-[#F5D68E]"
            aria-hidden="true"
          />
          <span className="truncate">
            Ahlan wa Sahlan,{" "}
            <strong className="font-semibold text-[#F5D68E]">
              {guest.displayName}
            </strong>
          </span>
        </div>
      </div>

      <main className="min-h-screen w-full overflow-x-clip">
        <HeroSection siteOrigin={siteOrigin} />
        {isOpened ? (
          <>
            <QuranQuoteSection />
            <CoupleProfileSection />
            <EventScheduleSection isOpened={isOpened} />
            <GallerySection />
            <DigitalGiftSection />
            <WishesSection
              initialData={initialWishes}
              defaultGuestName={defaultFormName}
              guestSlug={guest.slug}
            />
            <RsvpSection
              initialSummary={initialRsvpSummary}
              defaultGuestName={defaultFormName}
              guestSlug={guest.slug}
            />
            <ClosingFooterSection creator={creator} />
          </>
        ) : null}
      </main>

      <FloatingControls
        isOpened={isOpened}
        isPlaying={isPlaying}
        hasAudio={hasAudio}
        isAutoScrolling={isAutoScrolling}
        onToggleAudio={handleToggleAudio}
        onToggleAutoScroll={handleToggleAutoScroll}
        onScrollTop={handleScrollTop}
      />
      <FloatingBottomNav isOpened={isOpened} />
    </>
  );
}
