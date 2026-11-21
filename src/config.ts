/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  TOUTES les données du restaurant sont ici.
 *  Changer de restaurant = modifier ce fichier + le dossier public/images/.
 *  Les valeurs marquées « À REMPLACER » sont des exemples à corriger.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number; // en TL
  photo: string;
  tag?: string; // petit badge (ex. "Şefin önerisi")
};

export type MenuCategory = {
  id: string;
  name: string;
  items: MenuItem[];
};

export type OpeningHours = {
  day: string;
  /** "HH:MM" ou null si fermé */
  open: string | null;
  close: string | null;
};

export const config = {
  // ── Identité ───────────────────────────────────────────────────────────────
  name: "Atakum Pilavhanı",
  shortName: "Pilavhanı",
  slogan: "Kazandan tabağa, tereyağlı mutluluk.",
  intro:
    "Her sabah taze pişen tereyağlı pilav, haşlanmış tavuk ve ev usulü nohut. Atakum'un kalbinde, sıcak ve hızlı.",
  logo: { mark: "AP", text: "Atakum Pilavhanı" }, // remplacer par une image : logo: { image: "/images/logo.webp" }
  currency: "₺",

  // ── SEO ───────────────────────────────────────────────────────────────────
  seo: {
    title: "Atakum Pilavhanı — Samsun'un Tereyağlı Pilavı",
    description:
      "Atakum, Samsun'da pilav üstü tavuk, nohutlu pilav ve etli pilav. Menüyü inceleyin, WhatsApp'tan sipariş verin veya hemen arayın.",
  },

  // ── Couleurs (oklch) ──────────────────────────────────────────────────────
  theme: {
    background: "oklch(0.17 0.008 60)", // noir charbon
    foreground: "oklch(0.95 0.02 85)", // crème
    primary: "oklch(0.78 0.14 75)", // doré / ambre
    accent: "oklch(0.62 0.13 50)", // cuivre
    card: "oklch(0.21 0.01 60)",
  },
  hero3d: {
    grainColor: "#f6ead0",
    glowColor: "#e7a84b",
  },

  // ── Contact ───────────────────────────────────────────────────────────────
  phone: { display: "0 (5XX) XXX XX XX", tel: "+905000000000" }, // À REMPLACER
  whatsapp: "905000000000", // À REMPLACER — format international sans "+"
  address: {
    line1: "Atakum Mahallesi", // À REMPLACER — adresse exacte
    line2: "Atakum / Samsun",
  },
  location: {
    lat: 41.3377849,
    lng: 36.267731,
    mapsUrl:
      "https://www.google.com/maps/place/Atakum+Pilavhan%C4%B1/@41.3377849,36.2651561,17z/data=!3m1!4b1!4m6!3m5!1s0x408879977b372ffb:0xed1f44809c7cc0b9!8m2!3d41.3377849!4d36.267731!16s%2Fg%2F11j7h7jfmm",
  },

  // Index 0 = Pazartesi … 6 = Pazar.  À REMPLACER
  hours: [
    { day: "Pazartesi", open: "10:30", close: "21:00" },
    { day: "Salı", open: "10:30", close: "21:00" },
    { day: "Çarşamba", open: "10:30", close: "21:00" },
    { day: "Perşembe", open: "10:30", close: "21:00" },
    { day: "Cuma", open: "10:30", close: "21:00" },
    { day: "Cumartesi", open: "11:00", close: "22:00" },
    { day: "Pazar", open: "11:00", close: "20:00" },
  ] satisfies OpeningHours[],

  social: [
    { label: "Instagram", url: "https://instagram.com/" }, // À REMPLACER
    { label: "Facebook", url: "https://facebook.com/" }, // À REMPLACER
    { label: "Google", url: "https://www.google.com/maps/place/Atakum+Pilavhan%C4%B1/" },
  ],

  // ── Bandeau d'annonce / kampanya ──────────────────────────────────────────
  announcements: [
    "Bugüne özel: Pilav üstü tavuk + ayran 200 ₺", // À REMPLACER
    "Her gün taze kazan — sabah 10:30'dan itibaren",
    "WhatsApp'tan sipariş verin, sıcak sıcak hazır olsun",
  ],

  // ── Avis Google ── À REMPLACER par les vrais avis ─────────────────────────
  reviews: {
    rating: 4.8,
    count: 320,
    items: [
      {
        author: "Elif K.",
        rating: 5,
        text: "Pilavı tane tane, tavuğu bol. Samsun'da yediğim en iyi pilav üstü tavuk, fiyatı da çok uygun.",
        date: "2 hafta önce",
      },
      {
        author: "Mert A.",
        rating: 5,
        text: "Öğle arasında hızlıca yemek için mükemmel. Nohutlu pilav tam ev tadında, ayranı da köpüklü.",
        date: "1 ay önce",
      },
      {
        author: "Zeynep D.",
        rating: 5,
        text: "Temiz, güler yüzlü ve hızlı. WhatsApp'tan sipariş verdim, 10 dakikada hazırdı.",
        date: "1 ay önce",
      },
    ],
  },

  // ── Galerie ───────────────────────────────────────────────────────────────
  gallery: [
    { src: "/images/kazan.webp", alt: "Bakır kazandan servis edilen sıcak pilav" },
    { src: "/images/hero.webp", alt: "Bakır kapta tavuklu pilav" },
    { src: "/images/salon.webp", alt: "Atakum Pilavhanı salonu" },
    { src: "/images/etli.webp", alt: "Tereyağlı etli pilav" },
    { src: "/images/nohutlu.webp", alt: "Nohutlu pilav" },
    { src: "/images/sutlac.webp", alt: "Fırın sütlaç" },
  ],

  heroImage: "/images/hero.webp",

  // ── Menu ── Plats et prix d'exemple : À REMPLACER ─────────────────────────
  menu: [
    {
      id: "pilavlar",
      name: "Pilavlar",
      items: [
        {
          id: "tavuklu-pilav",
          name: "Pilav Üstü Tavuk",
          description: "Tereyağlı pirinç pilavı üzerine bol didiklenmiş haşlanmış tavuk, karabiber.",
          price: 180, // À REMPLACER
          photo: "/images/tavuklu.webp",
          tag: "En çok sevilen",
        },
        {
          id: "nohutlu-pilav",
          name: "Nohutlu Pilav",
          description: "Ev usulü haşlanmış nohut ile tane tane pilav. Sade ve doyurucu.",
          price: 140, // À REMPLACER
          photo: "/images/nohutlu.webp",
        },
        {
          id: "etli-pilav",
          name: "Etli Pilav",
          description: "Saatlerce pişmiş yumuşak dana kuşbaşı, tereyağı ve pilav.",
          price: 260, // À REMPLACER
          photo: "/images/etli.webp",
          tag: "Şefin önerisi",
        },
        {
          id: "tavuk-nohut-pilav",
          name: "Tavuklu Nohutlu Pilav",
          description: "İkisi bir arada: bol tavuk, bol nohut, tereyağlı pilav.",
          price: 200, // À REMPLACER
          photo: "/images/hero.webp",
        },
      ],
    },
    {
      id: "tencere",
      name: "Tencere Yemekleri",
      items: [
        {
          id: "kuru-fasulye-pilav",
          name: "Kuru Fasulye & Pilav",
          description: "Domates soslu etli kuru fasulye, yanında tereyağlı pilav.",
          price: 220, // À REMPLACER
          photo: "/images/fasulye.webp",
        },
      ],
    },
    {
      id: "icecekler",
      name: "İçecekler",
      items: [
        {
          id: "ayran",
          name: "Köpüklü Ayran",
          description: "Bakır bardakta soğuk, köpüklü ayran.",
          price: 35, // À REMPLACER
          photo: "/images/ayran.webp",
        },
        {
          id: "tursu-suyu",
          name: "Turşu & Turşu Suyu",
          description: "Ev yapımı karışık turşu, acılı ya da acısız.",
          price: 40, // À REMPLACER
          photo: "/images/ayran.webp",
        },
      ],
    },
    {
      id: "tatlilar",
      name: "Tatlılar",
      items: [
        {
          id: "sutlac",
          name: "Fırın Sütlaç",
          description: "Toprak kapta, üstü kızarmış fırın sütlaç ve tarçın.",
          price: 90, // À REMPLACER
          photo: "/images/sutlac.webp",
        },
      ],
    },
  ] satisfies MenuCategory[],

  // ── Textes de l'interface (turc) ──────────────────────────────────────────
  ui: {
    call: "Ara",
    whatsapp: "WhatsApp",
    directions: "Yol tarifi",
    seeMenu: "Menüyü gör",
    menuTitle: "Menü",
    menuSubtitle: "Her gün taze pişen kazanlarımızdan",
    add: "Ekle",
    added: "Eklendi",
    orderTitle: "WhatsApp ile sipariş",
    orderSubtitle: "Seçin, sepete ekleyin, tek dokunuşla gönderin.",
    cart: "Sepetim",
    emptyCart: "Sepetiniz boş. Menüden lezzetinizi seçin.",
    total: "Toplam",
    namePlaceholder: "Adınız",
    notePlaceholder: "Adres veya not (paket / gel-al)",
    sendOrder: "Siparişi WhatsApp'tan gönder",
    clear: "Temizle",
    galleryTitle: "Galeri",
    gallerySubtitle: "Kazanın başından salona",
    reviewsTitle: "Misafirlerimiz ne diyor?",
    reviewsOn: "Google değerlendirmesi",
    visitTitle: "Bizi ziyaret edin",
    hoursTitle: "Çalışma saatleri",
    openNow: "Şu an açık",
    closedNow: "Şu an kapalı",
    closed: "Kapalı",
    today: "Bugün",
    rights: "Tüm hakları saklıdır.",
    whatsappGreeting: "Merhaba, sipariş vermek istiyorum:",
    whatsappName: "Ad",
    whatsappNote: "Not",
    whatsappGeneric: "Merhaba, bilgi almak istiyorum.",
    nav: { menu: "Menü", order: "Sipariş", gallery: "Galeri", reviews: "Yorumlar", visit: "İletişim" },
  },
};

export type SiteConfig = typeof config;
