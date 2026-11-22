import type { SiteConfig } from "@/config";
import { formatPrice } from "./order";

const SCHEMA_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** schema.org Restaurant data (menu, prices, hours, location) for Google and AI assistants. */
export function restaurantJsonLd(c: SiteConfig) {
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: c.name,
    description: c.seo.description,
    slogan: c.slogan,
    servesCuisine: c.seo.cuisine,
    priceRange: c.seo.priceRange,
    telephone: c.phone.tel,
    acceptsReservations: false,
    address: {
      "@type": "PostalAddress",
      streetAddress: c.address.line1,
      addressLocality: "Atakum",
      addressRegion: "Samsun",
      addressCountry: "TR",
    },
    geo: { "@type": "GeoCoordinates", latitude: c.location.lat, longitude: c.location.lng },
    hasMap: c.location.mapsUrl,
    openingHoursSpecification: c.hours.flatMap((h, i) =>
      h.open && h.close ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: SCHEMA_DAYS[i], opens: h.open, closes: h.close }] : [],
    ),
    hasMenu: {
      "@type": "Menu",
      inLanguage: "tr",
      hasMenuSection: c.menu.map((cat) => ({
        "@type": "MenuSection",
        name: cat.name,
        hasMenuItem: cat.items.map((it) => ({
          "@type": "MenuItem",
          name: it.name,
          description: it.description,
          offers: { "@type": "Offer", price: it.price, priceCurrency: "TRY" },
        })),
      })),
    },
    sameAs: c.social.map((s) => s.url).filter((u) => !/^https:\/\/(instagram|facebook)\.com\/$/.test(u)),
  };
}

/** Plain-text summary served at /llms.txt so AI assistants can quote accurate facts. */
export function llmsTxt(c: SiteConfig): string {
  const hours = c.hours.map((h) => `- ${h.day}: ${h.open && h.close ? `${h.open}–${h.close}` : c.ui.closed}`).join("\n");
  const menu = c.menu
    .map((cat) => `### ${cat.name}\n` + cat.items.map((it) => `- ${it.name} — ${formatPrice(it.price, c.currency)}: ${it.description}`).join("\n"))
    .join("\n\n");
  return `# ${c.name}

> ${c.seo.description}

## Bilgiler
- Adres: ${c.address.line1}, ${c.address.line2}
- Konum: ${c.location.lat}, ${c.location.lng} — ${c.location.mapsUrl}
- Telefon: ${c.phone.display}
- WhatsApp sipariş: https://wa.me/${c.whatsapp.replace(/\D/g, "")}

## Çalışma saatleri
${hours}

## Menü ve fiyatlar
${menu}
`;
}
