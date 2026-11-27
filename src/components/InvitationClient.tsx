"use client";

import React, { useEffect, useRef, useState } from "react";
import { weddingConfig, type CreatorBrandingConfig } from "@/config/wedding";
import type { RsvpSummary, WishesPageResult } from "@/lib/db";
import type { ResolvedGuest } from "@/lib/guest";
import { CoverSection } from "@/components/sections/CoverSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { QuranQuoteSection } from "@/components/sections/QuranQuoteSection";
import { CoupleProfileSection } from "@/components/sections/CoupleProfileSection";
import { EventScheduleSection } from "@/components/sections/EventScheduleSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { DigitalGiftSection } from "@/components/sections/DigitalGiftSection";
import { WishesSection } from "@/components/sections/WishesSection";
import { RsvpSection } from "@/components/sections/RsvpSection";
import { ClosingFooterSection } from "@/components/sections/ClosingFooterSection";
import { FloatingControls } from "@/components/navigation/FloatingControls";
import { FloatingBottomNav } from "@/components/navigation/FloatingBottomNav";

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
  const audioRef = useRef<HTMLAudioElement | null>(null);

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
          preload="metadata"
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

      <main className="min-h-screen w-full overflow-x-clip">
        <HeroSection siteOrigin={siteOrigin} />
        <QuranQuoteSection />
        <CoupleProfileSection />
        <EventScheduleSection />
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
