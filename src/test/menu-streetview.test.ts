import { describe, expect, it } from "vitest";
import { config } from "@/config";
import { streetViewEmbedUrl } from "@/components/site/StreetView";
import { cartTotal } from "@/lib/order";

const priceOf = (name: string) => config.menu.flatMap((c) => c.items).find((i) => i.name === name)?.price;

describe("demo menu", () => {
  it("has no Pilavlar / Pilav Üstü section, Yemekler first", () => {
    expect(config.menu.map((c) => c.name)).toEqual(["Yemekler", "Çorbalar", "Yan Ürünler", "Tatlılar", "İçecekler"]);
  });

  it("shows the restaurant's own photos in Yemekler", () => {
    const yemekler = config.menu.find((c) => c.id === "yemekler")!;
    expect(yemekler.items.length).toBeGreaterThanOrEqual(9);
    expect(yemekler.items.every((i) => i.photo?.startsWith("/images/"))).toBe(true);
  });

  it("leaves no dish without a photo in any section", () => {
    const missing = config.menu.flatMap((c) => c.items).filter((i) => !i.photo).map((i) => i.name);
    expect(missing).toEqual([]);
  });

  it("gives every drink a photo, including ayran, su, Coca-Cola and Fanta", () => {
    const drinks = config.menu.find((c) => c.id === "icecekler")!.items;
    for (const name of ["Ayran", "Su", "Coca-Cola", "Fanta"]) expect(drinks.some((d) => d.name === name)).toBe(true);
    expect(drinks.filter((d) => !d.photo)).toEqual([]);
  });

  it("uses the requested sample prices", () => {
        expect(priceOf("Karışık Tabak")).toBe(230);
    expect(priceOf("Künefe")).toBe(140);
    expect(priceOf("Su")).toBe(15);
    expect(priceOf("Türk Kahvesi")).toBe(55);
  });

  it("gives every dish a unique id so the WhatsApp cart works across categories", () => {
    const ids = config.menu.flatMap((c) => c.items.map((i) => i.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("totals a cart mixing categories", () => {
    const all = config.menu.flatMap((c) => c.items);
    const pick = (id: string) => all.find((i) => i.id === id)!;
    expect(cartTotal([{ item: pick("tavuk-sote-menu"), qty: 1 }, { item: pick("mercimek"), qty: 2 }, { item: pick("cay"), qty: 3 }])).toBe(220 + 140 + 60);
  });
});

describe("street view", () => {
  it("builds the Embed API streetview URL from config", () => {
    const url = streetViewEmbedUrl("TESTKEY", config.streetView);
    expect(url.startsWith("https://www.google.com/maps/embed/v1/streetview?")).toBe(true);
    expect(url).toContain("pano=cRd9SzJ0jH0u7xqz_a5g0g");
    expect(url).toContain("heading=184.85");
    expect(url).toContain("pitch=9.73");
    expect(url).toContain("fov=90");
  });
});
