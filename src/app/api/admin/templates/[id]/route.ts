import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin-auth";
import { deleteMessageTemplate, updateMessageTemplate } from "@/lib/db";

const updateTemplateSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  content: z.string().trim().min(5).max(4000).optional(),
  isDefault: z.boolean().optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json(
        { error: "ID template tidak valid." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = updateTemplateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Data update tidak valid." },
        { status: 400 }
      );
    }

    const template = await updateMessageTemplate(numericId, parsed.data);
    if (!template) {
      return NextResponse.json(
        { error: "Template tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ template }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/admin/templates/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui template." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const unauthorized = await requireAdminSession();
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json(
        { error: "ID template tidak valid." },
        { status: 400 }
      );
    }

    const deleted = await deleteMessageTemplate(numericId);
    if (!deleted) {
      return NextResponse.json(
        { error: "Template tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/admin/templates/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus template." },
      { status: 500 }
    );
  }
}
