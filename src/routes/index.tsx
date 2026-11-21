import { createFileRoute } from "@tanstack/react-router";
import { config } from "@/config";
import { CartProvider } from "@/components/site/cart";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { Announcement } from "@/components/site/Announcement";
import { MenuSection } from "@/components/site/MenuSection";
import { OrderSection } from "@/components/site/OrderSection";
import { Gallery } from "@/components/site/Gallery";
import { Reviews } from "@/components/site/Reviews";
import { Visit } from "@/components/site/Visit";
import { Footer } from "@/components/site/Footer";
import { ActionDock } from "@/components/site/ActionDock";
import { CustomCursor } from "@/components/site/CustomCursor";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: config.name,
  description: config.seo.description,
  servesCuisine: "Türk Mutfağı",
  telephone: config.phone.tel,
  address: { "@type": "PostalAddress", streetAddress: config.address.line1, addressLocality: config.address.line2, addressCountry: "TR" },
  geo: { "@type": "GeoCoordinates", latitude: config.location.lat, longitude: config.location.lng },
  hasMap: config.location.mapsUrl,
  aggregateRating: { "@type": "AggregateRating", ratingValue: config.reviews.rating, reviewCount: config.reviews.count },
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: config.seo.title },
      { name: "description", content: config.seo.description },
      { property: "og:title", content: config.seo.title },
      { property: "og:description", content: config.seo.description },
      { property: "og:type", content: "restaurant" },
      { property: "og:locale", content: "tr_TR" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: config.seo.title },
      { name: "twitter:description", content: config.seo.description },
    ],
    links: [{ rel: "preload", as: "image", href: config.heroImage, fetchPriority: "high" }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
  }),
  component: Index,
});

function Index() {
  return (
    <CartProvider>
      <Header />
      <main>
        <Hero />
        <Announcement />
        <MenuSection />
        <OrderSection />
        <Gallery />
        <Reviews />
        <Visit />
      </main>
      <Footer />
      <ActionDock />
      <CustomCursor />
    </CartProvider>
  );
}
