"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarHeart,
  Gift,
  Heart,
  Home,
  Images,
  MessageSquareHeart,
} from "lucide-react";
import { weddingConfig } from "@/config/wedding";

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const BASE_NAV_ITEMS: NavItem[] = [
  { id: "home", label: "Beranda", icon: Home },
  { id: "mempelai", label: "Mempelai", icon: Heart },
  { id: "acara", label: "Acara", icon: CalendarHeart },
  ...(weddingConfig.displayOptions.showGallery &&
  weddingConfig.gallery.length > 0
    ? [{ id: "galeri", label: "Galeri", icon: Images }]
    : []),
  { id: "amplop", label: "Amplop Digital", icon: Gift },
  { id: "ucapan", label: "Ucapan & Doa", icon: MessageSquareHeart },
];

export function FloatingBottomNav({ isOpened }: { isOpened: boolean }) {
  const [activeId, setActiveId] = useState<string>("home");

  useEffect(() => {
    if (!isOpened) return;

    const sectionElements = BASE_NAV_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => el !== null);

    if (sectionElements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -45% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    sectionElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isOpened]);

  if (!isOpened) return null;

  const scrollToSection = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav
      aria-label="Navigasi cepat bagian undangan"
      className="fixed bottom-3.5 left-1/2 z-40 -translate-x-1/2"
    >
      <ul className="flex items-center gap-1.5 rounded-full border border-[#E6BE70]/45 bg-[#4A2330]/85 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md">
        {BASE_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeId === item.id;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => scrollToSection(item.id)}
                aria-label={item.label}
                aria-current={active ? "location" : undefined}
                title={item.label}
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#E6BE70] ${
                  active
                    ? "bg-[#9E5368] text-white shadow-xs"
                    : "bg-white text-[#834154] hover:bg-[#F6E9ED]"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
