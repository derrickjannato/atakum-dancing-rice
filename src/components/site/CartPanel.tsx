import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useState } from "react";
import { config } from "@/config";
import { buildOrderMessage, formatPrice, whatsappLink } from "@/lib/order";
import { useCart } from "./cart";
import { WhatsAppIcon } from "./icons";

export function CartPanel() {
  const { lines, total, add, dec, clear } = useCart();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const ui = config.ui;

  const message = buildOrderMessage(lines, { greeting: ui.whatsappGreeting, total: ui.total, name: ui.whatsappName, note: ui.whatsappNote }, { name, note }, config.currency);
  const findItem = (id: string) => config.menu.flatMap((c) => c.items).find((i) => i.id === id);

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-10 text-center text-muted-foreground">
        <div className="grid h-16 w-16 place-items-center rounded-full border border-border">
          <ShoppingBag className="h-7 w-7 text-gold-deep" />
        </div>
        <p className="max-w-xs">{ui.emptyCart}</p>
        <a href="#menu" className="font-semibold text-gold-deep underline-offset-4 hover:underline">
          {ui.seeMenu}
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <ul className="flex flex-col divide-y divide-border">
        <AnimatePresence initial={false}>
          {lines.map((l) => {
            const full = findItem(l.item.id);
            return (
              <motion.li
                key={l.item.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-3 overflow-hidden py-3"
              >
                {full && <img src={full.photo} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl object-cover" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{l.item.name}</p>
                  <p className="text-sm text-muted-foreground tabular-nums">{formatPrice(l.item.price * l.qty, config.currency)}</p>
                </div>
                <div className="flex items-center gap-1 rounded-full border border-border p-1">
                  <motion.button whileTap={{ scale: 0.85 }} onClick={() => dec(l.item.id)} aria-label={`${l.item.name} azalt`} className="grid h-10 w-10 place-items-center rounded-full hover:bg-foreground/10">
                    <Minus className="h-4 w-4" />
                  </motion.button>
                  <span className="w-6 text-center font-semibold tabular-nums">{l.qty}</span>
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => full && add(full)}
                    aria-label={`${l.item.name} artır`}
                    className="grid h-10 w-10 place-items-center rounded-full hover:bg-foreground/10"
                  >
                    <Plus className="h-4 w-4" />
                  </motion.button>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      <div className="grid gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={ui.namePlaceholder}
          className="h-12 rounded-2xl border border-input bg-background/60 px-4 outline-none transition focus:border-primary"
        />
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={ui.notePlaceholder}
          rows={2}
          className="resize-none rounded-2xl border border-input bg-background/60 px-4 py-3 outline-none transition focus:border-primary"
        />
      </div>

      <div className="flex items-end justify-between">
        <button onClick={clear} className="flex h-10 items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <Trash2 className="h-4 w-4" /> {ui.clear}
        </button>
        <div className="text-right">
          <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">{ui.total}</p>
          <motion.p key={total} initial={{ scale: 1.15 }} animate={{ scale: 1 }} className="font-display text-4xl font-semibold text-gold tabular-nums">
            {formatPrice(total, config.currency)}
          </motion.p>
        </div>
      </div>

      <motion.a
        href={whatsappLink(config.whatsapp, message)}
        target="_blank"
        rel="noopener"
        whileTap={{ scale: 0.97 }}
        whileHover={{ y: -2 }}
        className="flex h-14 items-center justify-center gap-2 rounded-full bg-whatsapp text-base font-semibold text-whatsapp-foreground"
      >
        <WhatsAppIcon /> {ui.sendOrder}
      </motion.a>
    </div>
  );
}
