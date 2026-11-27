"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock, LogIn } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import { FloralDivider } from "@/components/ornaments/FloralOrnaments";

export function AdminLoginForm() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorText(null);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });

      const payload = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setErrorText(payload.error ?? "Passcode tidak sesuai.");
        return;
      }

      router.refresh();
    } catch {
      setErrorText("Gangguan jaringan saat memverifikasi passcode.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF7F5] px-4 py-10 text-[#3E3539]">
      <div className="w-full max-w-md rounded-3xl border border-[#D99AAA]/45 bg-white p-7 shadow-[0_18px_45px_rgba(158,83,104,0.12)] sm:p-9">
        <div className="text-center">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F6E9ED] text-[#9E5368]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-script text-5xl font-bold text-[#9E5368]">
            Admin Undangan
          </h1>
          <p className="mt-1 text-sm font-medium text-[#66595F]">
            {weddingConfig.headlineNames}
          </p>
          <FloralDivider tone="rose" className="mt-4" />
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-passcode"
              className="block text-sm font-semibold text-[#834154]"
            >
              Passcode Admin
            </label>
            <input
              id="admin-passcode"
              name="passcode"
              type="password"
              autoComplete="current-password"
              required
              autoFocus
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Masukkan passcode admin"
              className="mt-1.5 w-full rounded-xl border border-[#D99AAA]/70 bg-white px-4 py-2.5 text-sm text-[#3E3539] placeholder:text-[#8E7D84] focus:border-[#9E5368] focus:outline-none focus:ring-2 focus:ring-[#9E5368]/20"
            />
          </div>

          {errorText ? (
            <p
              role="alert"
              className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {errorText}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#9E5368] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#834154] disabled:cursor-not-allowed disabled:opacity-65"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? "Memeriksa..." : "Masuk ke Dashboard"}</span>
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#834154] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Halaman Undangan</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
