"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { RsvpSummary } from "@/lib/db";

export function RsvpModal({
  isOpen,
  onClose,
  defaultGuestName,
  guestSlug,
  onSuccess,
}: {
  isOpen: boolean;
  onClose: () => void;
  defaultGuestName?: string;
  guestSlug?: string | null;
  onSuccess: (summary: RsvpSummary) => void;
}) {
  const [guestName, setGuestName] = useState(defaultGuestName ?? "");
  const [attendance, setAttendance] = useState<"attending" | "not_attending" | "">(
    ""
  );
  const [guestCount, setGuestCount] = useState<number>(1);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);

    if (guestName.trim().length < 2 || !attendance) {
      setStatusMessage({
        type: "error",
        text: "Mohon isi nama Anda dan pilih status kehadiran.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName: guestName.trim(),
          attendance,
          guestCount: attendance === "attending" ? guestCount : 0,
          reason: attendance === "not_attending" ? reason.trim() : "",
          guestSlug: guestSlug ?? null,
        }),
      });

      const payload = (await res.json()) as {
        summary?: RsvpSummary;
        error?: string;
      };

      if (!res.ok) {
        setStatusMessage({
          type: "error",
          text: payload.error ?? "Gagal mengirim konfirmasi kehadiran.",
        });
        return;
      }

      if (payload.summary) {
        onSuccess(payload.summary);
      }

      setStatusMessage({
        type: "success",
        text: "Konfirmasi kehadiran berhasil dikirim. Terima kasih!",
      });

      window.setTimeout(() => {
        setStatusMessage(null);
        onClose();
      }, 1500);
    } catch {
      setStatusMessage({
        type: "error",
        text: "Gangguan jaringan. Silakan coba kembali.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="rsvp-modal-title"
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white text-left shadow-2xl"
          >
            <div className="flex items-center justify-between bg-[#9E5368] px-5 py-4 text-white">
              <h3
                id="rsvp-modal-title"
                className="text-sm font-semibold uppercase tracking-wider"
              >
                Konfirmasi Kehadiran
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup modal RSVP"
                className="cursor-pointer rounded-full p-1 text-white/90 transition hover:bg-white/20 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5 sm:p-6">
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="block text-sm font-semibold text-[#834154]"
                >
                  Nama
                </label>
                <input
                  id="rsvp-name"
                  name="guestName"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={120}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Masukkan nama anda"
                  className="mt-1.5 w-full rounded-xl border border-[#D99AAA]/70 px-3.5 py-2.5 text-sm text-[#3E3539] placeholder:text-[#8E7D84] focus:border-[#9E5368] focus:outline-none focus:ring-2 focus:ring-[#9E5368]/20"
                />
              </div>

              <fieldset>
                <legend className="text-sm font-semibold text-[#834154]">
                  Konfirmasi Kehadiran
                </legend>
                <div className="mt-2 space-y-2 text-sm text-[#3E3539]">
                  <label className="flex cursor-pointer items-center gap-2.5">
                    <input
                      type="radio"
                      name="attendance"
                      value="attending"
                      checked={attendance === "attending"}
                      onChange={() => setAttendance("attending")}
                      className="h-4 w-4 accent-[#9E5368]"
                    />
                    <span>Ya, saya akan hadir</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2.5">
                    <input
                      type="radio"
                      name="attendance"
                      value="not_attending"
                      checked={attendance === "not_attending"}
                      onChange={() => setAttendance("not_attending")}
                      className="h-4 w-4 accent-[#9E5368]"
                    />
                    <span>Maaf, saya belum bisa hadir</span>
                  </label>
                </div>
              </fieldset>

              {attendance === "attending" ? (
                <div>
                  <label
                    htmlFor="rsvp-guest-count"
                    className="block text-sm font-semibold text-[#834154]"
                  >
                    Jumlah Tamu
                  </label>
                  <input
                    id="rsvp-guest-count"
                    type="number"
                    required
                    min={1}
                    max={10}
                    value={guestCount}
                    onChange={(e) =>
                      setGuestCount(
                        Math.min(10, Math.max(1, Number(e.target.value) || 1))
                      )
                    }
                    className="mt-1.5 w-full rounded-xl border border-[#D99AAA]/70 px-3.5 py-2.5 text-sm text-[#3E3539] focus:border-[#9E5368] focus:outline-none focus:ring-2 focus:ring-[#9E5368]/20"
                  />
                  <p className="mt-1 text-xs text-[#66595F]">
                    Maksimal 10 tamu per konfirmasi.
                  </p>
                </div>
              ) : null}

              {attendance === "not_attending" ? (
                <div>
                  <label
                    htmlFor="rsvp-reason"
                    className="block text-sm font-semibold text-[#834154]"
                  >
                    Alasan / Tanggapan (opsional)
                  </label>
                  <textarea
                    id="rsvp-reason"
                    rows={3}
                    maxLength={500}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Masukkan alasan atau tanggapan disini (opsional)"
                    className="mt-1.5 w-full resize-y rounded-xl border border-[#D99AAA]/70 px-3.5 py-2.5 text-sm text-[#3E3539] placeholder:text-[#8E7D84] focus:border-[#9E5368] focus:outline-none focus:ring-2 focus:ring-[#9E5368]/20"
                  />
                </div>
              ) : null}

              {statusMessage ? (
                <div
                  role="status"
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-medium text-white ${
                    statusMessage.type === "success"
                      ? "bg-emerald-700"
                      : "bg-rose-700"
                  }`}
                >
                  {statusMessage.text}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full cursor-pointer rounded-xl bg-[#9E5368] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#834154] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {isSubmitting ? "Sedang dikirim..." : "Kirim Konfirmasi"}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
