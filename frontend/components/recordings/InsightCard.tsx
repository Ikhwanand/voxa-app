"use client";

import { ReactNode } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { LucideIcon } from "lucide-react";

interface InsightCardProps {
  title: string;
  icon: LucideIcon;
  iconColorClass?: string;
  children: ReactNode;
  className?: string;
}

export function InsightCard({
  title,
  icon: Icon,
  iconColorClass = "text-cyan-400",
  children,
  className,
}: InsightCardProps) {
  return (
    <GlassCard className={`flex flex-col gap-4 ${className}`}>
      <div className="flex items-center gap-3 mb-2">
        <div className="bg-slate-900/50 w-10 h-10 rounded-xl flex items-center justify-center border border-white/5 shadow-inner">
          <Icon className={`w-5 h-5 ${iconColorClass}`} />
        </div>
        <h3 className="text-xl font-semibold text-white tracking-tight">
          {title}
        </h3>
      </div>
      <div className="text-slate-300 leading-relaxed max-w-none text-sm font-sans">
        {children}
      </div>
    </GlassCard>
  );
}
