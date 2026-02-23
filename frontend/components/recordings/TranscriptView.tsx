"use client";

import { TranscriptSegment } from "@/types";

interface TranscriptViewProps {
  transcript: TranscriptSegment[];
  currentTime?: number; // Hooked up to player later
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `[${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}]`;
}

export function TranscriptView({
  transcript,
  currentTime = 30,
}: TranscriptViewProps) {
  return (
    <div className="flex flex-col gap-6 w-full max-h-[600px] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
      {transcript.map((segment) => {
        const isActive =
          currentTime >= segment.startTime && currentTime <= segment.endTime;

        return (
          <div
            key={segment.id}
            className={`flex gap-4 p-4 rounded-2xl transition-all duration-300 ${
              isActive
                ? "bg-white/5 border border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.2)]"
                : "hover:bg-white/5"
            }`}
          >
            {/* Speaker Avatar & Timestamp */}
            <div className="flex flex-col items-center gap-2 pt-1 flex-shrink-0 w-16">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                  segment.speaker === "Alex Sterling"
                    ? "bg-cyan-500/20 text-cyan-400"
                    : segment.speaker === "Jamie Rivera"
                      ? "bg-purple-500/20 text-purple-400"
                      : "bg-emerald-500/20 text-emerald-400"
                }`}
              >
                {segment.speaker.charAt(0)}
              </div>
              <span
                className={`text-xs font-mono ${isActive ? "text-cyan-400" : "text-slate-500"}`}
              >
                {formatTime(segment.startTime)}
              </span>
            </div>

            {/* Transcript Text */}
            <div className="flex-1">
              <span className="text-sm font-semibold text-slate-300 mb-1 block">
                {segment.speaker}
              </span>
              <p
                className={`text-[15px] leading-relaxed font-sans ${isActive ? "text-white" : "text-slate-400"}`}
              >
                {segment.text}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
