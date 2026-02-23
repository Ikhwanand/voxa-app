"use client";

import { motion } from "framer-motion";
import {
  Mic,
  UploadCloud,
  FileText,
  CheckSquare,
  Sparkles,
  MessageSquareCode,
  Tags,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "./providers";

export default function Home() {
  const [isHovering, setIsHovering] = useState<string | null>(null);
  const { isAuthenticated, isLoading } = useAuth();

  const features = [
    {
      id: "accuracy",
      title: "High-Accuracy Transcription",
      description:
        "Powered by Whisper Large V3. Flawlessly transcribes complex audio, mixed languages, and ignores background noise.",
      icon: <FileText className="w-6 h-6 text-cyan-400" />,
    },
    {
      id: "summary",
      title: "Auto Executive Summary",
      description:
        "Stop reading 10-page transcripts. AI instantly generates a concise, 2-paragraph summary of your entire discussion.",
      icon: <Sparkles className="w-6 h-6 text-purple-400" />,
    },
    {
      id: "actionable",
      title: "Action Items Extraction",
      description:
        "Automatically detects promises, deadlines, and instructions, turning them into a clean to-do list.",
      icon: <CheckSquare className="w-6 h-6 text-cyan-400" />,
    },
    {
      id: "rag",
      title: "Chat with Your Audio",
      description:
        "Ask questions like 'What was the finalized marketing budget?' and get instant answers with timestamps.",
      icon: <MessageSquareCode className="w-6 h-6 text-purple-400" />,
    },
    {
      id: "tagging",
      title: "Smart Topic Tagging",
      description:
        "Automatically categorizes recordings into distinct topics for effortless searching and organization.",
      icon: <Tags className="w-6 h-6 text-cyan-400" />,
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-purple-500/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[40%] h-[40%] bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Floating Navbar */}
      <nav className="fixed top-4 left-4 right-4 z-50">
        <div className="max-w-7xl mx-auto glass rounded-2xl px-6 py-4 flex justify-between items-center transition-all duration-300">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center">
              <Mic className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Voxa
            </span>
          </div>
          <div className="hidden md:flex gap-8 text-sm font-medium text-slate-300">
            {/* <Link
              href="#features"
              className="hover:text-cyan-400 transition-colors"
            >
              Features
            </Link> */}
            {/* <Link
              href="#pricing"
              className="hover:text-cyan-400 transition-colors"
            >
              Pricing
            </Link> */}
            {/* <Link href="#faq" className="hover:text-cyan-400 transition-colors">
              FAQ
            </Link> */}
          </div>
          {isLoading ? (
            // Loading state - show nothing or a placeholder
            <div className="w-24 h-10 bg-white/10 rounded-xl animate-pulse" />
          ) : isAuthenticated ? (
            // User is logged in - show Dashboard button
            <Link
              href="/dashboard"
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-5 py-2 rounded-xl text-sm font-medium transition-all duration-300"
            >
              Dashboard
            </Link>
          ) : (
            // User is not logged in - show Sign In button
            <Link
              href="/auth"
              className="bg-white/10 hover:bg-white/20 border border-white/10 text-white px-5 py-2 rounded-xl text-sm font-medium transition-all duration-300 relative group overflow-hidden"
            >
              <span className="relative z-10">Sign In</span>
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            </Link>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow pt-32 pb-20 px-6 sm:px-12 xl:px-0 max-w-7xl mx-auto w-full flex flex-col items-center justify-center relative z-10">
        {/* Hero Section */}
        <section className="flex flex-col items-center text-center mt-12 mb-32 max-w-4xl relative">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/50 border border-cyan-500/30 text-cyan-400 text-xs font-medium mb-8 uppercase tracking-wider"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse border border-cyan-200" />
            Empowered by NVIDIA NIM & Agno
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="text-4xl sm:text-5xl md:text-7xl font-bold leading-[1.1] tracking-tight text-white mb-6"
          >
            Don&apos;t just record audio. <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-purple-600 text-glow">
              Understand them.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl font-light"
          >
            Upload your chaotic 2-hour recordings. We&apos;ll give you pristine
            transcripts, concise executive summaries, and organized action items
            in seconds.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
            className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-4 sm:px-0"
          >
            {isAuthenticated ? (
              // Logged in user - show Go to Dashboard button
              <Link
                href="/dashboard"
                className="w-full sm:w-auto group relative flex items-center justify-center gap-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-8 py-4 rounded-xl font-semibold transition-all duration-300 shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:shadow-[0_0_30px_rgba(34,211,238,0.5)]"
              >
                <UploadCloud className="w-5 h-5" />
                Go to Dashboard
                <div className="absolute inset-0 rounded-xl border border-white/20 mix-blend-overlay pointer-events-none"></div>
              </Link>
            ) : (
              // Not logged in - show Upload Audio and Live Record buttons
              <>
                <Link
                  href="/auth"
                  className="w-full sm:w-auto group relative flex items-center justify-center gap-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-8 py-4 rounded-xl font-semibold transition-all duration-300 shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:shadow-[0_0_30px_rgba(34,211,238,0.5)]"
                >
                  <UploadCloud className="w-5 h-5" />
                  Upload Audio
                  <div className="absolute inset-0 rounded-xl border border-white/20 mix-blend-overlay pointer-events-none"></div>
                </Link>
                <Link
                  href="/auth"
                  className="w-full sm:w-auto group flex items-center justify-center gap-3 glass hover:bg-slate-800/80 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-300 border border-white/10"
                >
                  <Mic className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
                  Live Record
                </Link>
              </>
            )}
          </motion.div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full relative">
          <div className="flex flex-col items-center mb-16 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Intelligence at scale
            </h2>
            <p className="text-slate-400 max-w-xl">
              Every audio file processed by Voxa undergoes rigorous AI analysis
              to extract exactly what you need.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
            {features.map((feature, index) => (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onMouseEnter={() => setIsHovering(feature.id)}
                onMouseLeave={() => setIsHovering(null)}
                className={`glass-card p-8 rounded-3xl transition-all duration-500 cursor-pointer ${isHovering === feature.id ? "translate-y-[-4px] shadow-cyan-500/10" : ""} ${
                  index === features.length - 1 && features.length % 3 !== 0
                    ? "md:col-span-2 lg:col-span-1"
                    : ""
                }`}
              >
                <div className="bg-slate-900/50 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 border border-white/5 shadow-inner">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-white mb-3 tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-slate-400 leading-relaxed text-sm">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-slate-500 text-sm z-10 bg-slate-950/50 backdrop-blur-md mt-20">
        <p>
          &copy; {new Date().getFullYear()} Voxa AI. Powered by FastAPI, Next.js &
          Agno.
        </p>
      </footer>
    </div>
  );
}
