"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Mic,
  LayoutDashboard,
  Folders,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import clsx from "clsx";
import { useAuth } from "@/app/providers";

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (value: boolean) => void;
}

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Recordings", href: "/recordings", icon: Folders },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar({ isCollapsed, setIsCollapsed }: SidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <aside
      className={clsx(
        "flex flex-col h-screen fixed top-0 left-0 border-r border-white/5 bg-slate-950/95 backdrop-blur-xl z-40 transition-all duration-300 ease-in-out",
        isCollapsed
          ? "-translate-x-full lg:translate-x-0 lg:w-20"
          : "translate-x-0 w-64",
      )}
    >
      {/* Toggle Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="hidden lg:flex absolute -right-3 top-10 items-center justify-center bg-slate-800 border border-white/10 rounded-full p-1 text-slate-400 hover:text-white hover:bg-slate-700 transition-all z-50 shadow-md shadow-black/50"
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4" />
        ) : (
          <ChevronLeft className="w-4 h-4" />
        )}
      </button>

      {/* Logo */}
      <div
        className={clsx(
          "h-20 flex items-center border-b border-white/5 transition-all duration-300",
          isCollapsed ? "px-6 justify-center" : "px-8",
        )}
      >
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-8 h-8 shrink-0 rounded-lg bg-linear-to-br from-cyan-400 to-purple-600 flex items-center justify-center group-hover:shadow-[0_0_15px_rgba(34,211,238,0.5)] transition-all">
            <Mic className="text-white w-5 h-5" />
          </div>
          {!isCollapsed && (
            <span className="text-xl font-bold tracking-tight text-white whitespace-nowrap overflow-hidden transition-all duration-300 opacity-100">
              Voxa
            </span>
          )}
          {/* Mobile close button */}
          {!isCollapsed && (
            <button
              className="lg:hidden ml-auto p-2 text-slate-400 hover:text-white"
              onClick={(e) => {
                e.preventDefault();
                setIsCollapsed(true);
              }}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-8 flex flex-col gap-2 overflow-x-hidden transition-all duration-300 px-4">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.name}
              href={item.href}
              title={isCollapsed ? item.name : undefined}
              className={clsx(
                "flex items-center gap-3 py-3 rounded-xl transition-all duration-300 font-medium overflow-hidden whitespace-nowrap",
                isCollapsed ? "justify-center px-0" : "px-4",
                isActive
                  ? "bg-white/10 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]"
                  : "text-slate-400 hover:text-white hover:bg-white/5",
              )}
            >
              <item.icon
                className={clsx(
                  "w-5 h-5 shrink-0",
                  isActive ? "text-cyan-400" : "text-slate-500",
                )}
              />
              {!isCollapsed && <span>{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Action */}
      <div className="p-4 border-t border-white/5 flex justify-center">
        <button
          onClick={logout}
          title={isCollapsed ? "Sign Out" : undefined}
          className={clsx(
            "w-full flex items-center gap-3 py-3 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-300 font-medium overflow-hidden whitespace-nowrap",
            isCollapsed ? "justify-center px-0" : "px-4",
          )}
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}
