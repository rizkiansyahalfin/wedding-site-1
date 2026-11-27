"use client";

import React, { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Link2,
  LogOut,
  MessageSquareHeart,
  Plus,
  Search,
  Send,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import type {
  GuestRecord,
  MessageTemplateRecord,
  RsvpRecord,
  RsvpSummary,
  WishRecord,
} from "@/lib/db";
import { generateGuestSlug } from "@/lib/guest";
import {
  TEMPLATE_VARIABLES,
  buildGuestLink,
  buildWhatsAppShareUrl,
  formatBroadcastMessage,
  slugifyFilename,
} from "@/lib/message-template";

type AdminTab = "guests" | "templates" | "rsvps" | "wishes";

const emptySubscribe = () => () => {};

function useDetectedOrigin(fallbackOrigin: string): string {
  return useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => fallbackOrigin
  );
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback di bawah
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value);
  // Cegah formula injection pada Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function formatDateId(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export function AdminDashboardClient({
  initialOrigin,
  initialGuests,
  initialTemplates,
  initialRsvps,
  initialRsvpSummary,
  initialWishes,
}: {
  initialOrigin: string;
  initialGuests: GuestRecord[];
  initialTemplates: MessageTemplateRecord[];
  initialRsvps: RsvpRecord[];
  initialRsvpSummary: RsvpSummary;
  initialWishes: WishRecord[];
}) {
  const router = useRouter();
  const detectedOrigin = useDetectedOrigin(initialOrigin);
  const [activeTab, setActiveTab] = useState<AdminTab>("guests");
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // State global link & template terpilih
  const [baseUrlOverride, setBaseUrlOverride] = useState<string | null>(null);
  const baseUrl = baseUrlOverride ?? detectedOrigin;

  const [guests, setGuests] = useState<GuestRecord[]>(initialGuests);
  const [templates, setTemplates] =
    useState<MessageTemplateRecord[]>(initialTemplates);
  const [rsvps, setRsvps] = useState<RsvpRecord[]>(initialRsvps);
  const [rsvpSummary, setRsvpSummary] =
    useState<RsvpSummary>(initialRsvpSummary);
  const [wishes, setWishes] = useState<WishRecord[]>(initialWishes);

  const defaultTemplateId = useMemo(
    () =>
      templates.find((t) => t.is_default)?.id ?? templates[0]?.id ?? null,
    [templates]
  );
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | null>(
    defaultTemplateId
  );

  const activeTemplate = useMemo(
    () =>
      templates.find((t) => t.id === selectedTemplateId) ??
      templates[0] ??
      null,
    [templates, selectedTemplateId]
  );

  // State Tab 1: Tamu & Link Generator
  const [guestMode, setGuestMode] = useState<"single" | "bulk">("single");
  const [displayName, setDisplayName] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [guestNote, setGuestNote] = useState("");
  const [maxGuests, setMaxGuests] = useState(2);
  const [bulkText, setBulkText] = useState("");
  const [guestSearch, setGuestSearch] = useState("");
  const [isSavingGuest, setIsSavingGuest] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // State Tab 2: Template Pesan
  const [editingTemplateId, setEditingTemplateId] = useState<number | null>(
    activeTemplate?.id ?? null
  );
  const [tplTitle, setTplTitle] = useState(activeTemplate?.title ?? "");
  const [tplContent, setTplContent] = useState(activeTemplate?.content ?? "");
  const [tplIsDefault, setTplIsDefault] = useState(
    activeTemplate?.is_default ?? false
  );
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);

  // State Tab 3 & 4: Filter RSVP & Moderasi Ucapan
  const [rsvpFilter, setRsvpFilter] = useState<
    "all" | "attending" | "not_attending"
  >("all");
  const [rsvpSearch, setRsvpSearch] = useState("");
  const [wishSearch, setWishSearch] = useState("");

  const showToast = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 3200);
  };

  const handleCopy = async (key: string, value: string, label: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      showToast("success", `${label} berhasil disalin.`);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 2200);
    } else {
      showToast("error", "Gagal menyalin ke clipboard.");
    }
  };

  const effectiveSlug = slugEdited
    ? customSlug.trim()
    : generateGuestSlug(displayName);
  const previewLink = effectiveSlug
    ? buildGuestLink(baseUrl, effectiveSlug)
    : buildGuestLink(baseUrl, "Nama-Tamu");

  const instantPreviewMessage = activeTemplate
    ? formatBroadcastMessage(activeTemplate.content, {
        guestName: displayName.trim() || "Nama Tamu",
        guestNote,
        link: previewLink,
      })
    : previewLink;

  // Logout admin
  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  };

  // Simpan 1 tamu atau bulk tamu
  const handleCreateGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingGuest(true);
    try {
      if (guestMode === "single") {
        const res = await fetch("/api/admin/guests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            displayName: displayName.trim(),
            slug: effectiveSlug,
            note: guestNote.trim(),
            maxGuests,
          }),
        });
        const data = (await res.json()) as {
          guest?: GuestRecord;
          error?: string;
        };
        if (!res.ok || !data.guest) {
          showToast("error", data.error ?? "Gagal menambah tamu.");
          return;
        }
        setGuests((prev) => [data.guest!, ...prev]);
        setDisplayName("");
        setCustomSlug("");
        setSlugEdited(false);
        setGuestNote("");
        showToast("success", `Tamu "${data.guest.display_name}" disimpan.`);
      } else {
        const names = bulkText
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter((line) => line.length >= 2);
        if (names.length === 0) {
          showToast("error", "Masukkan minimal 1 nama tamu (min. 2 karakter).");
          return;
        }
        const res = await fetch("/api/admin/guests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bulkNames: names,
            note: guestNote.trim(),
            maxGuests,
          }),
        });
        const data = (await res.json()) as {
          guests?: GuestRecord[];
          error?: string;
        };
        if (!res.ok || !data.guests) {
          showToast("error", data.error ?? "Gagal mengimpor daftar tamu.");
          return;
        }
        setGuests((prev) => [...data.guests!.reverse(), ...prev]);
        setBulkText("");
        showToast("success", `${data.guests.length} tamu berhasil ditambahkan.`);
      }
    } catch {
      showToast("error", "Gangguan jaringan saat menyimpan tamu.");
    } finally {
      setIsSavingGuest(false);
    }
  };

  const handleDeleteGuest = async (guest: GuestRecord) => {
    const res = await fetch(`/api/admin/guests/${guest.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setGuests((prev) => prev.filter((item) => item.id !== guest.id));
      showToast("success", `Tamu "${guest.display_name}" dihapus.`);
    } else {
      showToast("error", "Gagal menghapus tamu.");
    }
  };

  // Handler Tab 2: Template Pesan
  const selectTemplateForEdit = (tpl: MessageTemplateRecord) => {
    setEditingTemplateId(tpl.id);
    setTplTitle(tpl.title);
    setTplContent(tpl.content);
    setTplIsDefault(tpl.is_default);
  };

  const startNewTemplate = () => {
    setEditingTemplateId(null);
    setTplTitle("");
    setTplContent(
      `Assalamualaikum Wr. Wb.\n\nYth. {nama}\nKami mengundang Bapak/Ibu/Saudara/i pada acara {acara} ({tanggal}, {waktu}) di {lokasi}.\n\nTautan undangan:\n{link}\n\nWassalamualaikum Wr. Wb.`
    );
    setTplIsDefault(false);
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingTemplate(true);
    try {
      if (editingTemplateId) {
        const res = await fetch(`/api/admin/templates/${editingTemplateId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: tplTitle.trim(),
            content: tplContent.trim(),
            isDefault: tplIsDefault,
          }),
        });
        const data = (await res.json()) as {
          template?: MessageTemplateRecord;
          error?: string;
        };
        if (!res.ok || !data.template) {
          showToast("error", data.error ?? "Gagal memperbarui template.");
          return;
        }
        setTemplates((prev) =>
          prev.map((item) => {
            if (item.id === data.template!.id) return data.template!;
            return data.template!.is_default
              ? { ...item, is_default: false }
              : item;
          })
        );
        showToast("success", "Template pesan diperbarui.");
      } else {
        const res = await fetch("/api/admin/templates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: tplTitle.trim(),
            content: tplContent.trim(),
            isDefault: tplIsDefault,
          }),
        });
        const data = (await res.json()) as {
          template?: MessageTemplateRecord;
          error?: string;
        };
        if (!res.ok || !data.template) {
          showToast("error", data.error ?? "Gagal membuat template.");
          return;
        }
        setTemplates((prev) => {
          const updatedPrev = data.template!.is_default
            ? prev.map((t) => ({ ...t, is_default: false }))
            : prev;
          return [...updatedPrev, data.template!];
        });
        setEditingTemplateId(data.template.id);
        setSelectedTemplateId(data.template.id);
        showToast("success", "Template pesan baru disimpan.");
      }
    } catch {
      showToast("error", "Gangguan jaringan saat menyimpan template.");
    } finally {
      setIsSavingTemplate(false);
    }
  };

  const handleSetDefaultTemplate = async (tpl: MessageTemplateRecord) => {
    const res = await fetch(`/api/admin/templates/${tpl.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });
    if (res.ok) {
      setTemplates((prev) =>
        prev.map((item) => ({ ...item, is_default: item.id === tpl.id }))
      );
      setSelectedTemplateId(tpl.id);
      if (editingTemplateId === tpl.id) setTplIsDefault(true);
      showToast("success", `"${tpl.title}" dijadikan template utama.`);
    }
  };

  const handleDeleteTemplate = async (tpl: MessageTemplateRecord) => {
    if (templates.length <= 1) {
      showToast("error", "Minimal harus ada 1 template pesan tersisa.");
      return;
    }
    const res = await fetch(`/api/admin/templates/${tpl.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      const remaining = templates.filter((item) => item.id !== tpl.id);
      setTemplates(remaining);
      if (editingTemplateId === tpl.id && remaining[0]) {
        selectTemplateForEdit(remaining[0]);
      }
      if (selectedTemplateId === tpl.id && remaining[0]) {
        setSelectedTemplateId(remaining[0].id);
      }
      showToast("success", `Template "${tpl.title}" dihapus.`);
    }
  };

  // Handler Tab 3: RSVP & Ekspor CSV
  const handleDeleteRsvp = async (id: number) => {
    const res = await fetch(`/api/admin/rsvps?id=${id}`, { method: "DELETE" });
    const data = (await res.json()) as {
      ok?: boolean;
      summary?: RsvpSummary;
    };
    if (res.ok) {
      setRsvps((prev) => prev.filter((item) => item.id !== id));
      if (data.summary) setRsvpSummary(data.summary);
      showToast("success", "Data RSVP dihapus.");
    }
  };

  const handleExportRsvpCsv = () => {
    const headers = [
      "Nama Tamu",
      "Status Kehadiran",
      "Jumlah Tamu",
      "Alasan / Pesan",
      "Slug Undangan",
      "Waktu Konfirmasi",
    ];
    const rows = rsvps.map((r) => [
      escapeCsvCell(r.guest_name),
      escapeCsvCell(r.attendance === "attending" ? "Hadir" : "Tidak Hadir"),
      escapeCsvCell(r.guest_count),
      escapeCsvCell(r.reason),
      escapeCsvCell(r.guest_slug ?? "-"),
      escapeCsvCell(formatDateId(r.created_at)),
    ]);
    const csvContent =
      "\uFEFF" +
      [headers.map(escapeCsvCell).join(","), ...rows.map((r) => r.join(","))].join(
        "\r\n"
      );

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rekap-rsvp-${slugifyFilename(weddingConfig.headlineNames)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Handler Tab 4: Moderasi Ucapan
  const handleDeleteWish = async (id: number) => {
    const res = await fetch(`/api/admin/wishes?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setWishes((prev) => prev.filter((item) => item.id !== id));
      showToast("success", "Ucapan berhasil dihapus.");
    } else {
      showToast("error", "Gagal menghapus ucapan.");
    }
  };

  const filteredGuests = useMemo(() => {
    const q = guestSearch.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) =>
        g.display_name.toLowerCase().includes(q) ||
        g.slug.toLowerCase().includes(q) ||
        g.note.toLowerCase().includes(q)
    );
  }, [guests, guestSearch]);

  const filteredRsvps = useMemo(() => {
    const q = rsvpSearch.trim().toLowerCase();
    return rsvps.filter((r) => {
      if (rsvpFilter !== "all" && r.attendance !== rsvpFilter) return false;
      if (!q) return true;
      return (
        r.guest_name.toLowerCase().includes(q) ||
        r.reason.toLowerCase().includes(q)
      );
    });
  }, [rsvps, rsvpFilter, rsvpSearch]);

  const filteredWishes = useMemo(() => {
    const q = wishSearch.trim().toLowerCase();
    if (!q) return wishes;
    return wishes.filter(
      (w) =>
        w.author_name.toLowerCase().includes(q) ||
        w.message.toLowerCase().includes(q)
    );
  }, [wishes, wishSearch]);

  const tabs: {
    id: AdminTab;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "guests", label: "Tamu & Link", count: guests.length, icon: Users },
    {
      id: "templates",
      label: "Template Pesan",
      count: templates.length,
      icon: FileText,
    },
    {
      id: "rsvps",
      label: "Rekap RSVP",
      count: rsvps.length,
      icon: CheckCircle2,
    },
    {
      id: "wishes",
      label: "Moderasi Ucapan",
      count: wishes.length,
      icon: MessageSquareHeart,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F5] text-[#3E3539]">
      {/* Header Admin */}
      <header className="border-b border-[#D99AAA]/40 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <h1 className="font-serif text-xl font-bold text-[#834154] sm:text-2xl">
              Dashboard Admin Undangan
            </h1>
            <p className="text-xs text-[#66595F] sm:text-sm">
              {weddingConfig.headlineNames} &bull; Kelola Link Tamu, Template
              WhatsApp, RSVP &amp; Ucapan
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D99AAA]/70 bg-white px-3.5 py-2 text-xs font-semibold text-[#834154] transition hover:bg-[#F6E9ED] sm:text-sm"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>Lihat Undangan</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#4A2330] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#834154] sm:text-sm"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Tab Navigasi */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <nav
            aria-label="Menu Admin"
            className="flex gap-1.5 overflow-x-auto pb-3 pt-1"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-[#9E5368] text-white shadow-xs"
                      : "bg-[#F6E9ED]/70 text-[#66595F] hover:bg-[#F6E9ED] hover:text-[#834154]"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white text-[#834154]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Toast notifikasi */}
      {toast ? (
        <div className="fixed bottom-5 right-5 z-50">
          <div
            role="status"
            className={`rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${
              toast.type === "success" ? "bg-emerald-700" : "bg-rose-700"
            }`}
          >
            {toast.text}
          </div>
        </div>
      ) : null}

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* TAB 1: TAMU & GENERATOR LINK */}
        {activeTab === "guests" ? (
          <div className="space-y-6">
            {/* Pengaturan Base URL & Template Aktif */}
            <div className="grid gap-4 rounded-2xl border border-[#D99AAA]/40 bg-white p-5 shadow-xs md:grid-cols-2">
              <div>
                <label
                  htmlFor="admin-base-url"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#834154]"
                >
                  Domain / Base URL Link Undangan
                </label>
                <input
                  id="admin-base-url"
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrlOverride(e.target.value)}
                  placeholder="https://domain-anda.com"
                  className="mt-1.5 w-full rounded-xl border border-[#D99AAA]/70 px-3.5 py-2 text-sm text-[#3E3539] focus:border-[#9E5368] focus:outline-none"
                />
                <p className="mt-1 text-xs text-[#66595F]">
                  Otomatis mengikuti alamat browser, dapat diubah ke domain
                  produksi Anda.
                </p>
              </div>

              <div>
                <label
                  htmlFor="admin-active-template"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#834154]"
                >
                  Template Pesan WhatsApp Aktif
                </label>
                <select
                  id="admin-active-template"
                  value={activeTemplate?.id ?? ""}
                  onChange={(e) =>
                    setSelectedTemplateId(Number(e.target.value) || null)
                  }
                  className="mt-1.5 w-full rounded-xl border border-[#D99AAA]/70 bg-white px-3.5 py-2 text-sm text-[#3E3539] focus:border-[#9E5368] focus:outline-none"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} {t.is_default ? "(Utama)" : ""}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-[#66595F]">
                  Digunakan untuk tombol Salin Teks &amp; Kirim WhatsApp.
                </p>
              </div>
            </div>

            {/* Form Tambah Tamu & Generator Instan */}
            <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <form
                onSubmit={handleCreateGuest}
                className="rounded-2xl border border-[#D99AAA]/40 bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif text-lg font-bold text-[#834154]">
                    Tambah Penerima &amp; Buat Link
                  </h2>
                  <div className="inline-flex rounded-xl bg-[#F6E9ED] p-1 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setGuestMode("single")}
                      className={`cursor-pointer rounded-lg px-3 py-1 transition ${
                        guestMode === "single"
                          ? "bg-[#9E5368] text-white"
                          : "text-[#66595F]"
                      }`}
                    >
                      Satu Tamu
                    </button>
                    <button
                      type="button"
                      onClick={() => setGuestMode("bulk")}
                      className={`cursor-pointer rounded-lg px-3 py-1 transition ${
                        guestMode === "bulk"
                          ? "bg-[#9E5368] text-white"
                          : "text-[#66595F]"
                      }`}
                    >
                      Impor Banyak
                    </button>
                  </div>
                </div>

                {guestMode === "single" ? (
                  <div className="mt-4 space-y-3.5">
                    <div>
                      <label
                        htmlFor="guest-display-name"
                        className="block text-sm font-medium text-[#3E3539]"
                      >
                        Nama Penerima
                      </label>
                      <input
                        id="guest-display-name"
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => {
                          setDisplayName(e.target.value);
                          if (!slugEdited) {
                            setCustomSlug(generateGuestSlug(e.target.value));
                          }
                        }}
                        placeholder="Contoh: Ustadz Bice Abu Hilal"
                        className="mt-1 w-full rounded-xl border border-[#D99AAA]/70 px-3.5 py-2 text-sm focus:border-[#9E5368] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="guest-slug"
                        className="block text-sm font-medium text-[#3E3539]"
                      >
                        Slug URL (/{effectiveSlug || "Nama-Tamu"})
                      </label>
                      <input
                        id="guest-slug"
                        type="text"
                        required
                        value={effectiveSlug}
                        onChange={(e) => {
                          setSlugEdited(true);
                          setCustomSlug(e.target.value);
                        }}
                        placeholder="Ustadz-Bice-Abu-Hilal"
                        className="mt-1 w-full rounded-xl border border-[#D99AAA]/70 px-3.5 py-2 font-mono text-xs text-[#3E3539] focus:border-[#9E5368] focus:outline-none sm:text-sm"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mt-4">
                    <label
                      htmlFor="guest-bulk-lines"
                      className="block text-sm font-medium text-[#3E3539]"
                    >
                      Daftar Nama (1 nama per baris)
                    </label>
                    <textarea
                      id="guest-bulk-lines"
                      rows={5}
                      required
                      value={bulkText}
                      onChange={(e) => setBulkText(e.target.value)}
                      placeholder={
                        "Ustadz Bice Abu Hilal\nKeluarga Besar Purwakarta\nBapak Ahmad & Ibu Siti"
                      }
                      className="mt-1 w-full rounded-xl border border-[#D99AAA]/70 px-3.5 py-2.5 text-sm focus:border-[#9E5368] focus:outline-none"
                    />
                  </div>
                )}

                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="guest-note"
                      className="block text-sm font-medium text-[#3E3539]"
                    >
                      Catatan (opsional)
                    </label>
                    <input
                      id="guest-note"
                      type="text"
                      value={guestNote}
                      onChange={(e) => setGuestNote(e.target.value)}
                      placeholder="Contoh: di Tempat"
                      className="mt-1 w-full rounded-xl border border-[#D99AAA]/70 px-3.5 py-2 text-sm focus:border-[#9E5368] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="guest-max"
                      className="block text-sm font-medium text-[#3E3539]"
                    >
                      Kuota Tamu
                    </label>
                    <input
                      id="guest-max"
                      type="number"
                      min={1}
                      max={10}
                      value={maxGuests}
                      onChange={(e) =>
                        setMaxGuests(
                          Math.min(10, Math.max(1, Number(e.target.value) || 2))
                        )
                      }
                      className="mt-1 w-full rounded-xl border border-[#D99AAA]/70 px-3.5 py-2 text-sm focus:border-[#9E5368] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button
                    type="submit"
                    disabled={isSavingGuest}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#9E5368] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#834154] disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isSavingGuest
                        ? "Menyimpan..."
                        : guestMode === "single"
                          ? "Simpan ke Daftar Tamu"
                          : "Impor Semua Tamu"}
                    </span>
                  </button>
                </div>
              </form>

              {/* Pratinjau Link & Teks Instan */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#D99AAA]/40 bg-white p-5 shadow-xs sm:p-6">
                <div>
                  <h2 className="font-serif text-lg font-bold text-[#834154]">
                    Pratinjau Pesan &amp; Link
                  </h2>
                  <div className="mt-3 rounded-xl border border-[#D99AAA]/50 bg-[#FAF7F5] px-3.5 py-2.5 font-mono text-xs text-[#834154] break-all">
                    {previewLink}
                  </div>
                  <pre className="mt-3 max-h-60 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#D99AAA]/40 bg-[#FAF7F5] p-3.5 font-sans text-xs leading-relaxed text-[#3E3539]">
                    {instantPreviewMessage}
                  </pre>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy("instant-link", previewLink, "Link undangan")
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D99AAA]/70 bg-white px-3.5 py-2 text-xs font-semibold text-[#834154] hover:bg-[#F6E9ED]"
                  >
                    {copiedKey === "instant-link" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                    ) : (
                      <Link2 className="h-3.5 w-3.5" />
                    )}
                    <span>Salin Link</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        "instant-msg",
                        instantPreviewMessage,
                        "Teks undangan"
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#9E5368] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#834154]"
                  >
                    {copiedKey === "instant-msg" ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>Salin Teks + Link</span>
                  </button>

                  <a
                    href={buildWhatsAppShareUrl(instantPreviewMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Kirim WA</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Daftar Tamu Tersimpan di Neon */}
            <div className="rounded-2xl border border-[#D99AAA]/40 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-lg font-bold text-[#834154]">
                  Daftar Tamu Tersimpan ({guests.length})
                </h2>
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E7D84]" />
                  <input
                    type="search"
                    value={guestSearch}
                    onChange={(e) => setGuestSearch(e.target.value)}
                    placeholder="Cari nama atau slug..."
                    className="w-full rounded-xl border border-[#D99AAA]/70 py-2 pl-9 pr-3 text-sm focus:border-[#9E5368] focus:outline-none"
                  />
                </div>
              </div>

              {filteredGuests.length === 0 ? (
                <p className="py-8 text-center text-sm italic text-[#66595F]">
                  Belum ada daftar tamu tersimpan. Tambahkan nama penerima di
                  atas untuk menghasilkan tautan personal.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#D99AAA]/25">
                  {filteredGuests.map((guest) => {
                    const link = buildGuestLink(baseUrl, guest.slug);
                    const message = activeTemplate
                      ? formatBroadcastMessage(activeTemplate.content, {
                          guestName: guest.display_name,
                          guestNote: guest.note,
                          link,
                        })
                      : link;

                    return (
                      <div
                        key={guest.id}
                        className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-[#3E3539]">
                              {guest.display_name}
                            </p>
                            {guest.note ? (
                              <span className="rounded-full bg-[#F6E9ED] px-2.5 py-0.5 text-xs text-[#834154]">
                                {guest.note}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-0.5 truncate font-mono text-xs text-[#66595F]">
                            {link}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(`link-${guest.id}`, link, "Link tamu")
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#D99AAA]/70 px-2.5 py-1.5 text-xs font-medium text-[#834154] hover:bg-[#F6E9ED]"
                          >
                            {copiedKey === `link-${guest.id}` ? (
                              <Check className="h-3.5 w-3.5 text-emerald-700" />
                            ) : (
                              <Link2 className="h-3.5 w-3.5" />
                            )}
                            <span>Link</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(
                                `msg-${guest.id}`,
                                message,
                                "Teks WhatsApp"
                              )
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#9E5368] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#834154]"
                          >
                            {copiedKey === `msg-${guest.id}` ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            <span>Teks WA</span>
                          </button>

                          <a
                            href={buildWhatsAppShareUrl(message)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-800"
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span>WA</span>
                          </a>

                          <a
                            href={`/${guest.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Buka pratinjau ${guest.display_name}`}
                            className="inline-flex items-center rounded-lg border border-[#D99AAA]/60 p-1.5 text-[#66595F] hover:bg-[#F6E9ED] hover:text-[#834154]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleDeleteGuest(guest)}
                            aria-label={`Hapus ${guest.display_name}`}
                            className="inline-flex cursor-pointer items-center rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* TAB 2: TEMPLATE PESAN WHATSAPP */}
        {activeTab === "templates" ? (
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="space-y-3 rounded-2xl border border-[#D99AAA]/40 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-lg font-bold text-[#834154]">
                  Daftar Template
                </h2>
                <button
                  type="button"
                  onClick={startNewTemplate}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#9E5368] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#834154]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Template Baru</span>
                </button>
              </div>

              <div className="space-y-2.5 pt-2">
                {templates.map((tpl) => {
                  const isEditing = editingTemplateId === tpl.id;
                  return (
                    <div
                      key={tpl.id}
                      className={`rounded-xl border p-3.5 transition ${
                        isEditing
                          ? "border-[#9E5368] bg-[#F6E9ED]/50"
                          : "border-[#D99AAA]/40 bg-[#FAF7F5]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => selectTemplateForEdit(tpl)}
                          className="cursor-pointer text-left"
                        >
                          <p className="text-sm font-semibold text-[#3E3539]">
                            {tpl.title}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs text-[#66595F]">
                            {tpl.content}
                          </p>
                        </button>
                        {tpl.is_default ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#9E5368] px-2 py-0.5 text-[11px] font-semibold text-white">
                            <Star className="h-3 w-3" />
                            Utama
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => selectTemplateForEdit(tpl)}
                          className="cursor-pointer text-xs font-semibold text-[#834154] hover:underline"
                        >
                          Edit
                        </button>
                        {!tpl.is_default ? (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultTemplate(tpl)}
                            className="cursor-pointer text-xs font-medium text-[#66595F] hover:text-[#834154]"
                          >
                            Jadikan Utama
                          </button>
                        ) : null}
                        {templates.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteTemplate(tpl)}
                            className="cursor-pointer text-xs font-medium text-rose-600 hover:underline"
                          >
                            Hapus
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleSaveTemplate}
              className="rounded-2xl border border-[#D99AAA]/40 bg-white p-5 shadow-xs sm:p-6"
            >
              <h2 className="font-serif text-lg font-bold text-[#834154]">
                {editingTemplateId ? "Edit Template Pesan" : "Buat Template Baru"}
              </h2>

              <div className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="tpl-title"
                    className="block text-sm font-medium text-[#3E3539]"
                  >
                    Judul Template
                  </label>
                  <input
                    id="tpl-title"
                    type="text"
                    required
                    value={tplTitle}
                    onChange={(e) => setTplTitle(e.target.value)}
                    placeholder="Contoh: Undangan Keluarga Besar"
                    className="mt-1 w-full rounded-xl border border-[#D99AAA]/70 px-3.5 py-2 text-sm focus:border-[#9E5368] focus:outline-none"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#66595F]">
                    Klik untuk sisipkan variabel otomatis:
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {TEMPLATE_VARIABLES.map((v) => (
                      <button
                        key={v.key}
                        type="button"
                        title={v.description}
                        onClick={() =>
                          setTplContent((prev) => `${prev} ${v.key}`.trimStart())
                        }
                        className="cursor-pointer rounded-lg border border-[#D99AAA]/60 bg-[#F6E9ED]/70 px-2.5 py-1 font-mono text-xs font-medium text-[#834154] hover:bg-[#F6E9ED]"
                      >
                        {v.key}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="tpl-content"
                    className="block text-sm font-medium text-[#3E3539]"
                  >
                    Isi Template Teks
                  </label>
                  <textarea
                    id="tpl-content"
                    rows={8}
                    required
                    value={tplContent}
                    onChange={(e) => setTplContent(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D99AAA]/70 px-3.5 py-2.5 text-sm leading-relaxed focus:border-[#9E5368] focus:outline-none"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-sm text-[#3E3539]">
                  <input
                    type="checkbox"
                    checked={tplIsDefault}
                    onChange={(e) => setTplIsDefault(e.target.checked)}
                    className="h-4 w-4 accent-[#9E5368]"
                  />
                  <span>Jadikan sebagai template utama</span>
                </label>

                <button
                  type="submit"
                  disabled={isSavingTemplate}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#9E5368] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#834154] disabled:opacity-60"
                >
                  <span>
                    {isSavingTemplate ? "Menyimpan..." : "Simpan Template"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        ) : null}

        {/* TAB 3: REKAP RSVP */}
        {activeTab === "rsvps" ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#D99AAA]/40 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#66595F]">
                  Konfirmasi Hadir
                </p>
                <p className="mt-1 font-serif text-3xl font-bold text-emerald-700">
                  {rsvpSummary.attendingResponses}
                </p>
              </div>
              <div className="rounded-2xl border border-[#D99AAA]/40 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#66595F]">
                  Estimasi Total Tamu
                </p>
                <p className="mt-1 font-serif text-3xl font-bold text-[#9E5368]">
                  {rsvpSummary.totalAttendingGuests}
                </p>
              </div>
              <div className="rounded-2xl border border-[#D99AAA]/40 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#66595F]">
                  Berhalangan Hadir
                </p>
                <p className="mt-1 font-serif text-3xl font-bold text-[#66595F]">
                  {rsvpSummary.notAttendingResponses}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#D99AAA]/40 bg-white p-5 shadow-xs sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {(["all", "attending", "not_attending"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setRsvpFilter(f)}
                      className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        rsvpFilter === f
                          ? "bg-[#9E5368] text-white"
                          : "bg-[#F6E9ED] text-[#66595F]"
                      }`}
                    >
                      {f === "all"
                        ? "Semua"
                        : f === "attending"
                          ? "Hadir"
                          : "Tidak Hadir"}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E7D84]" />
                    <input
                      type="search"
                      value={rsvpSearch}
                      onChange={(e) => setRsvpSearch(e.target.value)}
                      placeholder="Cari nama..."
                      className="rounded-xl border border-[#D99AAA]/70 py-1.5 pl-9 pr-3 text-sm focus:border-[#9E5368] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleExportRsvpCsv}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D99AAA]/70 px-3.5 py-2 text-xs font-semibold text-[#834154] hover:bg-[#F6E9ED]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Unduh CSV</span>
                  </button>
                </div>
              </div>

              {filteredRsvps.length === 0 ? (
                <p className="py-8 text-center text-sm italic text-[#66595F]">
                  Belum ada data konfirmasi kehadiran.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#D99AAA]/25">
                  {filteredRsvps.map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-[#3E3539]">
                            {r.guest_name}
                          </p>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              r.attendance === "attending"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-stone-100 text-stone-600"
                            }`}
                          >
                            {r.attendance === "attending"
                              ? `Hadir (${r.guest_count} orang)`
                              : "Tidak Hadir"}
                          </span>
                        </div>
                        {r.reason ? (
                          <p className="mt-1 text-xs text-[#66595F]">
                            Alasan: {r.reason}
                          </p>
                        ) : null}
                        <p className="mt-0.5 text-[11px] text-[#8E7D84]">
                          {formatDateId(r.created_at)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteRsvp(r.id)}
                        aria-label={`Hapus RSVP ${r.guest_name}`}
                        className="inline-flex cursor-pointer items-center gap-1 self-start rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 sm:self-center"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* TAB 4: MODERASI UCAPAN & DOA */}
        {activeTab === "wishes" ? (
          <div className="rounded-2xl border border-[#D99AAA]/40 bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-lg font-bold text-[#834154]">
                Daftar Ucapan &amp; Doa ({wishes.length})
              </h2>
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E7D84]" />
                <input
                  type="search"
                  value={wishSearch}
                  onChange={(e) => setWishSearch(e.target.value)}
                  placeholder="Cari pengirim atau isi..."
                  className="w-full rounded-xl border border-[#D99AAA]/70 py-2 pl-9 pr-3 text-sm focus:border-[#9E5368] focus:outline-none"
                />
              </div>
            </div>

            {filteredWishes.length === 0 ? (
              <p className="py-8 text-center text-sm italic text-[#66595F]">
                Belum ada ucapan dan doa.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-[#D99AAA]/25">
                {filteredWishes.map((w) => (
                  <div
                    key={w.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-start"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-[#834154]">
                          {w.author_name}
                        </p>
                        <span className="text-xs text-[#8E7D84]">
                          {formatDateId(w.created_at)}
                        </span>
                      </div>
                      <p className="mt-1 whitespace-pre-line text-sm text-[#3E3539]">
                        {w.message}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteWish(w.id)}
                      aria-label={`Hapus ucapan dari ${w.author_name}`}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 self-start rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </main>
    </div>
  );
}
