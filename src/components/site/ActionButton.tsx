import { cva, type VariantProps } from "class-variance-authority";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export const actionVariants = cva(
  "relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-full font-semibold tracking-wide outline-none transition-[background,box-shadow,color] duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        gold: "btn-shine bg-gold text-primary-foreground shadow-glow",
        whatsapp: "bg-whatsapp text-whatsapp-foreground",
        glass: "border border-border bg-card/70 text-foreground shadow-card backdrop-blur-md hover:bg-card",
        outline: "border border-primary/40 text-gold-deep hover:bg-primary/10",
        ghost: "text-muted-foreground hover:text-foreground",
      },
      size: {
        sm: "h-10 px-4 text-sm",
        md: "h-12 px-5 text-[0.95rem]",
        lg: "h-14 px-7 text-base",
        icon: "h-12 w-12",
      },
    },
    defaultVariants: { variant: "gold", size: "md" },
  },
);

type Props = VariantProps<typeof actionVariants> & { className?: string };

const press = { whileHover: { y: -2 }, whileTap: { scale: 0.95 }, transition: { type: "spring" as const, stiffness: 420, damping: 22 } };

export function ActionLink({ variant, size, className, ...rest }: Props & HTMLMotionProps<"a">) {
  return <motion.a {...press} className={cn(actionVariants({ variant, size }), className)} {...rest} />;
}

export function ActionButton({ variant, size, className, ...rest }: Props & HTMLMotionProps<"button">) {
  return <motion.button type="button" {...press} className={cn(actionVariants({ variant, size }), className)} {...rest} />;
}
