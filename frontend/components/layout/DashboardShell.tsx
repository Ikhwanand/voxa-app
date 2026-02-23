"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col lg:flex-row relative overflow-hidden">
      {/* Background Decorative Elements for Dashboard */}
      <div className="absolute top-[-30%] right-[-10%] w-[50%] h-[50%] bg-cyan-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[0%] left-[-10%] w-[30%] h-[30%] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Mobile Overlay */}
      {!isCollapsed && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsCollapsed(true)}
        />
      )}

      {/* Sidebar - hidden on mobile when collapsed, block on lg screens */}
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      {/* Main Content Wrapper */}
      <div
        className={`flex-1 flex flex-col h-screen z-10 w-full relative transition-[padding] duration-300 ease-in-out lg:pl-[var(--sidebar-width)] ${
          isCollapsed ? "[--sidebar-width:5rem]" : "[--sidebar-width:16rem]"
        }`}
      >
        <Header onMenuClick={() => setIsCollapsed(!isCollapsed)} />

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto w-full">
          <div className="max-w-7xl mx-auto p-6 lg:p-10 w-full relative z-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
