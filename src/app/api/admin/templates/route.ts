import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin-auth";
import { createMessageTemplate, listMessageTemplates } from "@/lib/db";

const createTemplateSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Judul template minimal 2 karakter.")
    .max(120, "Judul template maksimal 120 karakter."),
  content: z
    .string()
    .trim()
    .min(5, "Isi template minimal 5 karakter.")
    .max(4000, "Isi template maksimal 4000 karakter."),
  isDefault: z.boolean().optional().default(false),
});

export async function GET() {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const templates = await listMessageTemplates();
    return NextResponse.json({ templates }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/templates error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar template pesan." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const body = await request.json().catch(() => null);
    const parsed = createTemplateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data template tidak valid." },
        { status: 400 }
      );
    }

    const template = await createMessageTemplate(parsed.data);
    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/templates error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan template pesan." },
      { status: 500 }
    );
  }
}
