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
  /** Optionnel : sans photo, une image de repli élégante s'affiche */
  photo?: string;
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
    // Mots-clés visés (données Semrush, Turquie) : « atakum pilavhanı », « atakum pilavcı », « pilavhane samsun », « pilav üstü tavuk »
    title: "Atakum Pilavhanı | Pilavcı & Pilav Üstü Tavuk — Atakum, Samsun",
    description:
      "Atakum Pilavhanı: Atakum, Samsun'da tereyağlı pilav, pilav üstü tavuk, nohutlu ve etli pilav. Menü ve fiyatlar, çalışma saatleri, yol tarifi ve WhatsApp'tan hızlı sipariş.",
    cuisine: ["Türk mutfağı", "Pilav", "Ev yemekleri"],
    priceRange: "₺",
  },

  // ── Couleurs ── changer ces valeurs suffit pour adapter le thème ──────────
  colors: {
    primary: "#C9A227", // or principal (boutons, accents)
    accent: "#E8C766", // or clair (fin du dégradé doré)
    background: "#FFFDF7", // fond principal blanc crème
    backgroundAlt: "#FAF6EA", // sections alternées ivoire
    foreground: "#1F1A12", // texte principal anthracite
    muted: "#7A6248", // texte secondaire brun doux
    card: "#FFFFFF", // fond des cartes
  },
  hero3d: {
    grainColor: "#F2D88E", // grains de riz dorés
    glowColor: "#C9A227", // reflet doré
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
    // Photos réelles du restaurant (Google Maps)
    { src: "/images/tavuk-sote-menu.webp", alt: "Tavuk sote, pilav, çorba ve ayran menüsü" },
    { src: "/images/karisik-tabak.webp", alt: "Tavuk, et ve nohutlu karışık pilav tabağı" },
    { src: "/images/tavuk-cokertme.webp", alt: "Çıtır patates üstünde tavuk çökertme" },
    { src: "/images/kremali-tavuk.webp", alt: "Kremalı tavuk ve lavaş" },
    { src: "/images/soya-soslu-tavuk.webp", alt: "Soya soslu tavuk" },
    { src: "/images/ton-balikli-bowl.webp", alt: "Ton balıklı bowl" },
    { src: "/images/izgara-tavuk-menu.webp", alt: "Izgara tavuk göğsü menüsü" },
    { src: "/images/et-sote.webp", alt: "Et sote ve pilav" },
  ],
  heroImage: "/images/hero-light.webp",

  // ── Menu ── örnek / À REMPLACER : plats, descriptions et prix d'exemple pour la démo ──
  // Sans « photo », une image de repli élégante s'affiche automatiquement.
  menu: [
    {
      // Photos réelles du restaurant — noms et prix à vérifier (À REMPLACER)
      id: "yemekler",
      name: "Yemekler",
      items: [
        { id: "tavuk-sote-menu", name: "Tavuk Sote Menü", description: "Tavuk sote, tereyağlı pilav, çorba ve ayran bir arada.", price: 220, photo: "/images/tavuk-sote-menu.webp", tag: "Menü" },
        { id: "tavuk-cokertme", name: "Tavuk Çökertme", description: "Çıtır patates üstünde soslu tavuk, yanında pul biberli yoğurt.", price: 220, photo: "/images/tavuk-cokertme.webp" },
        { id: "kremali-tavuk", name: "Kremalı Tavuk", description: "Kremalı soslu tavuk, çıtır patates ve kızarmış lavaş.", price: 210, photo: "/images/kremali-tavuk.webp" },
        { id: "soya-soslu-tavuk", name: "Soya Soslu Tavuk", description: "Wok usulü soya soslu tavuk, mısır ve domates.", price: 200, photo: "/images/soya-soslu-tavuk.webp" },
        { id: "soslu-tavuk-pilav", name: "Soslu Tavuk Pilav", description: "Mısır ve biberle pişen soslu tavuk, tereyağlı pilav.", price: 190, photo: "/images/soslu-tavuk.webp" },
        { id: "et-sote", name: "Et Sote", description: "Biberle sotelenmiş dana et, pilav ve salatalık.", price: 260, photo: "/images/et-sote.webp" },
        { id: "tavuk-izgara", name: "Tavuk Izgara", description: "Izgara tavuk göğsü ve tereyağlı pilav.", price: 210, photo: "/images/tavuk-izgara.webp" },
        { id: "izgara-tavuk-menu", name: "Izgara Tavuk Menü", description: "Izgara tavuk göğsü, kuskus, patates kızartması ve sarımsaklı ekmek.", price: 240, photo: "/images/izgara-tavuk-menu.webp" },
        { id: "ton-balikli-bowl", name: "Ton Balıklı Bowl", description: "Pilav, ton balığı, mısır, fasulye, havuç ve turşu.", price: 220, photo: "/images/ton-balikli-bowl.webp" },
      ],
    },
    {
      id: "pilavlar",
      name: "Pilavlar",
      items: [
        { id: "sade-pilav", name: "Sade Pilav", description: "Tereyağında kavrulmuş, tane tane pirinç pilavı.", price: 90, photo: "/images/kazan.webp" },
        { id: "nohutlu-pilav", name: "Nohutlu Pilav", description: "Ev usulü haşlanmış nohut ile tereyağlı pilav.", price: 120, photo: "/images/nohutlu.webp" },
        { id: "etli-pilav", name: "Etli Pilav", description: "Saatlerce pişmiş yumuşak dana kuşbaşı ve pilav.", price: 200, photo: "/images/etli.webp", tag: "Şefin önerisi" },
      ],
    },
    {
      id: "pilav-ustu",
      name: "Pilav Üstü",
      items: [
        { id: "pilav-ustu-tavuk", name: "Pilav Üstü Tavuk", description: "Bol didiklenmiş haşlanmış tavuk, karabiber.", price: 170, photo: "/images/tavuklu.webp", tag: "En çok sevilen" },
        { id: "pilav-ustu-doner", name: "Pilav Üstü Döner", description: "İnce kesilmiş et döner, tereyağlı pilav yatağında.", price: 190, photo: "/images/doner.webp" },
        { id: "pilav-ustu-nohut-tavuk", name: "Pilav Üstü Nohut Tavuk", description: "İkisi bir arada: bol tavuk, bol nohut.", price: 180, photo: "/images/hero.webp" },
        { id: "karisik-tabak", name: "Karışık Tabak", description: "Tavuk, et, nohut, pilav ve salata — doyurucu tabak.", price: 230, photo: "/images/karisik-tabak.webp" },
      ],
    },
    {
      id: "corbalar",
      name: "Çorbalar",
      items: [
        { id: "mercimek", name: "Mercimek Çorbası", description: "Kırmızı mercimek, tereyağlı pul biber, limon.", price: 70, photo: "/images/mercimek.webp" },
        { id: "ezogelin", name: "Ezogelin Çorbası", description: "Bulgur, mercimek ve nane ile geleneksel tarif.", price: 75 },
      ],
    },
    {
      id: "yan-urunler",
      name: "Yan Ürünler",
      items: [
        { id: "cacik", name: "Cacık", description: "Süzme yoğurt, salatalık, nane ve zeytinyağı.", price: 50 },
        { id: "kozlenmis-biber", name: "Közlenmiş Biber", description: "Odun ateşinde közlenmiş sivri biber.", price: 45 },
        { id: "tursu", name: "Turşu", description: "Ev yapımı karışık turşu.", price: 35 },
        { id: "mevsim-salata", name: "Mevsim Salata", description: "Taze yeşillik, domates, salatalık, nar ekşisi.", price: 70 },
      ],
    },
    {
      id: "tatlilar",
      name: "Tatlılar",
      items: [
        { id: "sutlac", name: "Sütlaç", description: "Toprak kapta fırın sütlaç ve tarçın.", price: 90, photo: "/images/sutlac.webp" },
        { id: "kazandibi", name: "Kazandibi", description: "Karamelize tabanlı, ipeksi sütlü tatlı.", price: 95 },
        { id: "kunefe", name: "Künefe", description: "Sıcak servis, uzayan peynir ve Antep fıstığı.", price: 140, photo: "/images/kunefe.webp", tag: "Sıcak" },
      ],
    },
    {
      id: "icecekler",
      name: "İçecekler",
      items: [
        { id: "ayran", name: "Ayran", description: "Soğuk, köpüklü ayran — bardakta ya da kapalı kapta.", price: 30, photo: "/images/ayran-bardak.webp" },
        { id: "su", name: "Su", description: "50 cl pet şişe.", price: 15, photo: "/images/su.webp" },
        { id: "coca-cola", name: "Coca-Cola", description: "33 cl kutu, buz gibi.", price: 55, photo: "/images/coca-cola.webp" },
        { id: "fanta", name: "Fanta", description: "Portakallı gazoz, 33 cl kutu.", price: 55, photo: "/images/fanta.webp" },
        { id: "sprite", name: "Sprite", description: "Limon aromalı gazoz, 33 cl kutu.", price: 55, photo: "/images/sprite.webp" },
        { id: "salgam", name: "Şalgam", description: "Acılı ya da acısız, buz gibi.", price: 35, photo: "/images/salgam.webp" },
        { id: "maden-suyu", name: "Maden Suyu", description: "Doğal mineralli soda, 20 cl şişe.", price: 25, photo: "/images/maden-suyu.webp" },
        { id: "limonata", name: "Limonata", description: "Ev yapımı, taze nane ve limonla.", price: 60, photo: "/images/limonata.webp" },
        { id: "cay", name: "Çay", description: "İnce belli bardakta demli çay.", price: 20, photo: "/images/cay.webp" },
        { id: "turk-kahvesi", name: "Türk Kahvesi", description: "Lokum ve su eşliğinde.", price: 55, photo: "/images/turk-kahvesi.webp" },
      ],
    },
  ] satisfies MenuCategory[],

  // ── Street View (Google Maps Embed API, clé : variable VITE_GOOGLE_MAPS_EMBED_KEY) ──
  streetView: {
    panoId: "cRd9SzJ0jH0u7xqz_a5g0g",
    heading: 184.85,
    pitch: 9.73,
    fov: 90,
    lat: 41.3379282,
    lng: 36.2678033,
    shareUrl: "https://maps.app.goo.gl/Nxqon1RVWP7rxpD69", // lien de secours si la clé est absente
  },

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
    viewPhoto: "Fotoğrafı büyüt",
    closePhoto: "Kapat",
    galleryTitle: "Galeri",
    gallerySubtitle: "Kazanın başından salona",
    reviewsTitle: "Misafirlerimiz ne diyor?",
    reviewsOn: "Google değerlendirmesi",
    visitTitle: "Bizi ziyaret edin",
    streetViewEyebrow: "Konum",
    streetViewTitle: "Sokak Görünümü",
    streetViewSubtitle: "Gelmeden önce kapımızı görün: çevirin, yakınlaştırın, sokakta gezinin.",
    streetViewOpen: "Sokak Görünümünü Aç",
    streetViewFrameTitle: "Atakum Pilavhanı sokak görünümü (Google Street View)",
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
