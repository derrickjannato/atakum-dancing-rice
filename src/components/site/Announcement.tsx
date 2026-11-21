import { Sparkles } from "lucide-react";
import { config } from "@/config";

export function Announcement() {
  const items = [...config.announcements, ...config.announcements];
  return (
    <div className="relative overflow-hidden border-y border-primary/30 bg-gold py-3.5 text-primary-foreground" role="marquee" aria-label={config.announcements.join(". ")}>
      <div className="marquee-track flex w-max items-center gap-10" aria-hidden="true">
        {[...items, ...items].map((text, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap font-display text-lg font-semibold italic md:text-xl">
            {text}
            <Sparkles className="h-4 w-4 opacity-70" />
          </span>
        ))}
      </div>
    </div>
  );
}
