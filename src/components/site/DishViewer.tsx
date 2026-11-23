import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Plus, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { config, type MenuItem } from "@/config";
import { formatPrice } from "@/lib/order";
import { useCart } from "./cart";

/** Plein écran : la photo flotte en 3D, suit le doigt / la souris et oscille doucement au repos. */
export function DishViewer({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const { add } = useCart();
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastMove = useRef(0);
  const closeFn = useRef(onClose);
  closeFn.current = onClose;

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 120, damping: 16, mass: 0.6 };
  const rx = useSpring(useTransform(py, [0, 1], [16, -16]), spring);
  const ry = useSpring(useTransform(px, [0, 1], [-22, 22]), spring);
  const shineX = useTransform(px, (v) => `${v * 100}%`);
  const shineY = useTransform(py, (v) => `${v * 100}%`);
  const shine = useTransform([shineX, shineY], ([x, y]) => `radial-gradient(600px circle at ${x} ${y}, oklch(1 0 0 / 0.35), transparent 55%)`);
  const shadowX = useTransform(ry, (v) => v * -2.2);
  const shadowScale = useTransform(rx, (v) => 1 - Math.abs(v) / 80);

  // Oscillation douce quand personne ne touche la photo
  useAnimationFrame((t) => {
    if (reduce || performance.now() - lastMove.current < 1800) return;
    px.set(0.5 + 0.28 * Math.sin(t / 1500));
    py.set(0.5 + 0.18 * Math.cos(t / 1900));
  });

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeFn.current();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const onMove = (e: React.PointerEvent) => {
    if (reduce) return;
    lastMove.current = performance.now();
    px.set(Math.min(1, Math.max(0, e.clientX / window.innerWidth)));
    py.set(Math.min(1, Math.max(0, e.clientY / window.innerHeight)));
  };

  if (!item.photo) return null;

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
      className="fixed inset-0 z-[80] flex flex-col bg-overlay backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onPointerMove={onMove}
      onPointerDown={onMove}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex justify-end p-4">
        <button ref={closeRef} onClick={onClose} aria-label={config.ui.closePhoto} className="grid h-12 w-12 place-items-center rounded-full bg-foreground/10 hover:bg-foreground/20">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex flex-1 touch-none items-center justify-center px-5 [perspective:1200px]" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <motion.div
          className="relative w-full max-w-2xl"
          style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotateY: -60, rotateX: 25, z: -300 }}
          animate={{ opacity: 1, scale: 1, z: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7, z: -300 }}
          transition={{ type: "spring", stiffness: 140, damping: 18 }}
        >
          {/* ombre portée qui glisse sous la photo */}
          <motion.div
            aria-hidden="true"
            className="absolute inset-x-[10%] -bottom-10 h-10 rounded-[50%] bg-foreground/25 blur-2xl"
            style={{ x: shadowX, scale: shadowScale, translateZ: -80 }}
          />
          <div className="relative overflow-hidden rounded-3xl border border-primary/30 shadow-card" style={{ transformStyle: "preserve-3d" }}>
            <img src={item.photo} alt={item.name} className="aspect-[4/3] w-full select-none object-cover" draggable={false} />
            <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: shine }} />
          </div>
          {/* plaque nom + prix en relief */}
          <div className="absolute -bottom-6 left-1/2 w-[88%] -translate-x-1/2" style={{ transform: "translateX(-50%) translateZ(70px)" }}>
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-primary/40 bg-card/95 px-4 py-3 shadow-glow backdrop-blur-md">
              <div className="min-w-0">
                <p className="truncate font-display text-xl font-semibold leading-tight md:text-2xl">{item.name}</p>
                <p className="font-display text-lg font-semibold text-gold-deep">{formatPrice(item.price, config.currency)}</p>
              </div>
              <button
                onClick={() => {
                  add(item);
                  navigator.vibrate?.(12);
                }}
                className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-gold px-5 font-semibold text-primary-foreground shadow-glow btn-shine"
              >
                <Plus className="h-4 w-4" /> {config.ui.add}
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      <p className="mx-auto max-w-xl px-6 pb-8 pt-12 text-center text-muted-foreground">{item.description}</p>
    </motion.div>,
    document.body,
  );
}
