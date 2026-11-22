import { ArrowUpRight } from "lucide-react";
import { config } from "@/config";
import { Logo } from "./Header";

export function Footer() {
  return (
    <footer className="border-t border-border pb-36 pt-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-5 md:flex-row md:items-end md:justify-between md:px-10">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm font-display text-xl italic text-muted-foreground">{config.slogan}</p>
        </div>
        <ul className="flex flex-wrap gap-3">
          {config.social.map((s) => (
            <li key={s.label}>
              <a href={s.url} target="_blank" rel="noopener" className="group flex h-12 items-center gap-1.5 rounded-full border border-border px-5 font-semibold transition hover:border-primary hover:text-gold-deep">
                {s.label}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <p className="mx-auto mt-12 max-w-6xl px-5 text-sm text-muted-foreground md:px-10">
        © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {config.name}. {config.ui.rights}
      </p>
    </footer>
  );
}
