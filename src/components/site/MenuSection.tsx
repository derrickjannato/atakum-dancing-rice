import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { config } from "@/config";
import { cn } from "@/lib/utils";
import { AnimatedTitle, Reveal, SectionEyebrow } from "./AnimatedTitle";
import { DishCard } from "./DishCard";

export function MenuSection() {
  const [active, setActive] = useState(config.menu[0]?.id ?? "");
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id.replace("cat-", ""));
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    config.menu.forEach((c) => {
      const el = document.getElementById(`cat-${c.id}`);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    // Scroll only the chip row horizontally; never move the page
    const nav = navRef.current;
    const chip = nav?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (nav && chip) nav.scrollTo({ left: chip.offsetLeft - nav.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [active]);

  return (
    <section id="menu" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <SectionEyebrow>{config.ui.menuSubtitle}</SectionEyebrow>
        <AnimatedTitle text={config.ui.menuTitle} className="text-6xl font-semibold md:text-8xl" />
      </div>

      <div className="sticky top-[4.5rem] z-30 mt-10 border-y border-border bg-background/80 backdrop-blur-xl">
        <div ref={navRef} className="no-scrollbar mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3 md:px-10">
          {config.menu.map((c) => (
            <a
              key={c.id}
              href={`#cat-${c.id}`}
              data-cat={c.id}
              className={cn(
                "relative flex h-11 shrink-0 items-center rounded-full px-5 text-sm font-semibold transition-colors",
                active === c.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active === c.id && <motion.span layoutId="cat-pill" className="absolute inset-0 -z-0 rounded-full bg-gold" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
              <span className="relative">{c.name}</span>
            </a>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-5 md:px-10">
        {config.menu.map((cat) => (
          <div key={cat.id} id={`cat-${cat.id}`} className="pt-14">
            <Reveal>
              <div className="mb-7 flex items-baseline justify-between gap-4 border-b border-border pb-4">
                <h3 className="font-display text-3xl font-semibold italic text-gold md:text-4xl">{cat.name}</h3>
                <span className="text-sm text-muted-foreground">{cat.items.length}</span>
              </div>
            </Reveal>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {cat.items.map((item, i) => (
                <DishCard key={item.id} item={item} index={i} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
