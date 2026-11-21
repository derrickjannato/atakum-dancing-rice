import { AnimatePresence, motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { config } from "@/config";
import { cn } from "@/lib/utils";
import { AnimatedTitle, SectionEyebrow } from "./AnimatedTitle";

function ParallaxImage({ src, alt, className, onOpen }: { src: string; alt: string; className?: string; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-10%", "10%"]);
  return (
    <motion.button
      ref={ref}
      onClick={onOpen}
      whileTap={{ scale: 0.98 }}
      className={cn("group relative overflow-hidden rounded-3xl bg-card", className)}
      aria-label={alt}
    >
      <motion.img style={{ y, scale: 1.25 }} src={src} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-[filter] duration-700 group-hover:brightness-110" />
      <span className="absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-background/60 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
        <Expand className="h-4 w-4" />
      </span>
    </motion.button>
  );
}

export function Gallery() {
  const imgs = config.gallery;
  const [index, setIndex] = useState<number | null>(null);
  const [dir, setDir] = useState(0);

  const go = useCallback(
    (d: number) => {
      setDir(d);
      setIndex((i) => (i === null ? i : (i + d + imgs.length) % imgs.length));
    },
    [imgs.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [index, go]);

  const layout = ["col-span-2 row-span-2", "", "row-span-2", "", "col-span-2 md:col-span-1", ""];
  const current = index !== null ? imgs[index] : undefined;

  return (
    <section id="galeri" className="py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <SectionEyebrow>{config.ui.gallerySubtitle}</SectionEyebrow>
        <AnimatedTitle text={config.ui.galleryTitle} className="mb-10 text-6xl font-semibold md:text-8xl" />
        <div className="grid auto-rows-[9rem] grid-cols-2 gap-3 md:auto-rows-[13rem] md:grid-cols-4 md:gap-4">
          {imgs.map((img, i) => (
            <ParallaxImage key={img.src + i} src={img.src} alt={img.alt} className={layout[i % layout.length] ?? ""} onOpen={() => setIndex(i)} />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {current && index !== null && (
          <motion.div className="fixed inset-0 z-[70] flex flex-col bg-overlay backdrop-blur-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={config.ui.galleryTitle}>
            <div className="flex items-center justify-between p-4">
              <span className="font-display text-lg tabular-nums text-muted-foreground">
                {index + 1} / {imgs.length}
              </span>
              <button onClick={() => setIndex(null)} aria-label="Kapat" className="grid h-12 w-12 place-items-center rounded-full bg-foreground/10">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative flex-1 overflow-hidden">
              <AnimatePresence initial={false} custom={dir}>
                <motion.img
                  key={index}
                  src={current.src}
                  alt={current.alt}
                  custom={dir}
                  variants={{
                    enter: (d: number) => ({ x: d >= 0 ? "60%" : "-60%", opacity: 0, scale: 0.92 }),
                    center: { x: 0, opacity: 1, scale: 1 },
                    exit: (d: number) => ({ x: d >= 0 ? "-60%" : "60%", opacity: 0, scale: 0.92 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 260, damping: 30 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.7}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -80 || info.velocity.x < -400) go(1);
                    else if (info.offset.x > 80 || info.velocity.x > 400) go(-1);
                  }}
                  className="absolute inset-0 m-auto max-h-full max-w-full touch-pan-y select-none object-contain px-2"
                  draggable={false}
                />
              </AnimatePresence>
              <button onClick={() => go(-1)} aria-label="Önceki" className="absolute left-3 top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full bg-foreground/10 md:grid">
                <ChevronLeft />
              </button>
              <button onClick={() => go(1)} aria-label="Sonraki" className="absolute right-3 top-1/2 hidden h-14 w-14 -translate-y-1/2 place-items-center rounded-full bg-foreground/10 md:grid">
                <ChevronRight />
              </button>
            </div>
            <p className="p-5 pb-8 text-center text-muted-foreground">{current.alt}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
