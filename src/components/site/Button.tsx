import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-md px-6 py-3 text-center font-semibold transition-colors";

// Navy text on orange: white on this orange is too faint to read comfortably.
const variants = {
  primary: "bg-orange text-navy hover:bg-orange-light",
  onDark: "border border-white/45 text-white hover:border-white hover:bg-white/10",
  onLight: "border border-navy/35 text-navy hover:border-navy hover:bg-mist",
};

export function buttonClass(variant: keyof typeof variants = "primary", extra = "") {
  return `${base} ${variants[variant]} ${extra}`;
}

type Props = ComponentProps<typeof Link> & { variant?: keyof typeof variants };

export function ButtonLink({ variant = "primary", className = "", ...props }: Props) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}
