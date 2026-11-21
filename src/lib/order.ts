import type { MenuItem, OpeningHours } from "@/config";

export type CartLine = { item: Pick<MenuItem, "id" | "name" | "price">; qty: number };

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((n, l) => n + l.qty, 0);
}

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.item.price * l.qty, 0);
}

/** 1250 -> "1.250 ₺" (Turkish thousands separator), deterministic on server and client. */
export function formatPrice(value: number, currency = "₺"): string {
  const rounded = Math.round(value * 100) / 100;
  const [int, dec] = rounded.toFixed(2).split(".");
  const grouped = (int ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${grouped}${dec && dec !== "00" ? "," + dec : ""} ${currency}`;
}

export type OrderMessageLabels = {
  greeting: string;
  total: string;
  name: string;
  note: string;
};

export function buildOrderMessage(
  lines: CartLine[],
  labels: OrderMessageLabels,
  extra: { name?: string; note?: string } = {},
  currency = "₺",
): string {
  const rows = lines
    .filter((l) => l.qty > 0)
    .map((l) => `• ${l.qty} x ${l.item.name} — ${formatPrice(l.item.price * l.qty, currency)}`);
  const parts = [labels.greeting, "", ...rows, "", `${labels.total}: ${formatPrice(cartTotal(lines), currency)}`];
  if (extra.name?.trim()) parts.push(`${labels.name}: ${extra.name.trim()}`);
  if (extra.note?.trim()) parts.push(`${labels.note}: ${extra.note.trim()}`);
  return parts.join("\n");
}

export function whatsappLink(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/** Monday-first index (0 = Monday … 6 = Sunday). */
export function mondayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

export function isOpenAt(hours: OpeningHours[], date: Date): boolean {
  const today = hours[mondayIndex(date)];
  if (!today?.open || !today.close) return false;
  const now = date.getHours() * 60 + date.getMinutes();
  const open = toMinutes(today.open);
  const close = toMinutes(today.close);
  if (close <= open) return now >= open || now < close; // past midnight
  return now >= open && now < close;
}
