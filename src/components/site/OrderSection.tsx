import { config } from "@/config";
import { AnimatedTitle, Reveal, SectionEyebrow } from "./AnimatedTitle";
import { CartPanel } from "./CartPanel";

export function OrderSection() {
  return (
    <section id="siparis" className="relative overflow-hidden border-y border-border bg-surface py-24 md:py-32">
      <div className="absolute -right-40 top-10 -z-10 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-[1fr_1.1fr] md:px-10">
        <div>
          <SectionEyebrow>{config.ui.nav.order}</SectionEyebrow>
          <AnimatedTitle text={config.ui.orderTitle} className="text-5xl font-semibold leading-[0.95] md:text-7xl" />
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">{config.ui.orderSubtitle}</p>
            <ol className="mt-8 grid gap-4">
              {[config.ui.menuTitle, config.ui.cart, config.ui.whatsapp].map((step, i) => (
                <li key={step} className="flex items-center gap-4">
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-primary/40 font-display text-lg text-gold-deep">{i + 1}</span>
                  <span className="font-semibold">{step}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <div className="rounded-[2rem] border border-border bg-card/80 p-6 shadow-card backdrop-blur md:p-8">
            <h3 className="mb-2 font-display text-2xl font-semibold">{config.ui.cart}</h3>
            <CartPanel />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
