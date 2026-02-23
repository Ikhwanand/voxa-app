export default function Loading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950">
      <div className="relative">
        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center animate-pulse">
          <div className="w-8 h-8 rounded bg-slate-950/50" />
        </div>
        <div className="absolute inset-0 w-12 h-12 rounded-lg bg-cyan-400/50 animate-ping opacity-20" />
      </div>
      <p className="mt-4 text-slate-400 text-sm">Loading...</p>
    </div>
  );
}
