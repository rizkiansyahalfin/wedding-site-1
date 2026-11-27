# Undangan Pernikahan Digital — Nanda & Ilham

Website undangan pernikahan digital **Mode Syar'i / Tanpa Foto** bernuansa elegan & ilustrasi bunga, dibangun dengan **Next.js 16 (App Router, TypeScript)**, **Tailwind CSS v4**, **Framer Motion**, dan **Neon PostgreSQL**.

## Fitur Utama

- **Personalisasi Tamu Langsung via Path URL (`/{Nama-Tamu}`):** Contoh `http://localhost:3100/Ustadz-Bice-Abu-Hilal` — otomatis menampilkan nama tamu dari database Neon `guests` atau dari slug URL.
- **Audio Nasyid & Kontrol Mengambang:** Memutar `public/audio/nasyid-vocal.mp3` (*Sinan Noor - Wedding Nasheed*) saat undangan dibuka, dilengkapi tombol **Audio ON/OFF**, **Auto-Scroll Pelan ON/OFF** (otomatis berhenti saat pengguna scroll manual atau mencapai bawah halaman), serta **Kembali ke Atas**.
- **Dashboard Admin (`/admin`):** Dilindungi passcode (`ADMIN_PASSCODE`) untuk menambah daftar tamu (satuan & impor massal), membuat link `/{Nama-Tamu}`, menyunting multi-template pesan WhatsApp dengan variabel dinamis, melihat rekap RSVP + ekspor CSV, serta moderasi Ucapan & Doa.
- **Jadwal Acara, Peta & Amplop Digital:** `Walimatul 'Ursy / Resepsi` (`Minggu, 24 Januari 2027, 09.00 – 13.00 WIB`) di **Saung Yo Kasawah, Citalang, Purwakarta, Jawa Barat** dengan embed Google Maps, Save to Calendar (`GCal` + `.ics`), teks Arab **Q.S. Ar-Rum : 21**, dan kartu **Bank Mandiri (`1730004946720`, a.n. `Brits Edison Malin Kayo`)**.

## Konfigurasi & Pengembangan Lokal

1. Salin `.env.example` menjadi `.env.local`, lalu isi `DATABASE_URL`, `ADMIN_PASSCODE`, dan `ADMIN_SESSION_SECRET`.
2. Jalankan server pengembangan:

```bash
pnpm dev
```
