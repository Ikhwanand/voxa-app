"use client";

import { motion } from "framer-motion";
import { Mic, UploadCloud, Clock, Calendar, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { RecordModal } from "@/components/dashboard/RecordModal";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAuth } from "@/app/providers";

interface Recording {
  id: string;
  title: string;
  date: string;
  duration: number;
  status: string;
  participants: string[];
}

export default function DashboardPage() {
  const [modalType, setModalType] = useState<"record" | "upload" | null>(null);
  const { user } = useAuth();
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [isLoadingRecordings, setIsLoadingRecordings] = useState(true);

  useEffect(() => {
    const fetchRecordings = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
        const response = await fetch(`${apiUrl}/api/v1/recordings/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();
          // Sort by date descending and take top 6
          const sorted = data.sort(
            (a: Recording, b: Recording) =>
              new Date(b.date).getTime() - new Date(a.date).getTime(),
          );
          setRecordings(sorted.slice(0, 6));
        }
      } catch (error) {
        console.error("Failed to fetch recordings:", error);
      } finally {
        setIsLoadingRecordings(false);
      }
    };

    fetchRecordings();
  }, []);

  return (
    <div className="flex flex-col gap-8 pb-10">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 rounded-3xl border border-white/10 relative overflow-hidden bg-slate-900/40"
      >
        <div className="absolute top-0 right-0 w-[60%] h-full bg-linear-to-l from-cyan-500/10 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back, {user?.name.trim()}.
          </h1>
          <p className="text-slate-400">
            You&apos;ve saved roughly{" "}
            <span className="text-cyan-400 font-semibold">12 hours</span> of
            reading this week.
          </p>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => setModalType("record")}
            className="glass-card p-6 flex items-center justify-between rounded-3xl border border-white/10 hover:bg-white/5 transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Mic className="w-6 h-6 text-purple-400" />
              </div>
              <div className="text-left">
                <h3 className="text-white font-medium">Live Record</h3>
                <p className="text-slate-400 text-sm">Start a new recording</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
          </button>

          <button
            onClick={() => setModalType("upload")}
            className="glass-card p-6 flex items-center justify-between rounded-3xl border border-white/10 hover:bg-white/5 transition-all group"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <UploadCloud className="w-6 h-6 text-cyan-400" />
              </div>
              <div className="text-left">
                <h3 className="text-white font-medium">Upload Audio</h3>
                <p className="text-slate-400 text-sm">Analyze existing file</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-white transition-colors" />
          </button>
        </div>
      </div>

      {/* Recent Recordings */}
      <div>
        <div className="flex justify-between items-end mb-4">
          <h2 className="text-lg font-semibold text-white">
            Recent Recordings
          </h2>
          <Link
            href="/recordings"
            className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
          >
            View All
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {isLoadingRecordings ? (
            // Skeleton loader
            Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-48 glass-card rounded-3xl border border-white/5 animate-pulse bg-white/5"
              />
            ))
          ) : recordings.length === 0 ? (
            <div className="col-span-full py-12 text-center text-slate-400 glass-card rounded-3xl border border-white/5">
              <Mic className="w-12 h-12 mx-auto mb-4 text-slate-500 opacity-50" />
              <p>No recent recordings found.</p>
              <p className="text-sm mt-1">
                Start a new recording to see it here.
              </p>
            </div>
          ) : (
            recordings.map((recording) => (
              <Link key={recording.id} href={`/recording/${recording.id}`}>
                <GlassCard
                  withHover
                  className="h-full flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                          recording.status === "completed"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse"
                        }`}
                      >
                        {recording.status === "completed"
                          ? "Analyzed"
                          : "Processing..."}
                      </span>
                      {/* {recording.status === "completed" && (
                        <span className="text-xs text-slate-500 flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {Math.floor(recording.duration / 60)} min
                        </span>
                      )} */}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2 leading-tight">
                      {recording.title}
                    </h3>
                    <div className="flex items-center gap-2 text-slate-400 text-sm mb-6">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {new Date(recording.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {(recording.participants || [])
                        .slice(0, 3)
                        .map((p, idx) => (
                          <div
                            key={idx}
                            className="w-8 h-8 rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center text-xs font-medium text-white shadow-sm"
                            title={p}
                          >
                            {p.charAt(0)}
                          </div>
                        ))}
                    </div>
                    {(recording.participants || []).length > 3 && (
                      <span className="text-xs text-slate-500 font-medium pl-2">
                        +{(recording.participants || []).length - 3} more
                      </span>
                    )}
                  </div>
                </GlassCard>
              </Link>
            ))
          )}
        </div>
      </div>

      <RecordModal
        isOpen={!!modalType}
        onClose={() => setModalType(null)}
        type={modalType}
      />
    </div>
  );
}
