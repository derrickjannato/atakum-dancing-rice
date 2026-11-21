import { describe, expect, it } from "vitest";
import { buildOrderMessage, cartTotal, formatPrice, isOpenAt, whatsappLink } from "./order";

const lines = [
  { item: { id: "a", name: "Pilav Üstü Tavuk", price: 180 }, qty: 2 },
  { item: { id: "b", name: "Ayran", price: 35 }, qty: 1 },
];
const labels = { greeting: "Merhaba", total: "Toplam", name: "Ad", note: "Not" };

describe("order", () => {
  it("sums the cart total from price × quantity", () => {
    expect(cartTotal(lines)).toBe(395);
  });

  it("formats prices with Turkish thousands separator", () => {
    expect(formatPrice(1250)).toBe("1.250 ₺");
  });

  it("writes every line and the total into the WhatsApp message", () => {
    const msg = buildOrderMessage(lines, labels, { name: "Elif" });
    expect(msg).toContain("2 x Pilav Üstü Tavuk — 360 ₺");
    expect(msg).toContain("1 x Ayran — 35 ₺");
    expect(msg).toContain("Toplam: 395 ₺");
    expect(msg).toContain("Ad: Elif");
  });

  it("builds a wa.me link with the encoded message", () => {
    expect(whatsappLink("+90 500 000 00 00", "a b")).toBe("https://wa.me/905000000000?text=a%20b");
  });

  it("knows when the restaurant is open", () => {
    const hours = Array.from({ length: 7 }, () => ({ day: "x", open: "10:30", close: "21:00" }));
    expect(isOpenAt(hours, new Date(2026, 10, 23, 12, 0))).toBe(true);
    expect(isOpenAt(hours, new Date(2026, 10, 23, 21, 0))).toBe(false);
    expect(isOpenAt(hours, new Date(2026, 10, 23, 10, 0))).toBe(false);
  });
});
