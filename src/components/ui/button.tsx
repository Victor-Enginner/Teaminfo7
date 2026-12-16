import { GlassLens } from "./liquid-glass-button";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 min-h-11 px-5 rounded-sm font-bold text-sm uppercase transition hover:brightness-125",
  {
    variants: {
      variant: {
        primary: "glass-control",
        ghost: "border border-zinc-700 hover:bg-white/10",
        danger: "bg-red-800 text-white",
        icon: "w-11 px-0",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);
export function Button({
  asChild,
  variant,
  className,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    >
      {(!variant || variant === "primary") && <GlassLens />}
      {asChild ? <Slottable>{children}</Slottable> : children}
    </Component>
  );
}
