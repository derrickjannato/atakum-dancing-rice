import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { config } from "@/config";
import { isOpenAt, mondayIndex } from "@/lib/order";
import { cn } from "@/lib/utils";
import { ActionLink } from "./ActionButton";
import { AnimatedTitle, Reveal, SectionEyebrow } from "./AnimatedTitle";

export function Visit() {
  const { lat, lng } = config.location;
  // Computed after hydration so server and client HTML match
  const [now, setNow] = useState<{ today: number; open: boolean } | null>(null);
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNow({ today: mondayIndex(d), open: isOpenAt(config.hours, d) });
    };
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);

  const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  return (
    <section id="iletisim" className="border-t border-border bg-surface py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <SectionEyebrow>{config.address.line2}</SectionEyebrow>
        <AnimatedTitle text={config.ui.visitTitle} className="mb-12 text-5xl font-semibold leading-[0.95] md:text-7xl" />

        <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <Reveal className="flex flex-col gap-6">
            <div className="rounded-3xl border border-border bg-card p-6 shadow-card md:p-8">
              <div className="mb-5 flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 font-display text-2xl font-semibold">
                  <Clock className="h-5 w-5 text-gold-deep" /> {config.ui.hoursTitle}
                </h3>
                {now && (
                  <span className={cn("flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold", now.open ? "bg-whatsapp/15 text-whatsapp" : "bg-destructive/15 text-destructive")}>
                    <span className={cn("h-2 w-2 rounded-full", now.open ? "animate-pulse bg-whatsapp" : "bg-destructive")} />
                    {now.open ? config.ui.openNow : config.ui.closedNow}
                  </span>
                )}
              </div>
              <ul className="divide-y divide-border">
                {config.hours.map((h, i) => (
                  <li key={h.day} className={cn("flex justify-between py-2.5 text-[0.95rem]", now?.today === i && "font-semibold text-gold-deep")}>
                    <span>
                      {h.day}
                      {now?.today === i && <span className="ml-2 text-xs uppercase tracking-widest">· {config.ui.today}</span>}
                    </span>
                    <span className="tabular-nums">{h.open && h.close ? `${h.open} – ${h.close}` : config.ui.closed}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6 shadow-card md:p-8">
              <p className="flex items-start gap-3 text-lg">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-gold-deep" />
                <span>
                  {config.address.line1}
                  <br />
                  <span className="text-muted-foreground">{config.address.line2}</span>
                </span>
              </p>
              <p className="mt-4 flex items-center gap-3 text-lg">
                <Phone className="h-5 w-5 text-gold-deep" />
                <a href={`tel:${config.phone.tel}`} className="hover:text-gold-deep">
                  {config.phone.display}
                </a>
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ActionLink href={directions} target="_blank" rel="noopener" variant="gold" size="lg">
                  <Navigation className="h-5 w-5" /> {config.ui.directions}
                </ActionLink>
                <ActionLink href={config.location.mapsUrl} target="_blank" rel="noopener" variant="outline" size="lg">
                  Google Maps
                </ActionLink>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="min-h-[22rem] overflow-hidden rounded-3xl border border-border bg-card">
            <iframe
              title={`${config.name} harita`}
              src={`https://www.google.com/maps?q=${lat},${lng}&z=16&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[22rem] w-full sepia-[0.2] saturate-[0.9]"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
