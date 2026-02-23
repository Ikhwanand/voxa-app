"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User as UserIcon, Key, LogOut } from "lucide-react";
// import { mockUser } from "@/lib/mock-data";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAuth } from "@/app/providers";
import { updateCurrentUser, deleteCurrentUser } from "@/lib/api";

type TabType = "profile" | "api";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const { user, isLoading } = useAuth();

  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isSaving) return;

    setIsSaving(true);
    try {
      await updateCurrentUser({ name: name.trim() });
      window.location.reload(); // Quick way to refresh user data context
    } catch (err) {
      console.error(err);
      alert("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (
      !confirm(
        "Are you sure you want to delete your account? This action cannot be undone.",
      )
    ) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteCurrentUser();
      localStorage.removeItem("access_token");
      window.location.href = "/";
    } catch (err) {
      console.error(err);
      alert("Failed to delete account");
      setIsDeleting(false);
    }
  };

  // Input styling
  const inputClassName =
    "w-full bg-slate-900 border border-slate-700/50 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all font-sans text-sm";
  const labelClassName = "block text-sm font-medium text-slate-300 mb-2";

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
    <div className="flex flex-col gap-8 pb-10">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-slate-400">Manage your profile.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Settings Navigation Sidebar */}
        <div className="lg:col-span-1">
          <GlassCard className="p-4 space-y-2">
            <button
              onClick={() => setActiveTab("profile")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === "profile"
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <UserIcon className="w-4 h-4" /> Profile Details
            </button>

            {/* <button
              onClick={() => setActiveTab("api")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === "api"
                  ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                  : "text-slate-400 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <Key className="w-4 h-4" /> API Keys
            </button> */}
            <div className="my-4 border-t border-white/5" />
            {/* <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 border border-transparent transition-all">
              <LogOut className="w-4 h-4" /> Sign Out
            </button> */}
          </GlassCard>
        </div>

        {/* Settings Content Area */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {/* PROFILE TAB */}
            {activeTab === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <GlassCard>
                  <h3 className="text-xl font-semibold text-white mb-6">
                    Profile Information
                  </h3>
                  <div className="flex items-center gap-6 mb-8 pb-8 border-b border-white/5">
                    <div className="w-20 h-20 rounded-full bg-linear-to-br from-cyan-400 to-purple-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-cyan-500/20">
                      {getInitials(user?.name || "")}
                    </div>
                    {/* <div>
                      <button className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 rounded-lg text-sm font-medium transition-colors mb-2">
                        Change Avatar
                      </button>
                      <p className="text-xs text-slate-500">
                        JPG, GIF or PNG. 1MB max.
                      </p>
                    </div> */}
                  </div>

                  <form className="space-y-6" onSubmit={handleSaveProfile}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className={labelClassName}>Full Name</label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className={inputClassName}
                          disabled={isSaving}
                        />
                      </div>
                      <div>
                        <label className={labelClassName}>Email Address</label>
                        <input
                          type="email"
                          defaultValue={user?.email}
                          className={inputClassName}
                          readOnly
                          disabled
                        />
                      </div>
                    </div>

                    <div>
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-600 disabled:text-slate-400 text-slate-900 font-semibold rounded-lg transition-colors"
                      >
                        {isSaving ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  </form>
                </GlassCard>

                <GlassCard className="border-red-500/20">
                  <h3 className="text-xl font-semibold text-white mb-2">
                    Danger Zone
                  </h3>
                  <p className="text-sm text-slate-400 mb-6">
                    If you delete your account, all your recordings and
                    transcripts will be permanently lost.
                  </p>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={isDeleting}
                    className="px-6 py-2.5 bg-red-500/10 hover:bg-red-500/20 disabled:bg-slate-800 disabled:text-slate-500 text-red-400 border border-red-500/20 font-semibold rounded-lg transition-colors"
                  >
                    {isDeleting ? "Deleting..." : "Delete Account"}
                  </button>
                </GlassCard>
              </motion.div>
            )}

            {/* API KEYS TAB */}
            {activeTab === "api" && (
              <motion.div
                key="api"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <GlassCard>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    LLM API Configuration
                  </h3>
                  <p className="text-sm text-slate-400 mb-8">
                    Bring your own keys to power Voxa&apos;s intelligence
                    models.
                  </p>

                  <form
                    className="space-y-6"
                    onSubmit={(e) => e.preventDefault()}
                  >
                    {/* NVIDIA NIM Key */}
                    <div>
                      <label className="flex items-center gap-2 text-sm font-medium text-slate-300 mb-1">
                        NVIDIA NIM API Key{" "}
                        <span className="bg-emerald-500/20 text-emerald-400 text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">
                          Recommended
                        </span>
                      </label>
                      <p className="text-xs text-slate-500 mb-3">
                        Used for high-speed Whisper V3 transcription and primary
                        LLM tasks.
                      </p>
                      <div className="relative">
                        <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                        <input
                          type="password"
                          placeholder="nvapi-..."
                          className={`${inputClassName} pl-10`}
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-700/50">
                      <button className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-semibold rounded-lg transition-colors">
                        Save Keys
                      </button>
                    </div>
                  </form>
                </GlassCard>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
