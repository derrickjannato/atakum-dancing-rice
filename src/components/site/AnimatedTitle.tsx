import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

type Props = { text: string; className?: string; as?: "h1" | "h2" | "h3"; delay?: number; immediate?: boolean };

/** Letter-by-letter reveal. Text stays readable for screen readers via aria-label. */
export function AnimatedTitle({ text, className, as = "h2", delay = 0, immediate = false }: Props) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const words = text.split(" ");
  let index = 0;
  const trigger = immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, amount: 0.6 } };

  return (
    <Tag aria-label={text} initial={reduce ? "show" : "hidden"} {...trigger} className={cn("font-display", className)}>
      {words.map((word, wi) => (
        <span key={wi} aria-hidden="true" className="inline-block whitespace-nowrap">
          {Array.from(word).map((ch) => {
            const i = index++;
            return (
              <motion.span
                key={i}
                className="inline-block"
                variants={{
                  hidden: { opacity: 0, y: "0.6em", rotateX: -70, filter: "blur(6px)" },
                  show: {
                    opacity: 1,
                    y: 0,
                    rotateX: 0,
                    filter: "blur(0px)",
                    transition: { delay: delay + i * 0.035, duration: 0.7, ease: [0.22, 1, 0.36, 1] },
                  },
                }}
              >
                {ch}
              </motion.span>
            );
          })}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  );
}

export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-gold-deep">
      <span className="h-px w-8 bg-primary/60" />
      {children}
    </p>
  );
}
