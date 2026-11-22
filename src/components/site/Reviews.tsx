import { motion, useReducedMotion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { config } from "@/config";
import { AnimatedTitle, Reveal, SectionEyebrow } from "./AnimatedTitle";

function Stars({ value, className = "h-4 w-4" }: { value: number; className?: string }) {
  return (
    <span className="flex gap-0.5 text-primary" aria-label={`${value} / 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`${className} ${i < Math.round(value) ? "fill-current" : "opacity-30"}`} />
      ))}
    </span>
  );
}

export function Reviews() {
  const { rating, count, items } = config.reviews;
  const reduce = useReducedMotion();
  return (
    <section id="yorumlar" className="relative overflow-hidden border-y border-border bg-surface py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionEyebrow>{config.ui.reviewsOn}</SectionEyebrow>
            <AnimatedTitle text={config.ui.reviewsTitle} className="max-w-2xl text-5xl font-semibold leading-[0.95] md:text-7xl" />
          </div>
          <Reveal>
            <div className="flex items-center gap-5">
              <span className="font-display text-7xl font-semibold text-gold md:text-8xl">{rating.toFixed(1)}</span>
              <div>
                <Stars value={rating} className="h-5 w-5" />
                <p className="mt-1 text-sm text-muted-foreground">{count}+ {config.ui.reviewsOn}</p>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {items.map((r, i) => (
            <motion.figure
              key={r.author}
              initial={reduce ? false : { opacity: 0, y: 40, rotate: i === 1 ? 0 : i === 0 ? -2 : 2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.8, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6 }}
              className="relative flex flex-col rounded-3xl border border-border bg-background/60 p-7"
            >
              <Quote className="absolute right-6 top-6 h-10 w-10 text-primary/20" />
              <Stars value={r.rating} />
              <blockquote className="mt-5 flex-1 font-display text-xl leading-snug">“{r.text}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-gold font-semibold text-primary-foreground">{r.author.charAt(0)}</span>
                <span>
                  <span className="block font-semibold">{r.author}</span>
                  <span className="text-sm text-muted-foreground">{r.date}</span>
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
