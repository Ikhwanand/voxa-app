"use client";

import { useState } from "react";
import { Play, Pause, SkipBack, SkipForward, Volume2 } from "lucide-react";

interface AudioPlayerProps {
  title?: string;
  duration?: number; // In seconds
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function AudioPlayer({
  title = "Audio Recording",
  duration = 3450,
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(30); // Mock progress percentage

  return (
    <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-2xl flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-white font-semibold">{title}</h3>
          <p className="text-xs text-slate-400">Speaker: Alex Sterling</p>
        </div>
        <div className="text-cyan-400 font-medium font-mono text-sm">
          {formatTime((duration * progress) / 100)} / {formatTime(duration)}
        </div>
      </div>

      {/* Progress Bar (Mock) */}
      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden cursor-pointer relative group">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
        {/* Hover Handle */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)] opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ left: `calc(${progress}% - 8px)` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between mt-2">
        <button className="text-slate-400 hover:text-white transition-colors">
          <Volume2 className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-6">
          <button className="text-slate-400 hover:text-white transition-colors">
            <SkipBack className="w-6 h-6" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-14 h-14 flex items-center justify-center bg-white text-slate-950 rounded-full hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.2)]"
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current ml-1" />
            )}
          </button>

          <button className="text-slate-400 hover:text-white transition-colors">
            <SkipForward className="w-6 h-6" />
          </button>
        </div>

        <button className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors">
          1x
        </button>
      </div>
    </div>
  );
}
