import { ReactNode } from "react";
import clsx from "clsx";

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  withHover?: boolean;
}

export function GlassCard({
  children,
  className,
  withHover = false,
}: GlassCardProps) {
  return (
    <div
      className={clsx(
        "glass-card p-6 md:p-8 rounded-3xl border border-white/10 shadow-xl",
        withHover &&
          "transition-transform duration-300 hover:-translate-y-1 hover:shadow-cyan-500/10 cursor-pointer",
        className,
      )}
    >
      {children}
    </div>
  );
}
