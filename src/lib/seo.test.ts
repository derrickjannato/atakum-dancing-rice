import { describe, expect, it } from "vitest";
import { config } from "@/config";
import { llmsTxt, restaurantJsonLd } from "./seo";

describe("search & AI data", () => {
  it("exposes every menu category and price in the Restaurant data", () => {
    const ld = restaurantJsonLd(config);
    expect(ld.hasMenu.hasMenuSection).toHaveLength(config.menu.length);
    const sade = ld.hasMenu.hasMenuSection.find((s) => s.name === "Çorbalar")?.hasMenuItem.find((i) => i.name === "Mercimek Çorbası");
    expect(sade?.offers.price).toBe(70);
    expect(sade?.offers.priceCurrency).toBe("TRY");
  });

  it("publishes opening hours for each open day", () => {
    const ld = restaurantJsonLd(config);
    expect(ld.openingHoursSpecification[0]).toMatchObject({ dayOfWeek: "Monday", opens: "10:30", closes: "21:00" });
  });

  it("does not list placeholder social links", () => {
    expect(restaurantJsonLd(config).sameAs).not.toContain("https://instagram.com/");
  });

  it("writes the menu with prices into llms.txt", () => {
    const txt = llmsTxt(config);
    expect(txt).toContain("# Atakum Pilavhanı");
    expect(txt).toContain("- Mercimek Çorbası — 70 ₺");
    expect(txt).toContain("- Künefe — 140 ₺");
  });
});
