// Shared class names so <button> and <Link> look the same.

export type ButtonVariant = "primary" | "secondary" | "ghost";

const base =
  "press inline-flex min-h-11 items-center justify-center gap-2 border-[3px] border-ink px-5 py-2.5 " +
  "text-base font-black uppercase tracking-tight cursor-pointer select-none";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-sun",
  secondary: "bg-white",
  ghost: "bg-cream",
};

export function buttonClasses(variant: ButtonVariant = "primary", extra = ""): string {
  return `${base} ${variants[variant]} ${extra}`.trim();
}
