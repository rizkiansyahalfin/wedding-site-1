import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createRsvp, getRsvpSummary } from "@/lib/db";

const createRsvpSchema = z
  .object({
    guestName: z
      .string()
      .trim()
      .min(2, "Nama wajib diisi (minimal 2 karakter).")
      .max(120, "Nama maksimal 120 karakter."),
    attendance: z.enum(["attending", "not_attending"], {
      message: "Silakan pilih status kehadiran.",
    }),
    guestCount: z.coerce
      .number()
      .int("Jumlah tamu harus berupa bilangan bulat.")
      .min(0)
      .max(10, "Maksimal 10 tamu per konfirmasi.")
      .default(1),
    reason: z
      .string()
      .trim()
      .max(500, "Alasan atau pesan maksimal 500 karakter.")
      .optional()
      .default(""),
    guestSlug: z
      .string()
      .trim()
      .max(160)
      .optional()
      .nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.attendance === "attending" && data.guestCount < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["guestCount"],
        message: "Jumlah tamu minimal 1 orang jika berkenan hadir.",
      });
    }
  });

export async function GET() {
  try {
    const summary = await getRsvpSummary();
    return NextResponse.json({ summary }, { status: 200 });
  } catch (error) {
    console.error("GET /api/rsvp error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil ringkasan RSVP." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Format payload RSVP tidak valid." },
        { status: 400 }
      );
    }

    const parsed = createRsvpSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message ?? "Data konfirmasi kehadiran tidak valid." },
        { status: 400 }
      );
    }

    const rsvp = await createRsvp({
      guestName: parsed.data.guestName,
      attendance: parsed.data.attendance,
      guestCount: parsed.data.guestCount,
      reason: parsed.data.reason,
      guestSlug: parsed.data.guestSlug || null,
    });
    const summary = await getRsvpSummary();

    return NextResponse.json({ rsvp, summary }, { status: 201 });
  } catch (error) {
    console.error("POST /api/rsvp error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan konfirmasi kehadiran." },
      { status: 500 }
    );
  }
}
