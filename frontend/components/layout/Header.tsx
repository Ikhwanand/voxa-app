"use client";

import { Menu, User } from "lucide-react";
import { useAuth } from "@/app/providers";

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const { user, isLoading } = useAuth();

  // Get user initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="h-20 border-b border-white/5 bg-slate-950/50 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="hidden md:flex relative w-96"></div>

      {/* Mobile Menu Button - visible only on mobile */}
      <div className="flex lg:hidden items-center">
        <button
          className="text-slate-400 hover:text-white transition-colors"
          onClick={onMenuClick}
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3 pl-6 border-l border-white/10 cursor-pointer group">
          <div className="text-right hidden sm:block">
            {isLoading ? (
              <div className="h-4 w-24 bg-white/10 rounded animate-pulse" />
            ) : (
              <p className="text-sm font-semibold text-white leading-none">
                {user?.name || "User"}
              </p>
            )}
          </div>
          <div className="w-9 h-9 rounded-full border-2 border-white/10 group-hover:border-cyan-400/50 transition-colors bg-linear-to-br from-cyan-400 to-purple-600 flex items-center justify-center overflow-hidden">
            {user?.name ? (
              <span className="text-white text-sm font-semibold">
                {getInitials(user.name)}
              </span>
            ) : (
              <User className="w-5 h-5 text-white" />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
