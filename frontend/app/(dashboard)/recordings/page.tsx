"use client";
import { useState, useEffect, useMemo, useRef } from "react";

import {
  Search,
  Filter,
  Calendar,
  MoreVertical,
  X,
  ChevronDown,
  CheckCircle2,
  Loader2,
  ListFilter,
} from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import Link from "next/link";
import { Mic } from "lucide-react";

interface Recording {
  id: string;
  title: string;
  date: string;
  duration: number;
  status: string;
  participants: string[];
}

type StatusFilter = "all" | "completed" | "processing";
type SortOption = "newest" | "oldest" | "title_asc" | "title_desc";

export default function RecordingsPage() {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [isLoadingRecordings, setIsLoadingRecordings] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  // Close filter dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
          setRecordings(data);
        }
      } catch (error) {
        console.error("Failed to fetch recordings:", error);
      } finally {
        setIsLoadingRecordings(false);
      }
    };

    fetchRecordings();
  }, []);

  // Filtered + sorted recordings
  const filteredRecordings = useMemo(() => {
    let result = [...recordings];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((r) => r.title.toLowerCase().includes(query));
    }

    // Status filter
    if (statusFilter !== "all") {
      result = result.filter((r) => r.status === statusFilter);
    }

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case "oldest":
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case "title_asc":
          return a.title.localeCompare(b.title);
        case "title_desc":
          return b.title.localeCompare(a.title);
        default:
          return 0;
      }
    });

    return result;
  }, [recordings, searchQuery, statusFilter, sortBy]);

  const activeFilterCount =
    (statusFilter !== "all" ? 1 : 0) + (sortBy !== "newest" ? 1 : 0);

  const statusOptions: {
    value: StatusFilter;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      value: "all",
      label: "All Status",
      icon: <ListFilter className="w-4 h-4" />,
    },
    {
      value: "completed",
      label: "Completed",
      icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
    },
    {
      value: "processing",
      label: "Processing",
      icon: <Loader2 className="w-4 h-4 text-amber-400" />,
    },
  ];

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: "newest", label: "Newest First" },
    { value: "oldest", label: "Oldest First" },
    { value: "title_asc", label: "Title A → Z" },
    { value: "title_desc", label: "Title Z → A" },
  ];

  return (
    <div className="flex flex-col gap-8 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My Recordings</h1>
          <p className="text-slate-400">
            All your analyzed transcripts and recordings in one place.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Search Bar */}
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recordings..."
              className="w-full bg-slate-900/50 border border-white/10 rounded-xl pl-9 pr-9 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:bg-white/5 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Button + Dropdown */}
          <div className="relative" ref={filterRef}>
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`flex items-center gap-2 px-4 py-2 border rounded-xl text-sm font-medium transition-all ${
                isFilterOpen || activeFilterCount > 0
                  ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                  : "bg-slate-900/50 border-white/10 text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              <Filter className="w-4 h-4" />
              Filter
              {activeFilterCount > 0 && (
                <span className="ml-1 w-5 h-5 flex items-center justify-center text-[10px] font-bold rounded-full bg-cyan-500 text-slate-950">
                  {activeFilterCount}
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${isFilterOpen ? "rotate-180" : ""}`}
              />
            </button>

            {/* Filter Dropdown */}
            {isFilterOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 bg-slate-900 border border-white/10 rounded-2xl shadow-2xl shadow-black/50 z-50 overflow-hidden">
                {/* Status Filter */}
                <div className="p-4 border-b border-white/5">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 mb-3 block">
                    Status
                  </span>
                  <div className="flex flex-col gap-1">
                    {statusOptions.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setStatusFilter(opt.value)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          statusFilter === opt.value
                            ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                            : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
                        }`}
                      >
                        {opt.icon}
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort */}
                <div className="p-4 border-b border-white/5">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 mb-3 block">
                    Sort By
                  </span>
                  <div className="flex flex-col gap-1">
                    {sortOptions.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setSortBy(opt.value)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                          sortBy === opt.value
                            ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                            : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Reset */}
                {activeFilterCount > 0 && (
                  <div className="p-3">
                    <button
                      onClick={() => {
                        setStatusFilter("all");
                        setSortBy("newest");
                      }}
                      className="w-full text-center text-xs text-red-400 hover:text-red-300 py-2 rounded-lg hover:bg-red-500/5 transition-all font-medium"
                    >
                      Reset All Filters
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {(searchQuery || statusFilter !== "all" || sortBy !== "newest") && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 mr-1">Active:</span>
          {searchQuery && (
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-white/5">
              Search: &quot;{searchQuery}&quot;
              <button
                onClick={() => setSearchQuery("")}
                className="hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {statusFilter !== "all" && (
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-white/5">
              Status: {statusFilter}
              <button
                onClick={() => setStatusFilter("all")}
                className="hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          {sortBy !== "newest" && (
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-white/5">
              Sort: {sortOptions.find((o) => o.value === sortBy)?.label}
              <button
                onClick={() => setSortBy("newest")}
                className="hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Results count */}
      {!isLoadingRecordings && (
        <div className="text-xs text-slate-500">
          Showing {filteredRecordings.length} of {recordings.length} recordings
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoadingRecordings ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 glass-card rounded-3xl border border-white/5 animate-pulse bg-white/5"
            />
          ))
        ) : filteredRecordings.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400 glass-card rounded-3xl border border-white/5">
            <Mic className="w-12 h-12 mx-auto mb-4 text-slate-500 opacity-50" />
            {recordings.length === 0 ? (
              <>
                <p>No recordings found.</p>
                <p className="text-sm mt-1">
                  Start a new recording from the dashboard.
                </p>
              </>
            ) : (
              <>
                <p>No recordings match your filters.</p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                    setSortBy("newest");
                  }}
                  className="text-sm mt-2 text-cyan-400 hover:text-cyan-300 transition-colors"
                >
                  Clear all filters
                </button>
              </>
            )}
          </div>
        ) : (
          filteredRecordings.map((recording) => (
            <Link key={recording.id} href={`/recording/${recording.id}`}>
              <GlassCard
                withHover
                className="h-full flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Decorative background glow on hover */}
                <div className="absolute inset-0 bg-linear-to-br from-cyan-500/0 to-purple-500/0 group-hover:from-cyan-500/5 group-hover:to-purple-500/5 transition-colors duration-500 pointer-events-none" />

                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                        recording.status === "completed"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse"
                      }`}
                    >
                      {recording.status}
                    </span>
                    <button
                      className="text-slate-500 hover:text-white p-1 rounded-md transition-colors"
                      onClick={(e) => e.preventDefault()}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-3 leading-tight line-clamp-2">
                    {recording.title}
                  </h3>

                  <div className="flex flex-col gap-2 text-slate-400 text-sm mb-6">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-cyan-500/70" />
                      <span>
                        {new Date(recording.date).toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 flex flex-col pt-4 border-t border-white/5 mt-auto" />
              </GlassCard>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
