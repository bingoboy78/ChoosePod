import type { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  className?: string; // background colour etc.
  tilt?: "left" | "right" | "none";
}

export function Badge({ children, className = "bg-sun", tilt = "left" }: BadgeProps) {
  const tiltClass = tilt === "left" ? "tilt-left" : tilt === "right" ? "tilt-right" : "";
  return (
    <span
      className={`shadow-brutal-sm inline-block border-[3px] border-ink px-3 py-1 text-sm font-black uppercase tracking-tight ${tiltClass} ${className}`}
    >
      {children}
    </span>
  );
}
