import { Compass, ExternalLink } from "lucide-react";
import { config } from "@/config";
import { ActionLink } from "./ActionButton";
import { AnimatedTitle, Reveal, SectionEyebrow } from "./AnimatedTitle";

/** Browser key for the Maps Embed API. Never hard-coded: set VITE_GOOGLE_MAPS_EMBED_KEY. */
function embedKey(): string | undefined {
  const env = import.meta.env as Record<string, string | undefined>;
  return env["VITE_GOOGLE_MAPS_EMBED_KEY"] || env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"] || undefined;
}

export function streetViewEmbedUrl(key: string, sv: typeof config.streetView): string {
  const q = new URLSearchParams({
    key,
    pano: sv.panoId,
    heading: String(sv.heading),
    pitch: String(sv.pitch),
    fov: String(sv.fov),
    language: "tr",
  });
  return `https://www.google.com/maps/embed/v1/streetview?${q.toString()}`;
}

export function StreetView() {
  const sv = config.streetView;
  const key = embedKey();
  const frame = "h-[350px] w-full overflow-hidden rounded-3xl border border-primary/60 shadow-card md:h-[450px]";

  return (
    <section id="konum" className="py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <SectionEyebrow>{config.ui.streetViewEyebrow}</SectionEyebrow>
        <AnimatedTitle text={config.ui.streetViewTitle} className="text-5xl font-semibold leading-[0.95] md:text-7xl" />
        <Reveal delay={0.1}>
          <p className="mb-10 mt-5 max-w-xl text-lg text-muted-foreground">{config.ui.streetViewSubtitle}</p>
        </Reveal>

        <Reveal delay={0.15}>
          {key ? (
            <iframe
              title={config.ui.streetViewFrameTitle}
              src={streetViewEmbedUrl(key, sv)}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              className={`${frame} block bg-surface`}
            />
          ) : (
            <div className={`${frame} bg-dish-fallback relative flex flex-col items-center justify-center gap-6 px-6 text-center`}>
              <span className="grid h-20 w-20 place-items-center rounded-full border border-primary/50 bg-card/80 shadow-glow">
                <Compass className="h-9 w-9 text-gold-deep" />
              </span>
              <p className="max-w-md font-display text-2xl font-semibold">{config.name}</p>
              <ActionLink href={sv.shareUrl} target="_blank" rel="noopener" variant="gold" size="lg">
                {config.ui.streetViewOpen} <ExternalLink className="h-4 w-4" />
              </ActionLink>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
