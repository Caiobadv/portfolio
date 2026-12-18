import type { ComponentProps } from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Botão do shadcn/ui com as variantes do site.
 * default: vermelho do escudo · outline: contorno discreto · inverse: preto sobre o bloco vermelho.
 * O foco usa o contorno global (claro), definido em globals.css.
 */
export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full whitespace-nowrap transition-[color,background-color,border-color,box-shadow,scale] duration-200 ease-(--ease-out) active:scale-97 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary font-semibold text-primary-foreground hover:shadow-[0_0_40px_-6px_oklch(0.55_0.2_28/0.7)]",
        outline: "border border-border font-medium text-fg-2 hover:border-fg-3 hover:text-fg",
        ghost: "font-medium text-fg-2 hover:bg-bg-2 hover:text-fg",
        inverse: "bg-background font-semibold text-foreground hover:shadow-[0_0_0_2px_var(--color-fg)]",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        default: "min-h-11 px-[1.1rem] text-sm",
        lg: "min-h-14 px-[1.6rem] text-base",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
