import { motion, useMotionValue, useSpring, useTransform, AnimatePresence, useReducedMotion } from "framer-motion";
import { Check, Minus, Plus, Rotate3d } from "lucide-react";
import { useRef, useState } from "react";
import { config, type MenuItem } from "@/config";
import { formatPrice } from "@/lib/order";
import { useCart } from "./cart";
import { DishViewer } from "./DishViewer";

export function DishCard({ item, index }: { item: MenuItem; index: number }) {
  const { add, dec, qtyOf } = useCart();
  const qty = qtyOf(item.id);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [viewing, setViewing] = useState(false);

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [8, -8]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(px, [0, 1], [-10, 10]), { stiffness: 200, damping: 18 });
  const glowX = useTransform(px, (v) => `${v * 100}%`);
  const glowY = useTransform(py, (v) => `${v * 100}%`);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const onAdd = () => {
    add(item);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 900);
    navigator.vibrate?.(12);
  };

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 40, rotateX: 18 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="[perspective:1000px]"
    >
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={reset}
        onPointerCancel={reset}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="group relative overflow-hidden rounded-3xl border border-border bg-card shadow-card"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          {item.photo ? (
            <button type="button" onClick={() => setViewing(true)} aria-label={`${item.name} — ${config.ui.viewPhoto}`} className="block h-full w-full cursor-zoom-in">
              <img
                src={item.photo}
                alt={item.name}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-premium)] group-hover:scale-110"
              />
              <span aria-hidden="true" className="absolute bottom-3 left-3 grid h-10 w-10 place-items-center rounded-full bg-card/90 text-gold-deep shadow-card backdrop-blur-md" style={{ transform: "translateZ(40px)" }}>
                <Rotate3d className="h-5 w-5" />
              </span>
            </button>
          ) : (
            <div className="bg-dish-fallback flex h-full w-full items-center justify-center transition-transform duration-[1.2s] ease-[var(--ease-premium)] group-hover:scale-110" role="img" aria-label={item.name}>
              <span className="grid h-24 w-24 place-items-center rounded-full border border-primary/50 bg-card/70 shadow-glow backdrop-blur-sm">
                <span className="font-display text-5xl font-semibold italic text-gold">{item.name.charAt(0)}</span>
              </span>
            </div>
          )}
          {item.tag && (
            <span className="absolute left-4 top-4 rounded-full bg-card/90 px-3 py-1 text-xs font-semibold text-gold-deep shadow-card backdrop-blur-md">
              {item.tag}
            </span>
          )}
          <span className="absolute bottom-3 right-3 rounded-full border border-primary/40 bg-card/90 px-4 py-1 font-display text-xl font-semibold text-gold-deep shadow-card backdrop-blur-md" style={{ transform: "translateZ(40px)" }}>
            {formatPrice(item.price, config.currency)}
          </span>
        </div>
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: useTransform(
              [glowX, glowY],
              ([x, y]) => `radial-gradient(400px circle at ${x} ${y}, color-mix(in oklab, var(--primary) 18%, transparent), transparent 60%)`,
            ),
          }}
        />
        <div className="relative p-5">
          <h3 className="font-display text-2xl font-semibold leading-tight">{item.name}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>

          <div className="mt-5 flex items-center justify-between gap-3">
            <AnimatePresence initial={false}>
              {qty > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex items-center gap-1 rounded-full border border-border p-1"
                >
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => dec(item.id)}
                    aria-label={`${item.name} azalt`}
                    className="grid h-10 w-10 place-items-center rounded-full hover:bg-foreground/10"
                  >
                    <Minus className="h-4 w-4" />
                  </motion.button>
                  <motion.span key={qty} initial={{ scale: 1.6, color: "var(--primary)" }} animate={{ scale: 1, color: "var(--foreground)" }} className="w-6 text-center font-semibold tabular-nums">
                    {qty}
                  </motion.span>
                </motion.div>
              )}
            </AnimatePresence>
            <motion.button
              onClick={onAdd}
              whileTap={{ scale: 0.92 }}
              whileHover={{ y: -2 }}
              className="relative ml-auto flex h-12 min-w-[7.5rem] items-center justify-center gap-2 overflow-hidden rounded-full bg-gold px-5 font-semibold text-primary-foreground shadow-glow btn-shine"
            >
              <AnimatePresence mode="wait" initial={false}>
                {justAdded ? (
                  <motion.span key="ok" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} className="flex items-center gap-2">
                    <Check className="h-4 w-4" /> {config.ui.added}
                  </motion.span>
                ) : (
                  <motion.span key="add" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" /> {config.ui.add}
                  </motion.span>
                )}
              </AnimatePresence>
              {justAdded && (
                <motion.span
                  className="absolute inset-0 rounded-full bg-foreground/30"
                  initial={{ scale: 0, opacity: 0.6 }}
                  animate={{ scale: 2.2, opacity: 0 }}
                  transition={{ duration: 0.6 }}
                />
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>
      <AnimatePresence>{viewing && <DishViewer item={item} onClose={() => setViewing(false)} />}</AnimatePresence>
    </motion.article>
  );
}
