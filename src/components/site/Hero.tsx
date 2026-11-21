import { lazy, Suspense, useEffect, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { ChevronDown, Phone, Star } from "lucide-react";
import { config } from "@/config";
import { ActionLink } from "./ActionButton";
import { AnimatedTitle } from "./AnimatedTitle";
import { WhatsAppIcon } from "./icons";
import { whatsappLink } from "@/lib/order";

const Hero3D = lazy(() => import("./Hero3D"));

/** 3D only on capable devices, after the page is idle; static photo otherwise. */
function useCan3D() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const weak = (nav.hardwareConcurrency ?? 4) < 4 || (nav.deviceMemory ?? 4) < 3 || nav.connection?.saveData;
    let webgl = false;
    try {
      webgl = !!document.createElement("canvas").getContext("webgl2");
    } catch {
      webgl = false;
    }
    if (reduce || weak || !webgl) return;
    // Wait for load + idle so the 3D never competes with the first paint
    const id = window.setTimeout(() => setOk(true), 900);
    return () => window.clearTimeout(id);
  }, []);
  return ok;
}

export function Hero() {
  const can3D = useCan3D();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const imgY = useTransform(scrollY, [0, 800], [0, reduce ? 0 : 160]);
  const imgScale = useTransform(scrollY, [0, 800], [1.08, reduce ? 1.08 : 1.25]);
  const contentY = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -80]);
  const contentOpacity = useTransform(scrollY, [0, 500], [1, 0.2]);
  const waUrl = whatsappLink(config.whatsapp, config.ui.whatsappGeneric);

  return (
    <section id="top" className="grain-overlay relative isolate flex min-h-[100svh] items-end overflow-hidden pb-28 md:items-center md:pb-0">
      <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0 -z-20">
        <img
          src={config.heroImage}
          alt=""
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-center opacity-70 md:object-[70%_50%]"
        />
      </motion.div>
      <div className="bg-hero-vignette absolute inset-0 -z-10" />
      <div className="bg-fade-up absolute inset-x-0 bottom-0 -z-10 h-2/3" />

      {can3D && (
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <Suspense fallback={null}>
            <motion.div className="h-full w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.6 }}>
              <Hero3D />
            </motion.div>
          </Suspense>
        </div>
      )}

      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="mx-auto w-full max-w-6xl px-5 pt-32 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background/40 px-4 py-2 text-sm backdrop-blur-md"
        >
          <span className="flex text-primary">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-current" />
            ))}
          </span>
          <span className="font-semibold">{config.reviews.rating.toFixed(1)}</span>
          <span className="text-muted-foreground">· {config.address.line2}</span>
        </motion.div>

        <AnimatedTitle
          as="h1"
          immediate
          delay={0.3}
          text={config.name}
          className="max-w-4xl text-[clamp(3rem,11vw,8.5rem)] font-semibold leading-[0.9] tracking-tight [perspective:600px]"
        />

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 max-w-xl font-display text-2xl italic text-gold md:text-3xl"
        >
          {config.slogan}
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.9 }}
          className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg"
        >
          {config.intro}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="mt-9 flex flex-wrap gap-3"
        >
          <ActionLink href={`tel:${config.phone.tel}`} size="lg" variant="gold" data-cursor="hover">
            <Phone className="h-5 w-5" /> {config.ui.call}
          </ActionLink>
          <ActionLink href={waUrl} target="_blank" rel="noopener" size="lg" variant="whatsapp">
            <WhatsAppIcon /> {config.ui.whatsapp}
          </ActionLink>
          <ActionLink href="#menu" size="lg" variant="glass">
            {config.ui.seeMenu}
          </ActionLink>
        </motion.div>
      </motion.div>

      <motion.a
        href="#menu"
        aria-label={config.ui.seeMenu}
        className="absolute bottom-28 left-1/2 hidden -translate-x-1/2 text-muted-foreground md:block md:bottom-10"
        animate={reduce ? { y: 0 } : { y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2.2 }}
      >
        <ChevronDown className="h-7 w-7" />
      </motion.a>
    </section>
  );
}
