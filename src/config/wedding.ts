export interface BankAccountConfig {
  id: string;
  bankName: string;
  accountNumber: string;
  formattedNumber: string;
  accountHolder: string;
}

export interface GalleryPhotoItem {
  id: string;
  src: string;
  alt: string;
}

export interface CouplePartnerConfig {
  name: string;
  fullName: string;
  initial: string;
  parentText: string;
  city: string;
  photoUrl: string | null;
}

export interface CreatorBrandingConfig {
  name: string;
  tagline: string;
  whatsappNumber: string;
  whatsappMessage: string;
}

export interface WeddingConfig {
  siteTitle: string;
  headlineNames: string;
  coverLabel: string;
  coverDisclaimer: string;
  greetingArabicTitle: string;
  greetingIntro: string;
  bride: CouplePartnerConfig;
  groom: CouplePartnerConfig;
  event: {
    sectionTitle: string;
    title: string;
    dateLabel: string;
    heroDateLabel: string;
    timeLabel: string;
    startIso: string;
    endIso: string;
    venueName: string;
    venueAddress: string;
    mapsUrl: string;
    mapsEmbedUrl: string;
  };
  quran: {
    arabic: string;
    translation: string;
    reference: string;
  };
  digitalGift: {
    title: string;
    subtitle: string;
    accounts: BankAccountConfig[];
  };
  closing: {
    message: string;
    salam: string;
    regards: string;
  };
  creator: CreatorBrandingConfig;
  audio: {
    label: string;
    src: string;
    hasAudioFile: boolean;
  };
  displayOptions: {
    showCouplePhotos: boolean;
    showGallery: boolean;
  };
  backgrounds: {
    cover: string;
    hero: string;
    event: string;
    marble: string;
    closing: string;
  };
  gallery: GalleryPhotoItem[];
}

function normalizeWaNumber(raw: string | undefined): string {
  if (!raw) return "";
  const digits = raw.replace(/[^0-9]/g, "");
  // Minimal 8 digit agar placeholder seperti "628xxx" tidak mengaktifkan link palsu
  return digits.length >= 8 ? digits : "";
}

const HEADLINE_NAMES = "Nanda & Ilham";

export const weddingConfig: WeddingConfig = {
  siteTitle: `The Wedding of ${HEADLINE_NAMES}`,
  headlineNames: HEADLINE_NAMES,
  coverLabel: "THE WEDDING OF",
  coverDisclaimer: "*Mohon maaf apabila ada kesalahan pada penulisan nama dan gelar",
  greetingArabicTitle: "Assalamualaikum Wr. Wb.",
  greetingIntro:
    "Dengan memohon Rahmat dan Ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara Walimatul 'Ursy pernikahan kami:",
  bride: {
    name: "Nanda",
    fullName: "Nanda",
    initial: "N",
    parentText: "Putri dari Ustadz Bice Abu Hilal, S.Pd.I.",
    city: "",
    photoUrl: null,
  },
  groom: {
    name: "Ilham",
    fullName: "Ilham",
    initial: "I",
    parentText: "",
    city: "",
    photoUrl: null,
  },
  event: {
    sectionTitle: "Save The Date",
    title: "Walimatul 'Ursy / Resepsi",
    dateLabel: "Minggu, 24 Januari 2027",
    heroDateLabel: "MINGGU, 24 JANUARI 2027",
    timeLabel: "Pukul 09.00 – 13.00 WIB",
    startIso: "2027-01-24T09:00:00+07:00",
    endIso: "2027-01-24T13:00:00+07:00",
    venueName: "Saung Yo Kasawah",
    venueAddress: "Saung Yo Kasawah, Citalang, Purwakarta, Jawa Barat",
    mapsUrl: "https://maps.app.goo.gl/TamMpXg8wgXEKSgU7",
    mapsEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31710.105469997183!2d107.43111035585069!3d-6.551554740729544!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e690f78443245c3%3A0xfd8de235ca1c4d2a!2sYOKASAWAH!5e0!3m2!1sid!2sid!4v1795739386676!5m2!1sid!2sid",
  },
  quran: {
    arabic:
      "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَوَدَّةً وَرَحْمَةً ۚ إِنَّ فِي ذَٰلِكَ لَآيَاتٍ لِقَوْمٍ يَتَفَكَّرُونَ",
    translation:
      "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir.",
    reference: "(Q.S. Ar-Rum : 21)",
  },
  digitalGift: {
    title: "Amplop Digital",
    subtitle:
      "Doa restu Bapak/Ibu/Saudara/i merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Bapak/Ibu/Saudara/i dapat mengirimkannya melalui rekening berikut:",
    accounts: [
      {
        id: "mandiri",
        bankName: "Bank Mandiri",
        accountNumber: "1730004946720",
        formattedNumber: "173-00-0494672-0",
        accountHolder: "Brits Edison Malin Kayo",
      },
    ],
  },
  closing: {
    message:
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu kepada kedua mempelai.",
    salam: "Wassalamualaikum Wr. Wb.",
    regards: "Kami yang berbahagia",
  },
  creator: {
    name: process.env.NEXT_PUBLIC_CREATOR_NAME?.trim() ?? "",
    tagline: process.env.NEXT_PUBLIC_CREATOR_TAGLINE?.trim() ?? "",
    whatsappNumber: normalizeWaNumber(process.env.NEXT_PUBLIC_CREATOR_WHATSAPP),
    whatsappMessage:
      process.env.NEXT_PUBLIC_CREATOR_WA_MESSAGE?.trim() ||
      `Halo, saya tertarik memesan website undangan pernikahan digital seperti undangan ${HEADLINE_NAMES}.`,
  },
  audio: {
    label: "Sinan Noor - Wedding Nasheed",
    src: "/audio/nasyid-vocal.mp3",
    hasAudioFile: true,
  },
  displayOptions: {
    // Ubah ke true dan tambahkan photoUrl / gallery jika foto asli ingin ditampilkan
    showCouplePhotos: false,
    showGallery: false,
  },
  backgrounds: {
    cover: "/images/bg-cover-floral.jpg",
    hero: "/images/bg-hero-floral.jpg",
    event: "/images/bg-event-floral.jpg",
    marble: "/images/bg-marble-ivory.jpg",
    closing: "/images/bg-closing-floral.jpg",
  },
  gallery: [],
};
