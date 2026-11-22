import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { Phone, ShoppingBag, X } from "lucide-react";
import { useEffect } from "react";
import { config } from "@/config";
import { formatPrice, whatsappLink } from "@/lib/order";
import { useCart } from "./cart";
import { CartPanel } from "./CartPanel";
import { WhatsAppIcon } from "./icons";

/** Always-visible call / WhatsApp / cart dock + bottom-sheet cart. */
export function ActionDock() {
  const { count, total, open, setOpen } = useCart();
  const drag = useDragControls();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <motion.nav
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, type: "spring", stiffness: 200, damping: 24 }}
          className="pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-full border border-border bg-background/80 p-2 shadow-card backdrop-blur-xl"
          aria-label="Hızlı işlemler"
        >
          <motion.a whileTap={{ scale: 0.92 }} href={`tel:${config.phone.tel}`} className="btn-shine relative flex h-14 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full bg-gold font-semibold text-primary-foreground shadow-glow">
            <Phone className="h-5 w-5" /> {config.ui.call}
          </motion.a>
          <motion.a
            whileTap={{ scale: 0.92 }}
            href={whatsappLink(config.whatsapp, config.ui.whatsappGeneric)}
            target="_blank"
            rel="noopener"
            className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full bg-whatsapp font-semibold text-whatsapp-foreground"
          >
            <WhatsAppIcon /> {config.ui.whatsapp}
          </motion.a>
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => setOpen(true)}
            aria-label={`${config.ui.cart} (${count})`}
            className="relative flex h-14 min-w-14 items-center justify-center gap-2 rounded-full border border-border px-4 font-semibold"
          >
            <ShoppingBag className="h-5 w-5" />
            <AnimatePresence>
              {count > 0 && (
                <motion.span initial={{ width: 0, opacity: 0 }} animate={{ width: "auto", opacity: 1 }} exit={{ width: 0, opacity: 0 }} className="overflow-hidden whitespace-nowrap text-sm tabular-nums">
                  {formatPrice(total, config.currency)}
                </motion.span>
              )}
            </AnimatePresence>
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0.2 }}
                  animate={{ scale: [1.5, 1] }}
                  className="absolute -right-1 -top-1 grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground"
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </motion.nav>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-overlay backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={config.ui.cart}
              className="fixed inset-x-0 bottom-0 z-[61] mx-auto max-h-[88svh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] border border-border bg-card p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-card"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
              drag="y"
              dragControls={drag}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => info.offset.y > 120 && setOpen(false)}
            >
              <div onPointerDown={(e) => drag.start(e)} className="-mx-6 -mt-3 mb-2 flex touch-none cursor-grab justify-center py-3">
                <div className="h-1.5 w-12 rounded-full bg-foreground/20" />
              </div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display text-3xl font-semibold">{config.ui.cart}</h2>
                <button onClick={() => setOpen(false)} aria-label="Kapat" className="grid h-12 w-12 place-items-center rounded-full hover:bg-foreground/10">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div onClick={(e) => (e.target as HTMLElement).closest('a[href="#menu"]') && setOpen(false)}>
                <CartPanel />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
