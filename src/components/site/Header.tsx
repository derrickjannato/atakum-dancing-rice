import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Phone } from "lucide-react";
import { useState } from "react";
import { config } from "@/config";
import { cn } from "@/lib/utils";
import { ActionLink } from "./ActionButton";
import { WhatsAppIcon } from "./icons";
import { whatsappLink } from "@/lib/order";

export function Logo() {
  const logo = config.logo as { mark?: string; text: string; image?: string };
  return (
    <a href="#top" className="flex items-center gap-3" aria-label={config.name}>
      {logo.image ? (
        <img src={logo.image} alt="" className="h-11 w-11 rounded-full object-cover" />
      ) : (
        <span className="grid h-11 w-11 place-items-center rounded-full bg-gold font-display text-lg font-bold text-primary-foreground">{logo.mark}</span>
      )}
      <span className="font-display text-xl font-semibold leading-none">{logo.text}</span>
    </a>
  );
}

export function Header() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 40));
  const nav = config.ui.nav;
  const links = [
    { href: "#menu", label: nav.menu },
    { href: "#siparis", label: nav.order },
    { href: "#galeri", label: nav.gallery },
    { href: "#yorumlar", label: nav.reviews },
    { href: "#iletisim", label: nav.visit },
  ];

  return (
    <motion.header
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={cn("fixed inset-x-0 top-0 z-40 transition-[background,border-color] duration-500", scrolled ? "border-b border-border bg-background/75 backdrop-blur-xl" : "border-b border-transparent")}
    >
      <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between gap-4 px-5 md:px-10">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="relative rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <ActionLink href={`tel:${config.phone.tel}`} size="sm" variant="glass">
            <Phone className="h-4 w-4" /> {config.ui.call}
          </ActionLink>
          <ActionLink href={whatsappLink(config.whatsapp, config.ui.whatsappGeneric)} target="_blank" rel="noopener" size="sm" variant="whatsapp">
            <WhatsAppIcon className="h-4 w-4" /> {config.ui.whatsapp}
          </ActionLink>
        </div>
      </div>
    </motion.header>
  );
}
