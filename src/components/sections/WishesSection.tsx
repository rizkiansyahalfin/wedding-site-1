"use client";

import React, { useEffect, useState } from "react";
import { Clock, Mail, Send } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import type { WishRecord, WishesPageResult } from "@/lib/db";
import { FloralDivider } from "@/components/ornaments/FloralOrnaments";

function formatRelativeTime(isoDate: string): string {
  const timestamp = new Date(isoDate).getTime();
  if (Number.isNaN(timestamp)) return "Baru saja";

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return "Baru saja";
  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) return `${minutes} menit yang lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam yang lalu`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} hari yang lalu`;

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(timestamp));
}

export function WishesSection({
  initialData,
  defaultGuestName,
  guestSlug,
}: {
  initialData: WishesPageResult;
  defaultGuestName?: string;
  guestSlug?: string | null;
}) {
  const [wishesData, setWishesData] = useState<WishesPageResult>(initialData);
  const [authorName, setAuthorName] = useState(defaultGuestName ?? "");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPaging, setIsPaging] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/wishes?page=1&limit=5", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: WishesPageResult | null) => {
        if (!cancelled && data) {
          setWishesData(data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const loadPage = async (page: number) => {
    setIsPaging(true);
    try {
      const res = await fetch(`/api/wishes?page=${page}&limit=5`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Gagal memuat halaman.");
      const data = (await res.json()) as WishesPageResult;
      setWishesData(data);
    } catch {
      setFeedback({
        type: "error",
        text: "Gagal memuat daftar ucapan. Silakan coba lagi.",
      });
    } finally {
      setIsPaging(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);

    if (authorName.trim().length < 2 || message.trim().length < 2) {
      setFeedback({
        type: "error",
        text: "Nama dan ucapan minimal 2 karakter.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: authorName.trim(),
          message: message.trim(),
          guestSlug: guestSlug ?? null,
          website,
        }),
      });

      const payload = (await res.json()) as {
        wish?: WishRecord;
        error?: string;
      };

      if (!res.ok) {
        setFeedback({
          type: "error",
          text: payload.error ?? "Gagal mengirim ucapan.",
        });
        return;
      }

      setMessage("");
      setFeedback({
        type: "success",
        text: "Jazakumullahu khairan! Ucapan & doa Anda telah tersimpan.",
      });
      await loadPage(1);
    } catch {
      setFeedback({
        type: "error",
        text: "Terjadi gangguan jaringan saat mengirim ucapan.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const pageNumbers = Array.from(
    { length: wishesData.totalPages },
    (_, i) => i + 1
  );

  return (
    <section
      id="ucapan"
      className="relative w-full overflow-hidden bg-[#FAF7F5] px-5 pb-10 pt-16 text-center text-[#3E3539] md:pt-24"
    >
      <img
        src={weddingConfig.backgrounds.marble}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85"
      />

      <div className="relative z-10 mx-auto max-w-4xl">
        <h2 className="font-script text-5xl font-bold text-[#9E5368] sm:text-6xl">
          Ucapan dan Doa
        </h2>
        <FloralDivider tone="rose" className="mt-3" />
        <p className="mt-3 text-sm text-[#66595F] sm:text-base">
          Berikan ucapan dan doa terbaik untuk kedua mempelai
        </p>

        {/* Kontainer ucapan seragam palet dusty rose */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-[#9E5368]/35 bg-white/90 text-left shadow-[0_12px_34px_rgba(158,83,104,0.09)] backdrop-blur-xs">
          <div className="flex items-center justify-center gap-2 border-b border-[#9E5368]/20 bg-[#F6E9ED]/65 px-5 py-3 text-sm font-semibold text-[#834154]">
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{wishesData.totalCount} Ucapan</span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 p-5 sm:p-7">
            <div>
              <label htmlFor="wish-author" className="sr-only">
                Nama Anda
              </label>
              <input
                id="wish-author"
                name="authorName"
                type="text"
                autoComplete="name"
                required
                maxLength={120}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Nama Anda"
                className="w-full rounded-xl border border-[#D99AAA]/60 bg-white px-4 py-2.5 text-sm text-[#3E3539] placeholder:text-[#8E7D84] focus:border-[#9E5368] focus:outline-none focus:ring-2 focus:ring-[#9E5368]/20"
              />
            </div>

            <div>
              <label htmlFor="wish-message" className="sr-only">
                Berikan Ucapan dan Doa
              </label>
              <textarea
                id="wish-message"
                name="message"
                required
                rows={3}
                maxLength={1000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Berikan Ucapan & Doa"
                className="w-full resize-y rounded-xl border border-[#D99AAA]/60 bg-white px-4 py-2.5 text-sm text-[#3E3539] placeholder:text-[#8E7D84] focus:border-[#9E5368] focus:outline-none focus:ring-2 focus:ring-[#9E5368]/20"
              />
            </div>

            {/* Honeypot tersembunyi untuk anti-spam */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              aria-hidden="true"
              className="sr-only"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#9E5368] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#834154] disabled:cursor-not-allowed disabled:opacity-65"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? "Mengirim..." : "Kirim"}</span>
              </button>

              {feedback ? (
                <p
                  role="status"
                  className={`text-xs font-medium sm:text-sm ${
                    feedback.type === "success"
                      ? "text-emerald-700"
                      : "text-rose-700"
                  }`}
                >
                  {feedback.text}
                </p>
              ) : null}
            </div>
          </form>

          <div className="border-t border-[#9E5368]/20 px-5 py-5 sm:px-7">
            {wishesData.items.length === 0 ? (
              <p className="py-6 text-center text-sm italic text-[#66595F]">
                Jadilah yang pertama memberikan ucapan &amp; doa untuk{" "}
                {weddingConfig.headlineNames}.
              </p>
            ) : (
              <ul
                className={`divide-y divide-[#D99AAA]/25 transition-opacity ${
                  isPaging ? "opacity-55" : "opacity-100"
                }`}
              >
                {wishesData.items.map((wish) => {
                  const initial = wish.author_name.trim().charAt(0).toUpperCase() || "T";
                  return (
                    <li key={wish.id} className="flex gap-3.5 py-4 first:pt-1 last:pb-1">
                      <div
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D99AAA]/60 bg-[#F6E9ED] text-sm font-bold text-[#834154]"
                      >
                        {initial}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#834154]">
                          {wish.author_name}
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[#66595F]">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          <span>{formatRelativeTime(wish.created_at)}</span>
                        </p>
                        <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#3E3539]">
                          {wish.message}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {wishesData.totalPages > 1 ? (
              <nav
                aria-label="Navigasi halaman ucapan"
                className="mt-5 flex flex-wrap items-center justify-center gap-2 border-t border-[#9E5368]/15 pt-4 text-xs sm:text-sm"
              >
                <button
                  type="button"
                  disabled={wishesData.page <= 1 || isPaging}
                  onClick={() => loadPage(wishesData.page - 1)}
                  className="cursor-pointer rounded-lg px-2.5 py-1.5 font-medium text-[#834154] transition hover:bg-[#F6E9ED] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  &larr; Sebelumnya
                </button>

                {pageNumbers.map((num) => {
                  const active = num === wishesData.page;
                  return (
                    <button
                      key={num}
                      type="button"
                      disabled={isPaging}
                      onClick={() => loadPage(num)}
                      aria-current={active ? "page" : undefined}
                      className={`h-8 min-w-8 cursor-pointer rounded-lg px-2 font-semibold transition ${
                        active
                          ? "bg-[#9E5368] text-white"
                          : "text-[#66595F] hover:bg-[#F6E9ED]"
                      }`}
                    >
                      {num}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={wishesData.page >= wishesData.totalPages || isPaging}
                  onClick={() => loadPage(wishesData.page + 1)}
                  className="cursor-pointer rounded-lg px-2.5 py-1.5 font-medium text-[#834154] transition hover:bg-[#F6E9ED] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Selanjutnya &rarr;
                </button>
              </nav>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
