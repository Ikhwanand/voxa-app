"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Mic,
  UploadCloud,
  FileAudio,
  CheckCircle2,
  Loader2,
  Play,
  Square,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createRecording, transcribeAudio, generateInsights } from "@/lib/api";

interface RecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "record" | "upload" | null;
}

export function RecordModal({ isOpen, onClose, type }: RecordModalProps) {
  const router = useRouter();

  // Basic states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<
    "idle" | "uploading" | "success" | "error"
  >("idle");
  const [uploadProgressMsg, setUploadProgressMsg] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // Recorder refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!isOpen) {
      resetState();
    }
  }, [isOpen]);

  const resetState = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      mediaRecorderRef.current.stop();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    setIsRecording(false);
    setRecordingTime(0);
    setAudioUrl(null);
    setUploadStatus("idle");
    setUploadProgressMsg("");
    setFile(null);
  };

  const handleClose = () => {
    if (uploadStatus === "uploading") {
      if (!confirm("Upload is in progress. Are you sure you want to close?"))
        return;
    }
    onClose();
  };

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h.toString().padStart(2, "0") + ":" : ""}${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const toggleRecording = async () => {
    if (isRecording) {
      stopRecording();
    } else {
      await startRecording();
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType || "audio/webm",
        });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);

        // Convert Blob to File (using .webm or standard encoding provided by browser)
        const formatExt =
          mediaRecorder.mimeType.includes("mp4") ||
          mediaRecorder.mimeType.includes("m4a")
            ? "m4a"
            : "webm";

        const audioFile = new File(
          [audioBlob],
          `recording-${Date.now()}.${formatExt}`,
          {
            type: mediaRecorder.mimeType || "audio/webm",
          },
        );
        setFile(audioFile);

        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start(1000); // chunk every second
      setIsRecording(true);
      setRecordingTime(0);
      setAudioUrl(null);
      setFile(null);

      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access denied or unavailable.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
    }
  };

  const submitAudio = async () => {
    if (!file) return;
    setUploadStatus("uploading");

    try {
      // 1. Create recording entry
      setUploadProgressMsg("Initializing processing...");

      let newId = "";
      if (typeof crypto !== "undefined" && crypto.randomUUID) {
        newId = crypto.randomUUID();
      } else {
        newId = `rec_${Date.now()}`;
      }

      const title =
        type === "record"
          ? `Live Recording ${new Date().toLocaleDateString()}`
          : `Uploaded ${file.name}`;

      const durationMatch = recordingTime > 0 ? recordingTime : 0;

      await createRecording({
        id: newId,
        title: title,
        date: new Date().toISOString().split("T")[0],
        duration: durationMatch,
        participants: [],
      });

      // 2. Transcribe Audio
      setUploadProgressMsg("Transcribing audio... (this may take a minute)");
      await transcribeAudio(newId, file);

      // 3. Generate Insights (optional, we shouldn't fail the whole process if it fails)
      setUploadProgressMsg("Generating AI insights...");
      try {
        await generateInsights(newId);
      } catch (e) {
        console.warn(
          "Failed to generate insights synchronously, proceeding anyway",
          e,
        );
      }

      setUploadStatus("success");
      setUploadProgressMsg("Done!");

      // Navigate to detail page
      setTimeout(() => {
        handleClose();
        router.push(`/recording/${newId}`);
      }, 1500);
    } catch (err: any) {
      console.error("Process failed:", err);
      setUploadStatus("error");
      setUploadProgressMsg(err?.message || "Something went wrong.");
    }
  };

  return (
    <AnimatePresence>
      {isOpen && type && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={handleClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-lg glass-card p-8 rounded-3xl border border-white/10 shadow-2xl overflow-hidden"
          >
            {/* Background Accent */}
            <div
              className={`absolute top-[-50%] left-[-20%] w-[140%] h-[100%] rounded-full blur-[100px] pointer-events-none opacity-20 transition-colors ${
                type === "record" ? "bg-purple-500" : "bg-cyan-500"
              }`}
            />

            <div className="relative z-10 w-full h-full">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">
                    {type === "record" ? "Live Record" : "Upload Audio"}
                  </h2>
                  <p className="text-slate-400 text-sm">
                    {type === "record"
                      ? "Capture your audio in real-time."
                      : "Upload an existing file below."}
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  disabled={uploadStatus === "uploading"}
                  className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {uploadStatus === "idle" || uploadStatus === "error" ? (
                <>
                  {type === "record" ? (
                    <div className="flex flex-col items-center justify-center py-8">
                      {/* Active Recording UI */}
                      {!audioUrl && (
                        <>
                          <div
                            className="relative group cursor-pointer"
                            onClick={toggleRecording}
                          >
                            {isRecording && (
                              <div className="absolute inset-0 rounded-full bg-red-500/30 animate-ping" />
                            )}
                            <div
                              className={`w-28 h-28 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl relative z-10 ${
                                isRecording
                                  ? "bg-red-500 shadow-red-500/50"
                                  : "bg-slate-800 border-2 border-white/10 hover:border-purple-400 group-hover:scale-105"
                              }`}
                            >
                              {isRecording ? (
                                <Square className="w-10 h-10 text-white fill-white" />
                              ) : (
                                <Mic className="w-12 h-12 text-purple-400" />
                              )}
                            </div>
                          </div>

                          <p
                            className={`mt-6 font-mono text-3xl font-medium ${
                              isRecording ? "text-white" : "text-slate-500"
                            }`}
                          >
                            {formatTime(recordingTime)}
                          </p>
                          <p className="mt-2 text-sm text-slate-400 font-medium">
                            {isRecording
                              ? "Recording in progress..."
                              : "Tap to start recording"}
                          </p>
                        </>
                      )}

                      {/* Finished Recording UI */}
                      {audioUrl && (
                        <div className="w-full flex flex-col items-center space-y-6">
                          <div className="w-16 h-16 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
                            <FileAudio className="w-8 h-8" />
                          </div>
                          <div className="w-full">
                            <audio
                              src={audioUrl}
                              controls
                              className="w-full mb-4 outline-none"
                            />
                          </div>

                          <div className="flex w-full space-x-4">
                            <button
                              onClick={resetState}
                              className="flex-1 py-3 bg-slate-800/80 hover:bg-slate-700/80 text-white rounded-xl transition-colors font-medium border border-white/5"
                            >
                              Re-Record
                            </button>
                            <button
                              onClick={submitAudio}
                              disabled={!file}
                              className="flex-1 py-3 bg-purple-500 hover:bg-purple-400 text-white rounded-xl transition-colors font-semibold shadow-lg shadow-purple-500/30 flex justify-center items-center"
                            >
                              Process Audio
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="py-8">
                      {!file ? (
                        <div className="relative border-2 border-dashed border-white/10 hover:border-cyan-400/50 rounded-2xl p-10 flex flex-col items-center justify-center text-center transition-colors cursor-pointer group">
                          <input
                            type="file"
                            accept="audio/*,video/mp4,video/webm"
                            onChange={handleFileUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mb-4 group-hover:bg-cyan-500/20 transition-colors">
                            <UploadCloud className="w-8 h-8 text-cyan-400" />
                          </div>
                          <p className="text-white font-medium mb-1">
                            Click to upload or drag and drop
                          </p>
                          <p className="text-slate-400 text-xs">
                            MP3, WAV, M4A, WEBM, FLAC
                          </p>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center py-6 w-full space-y-6">
                          <div className="w-16 h-16 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
                            <FileAudio className="w-8 h-8" />
                          </div>
                          <div className="text-center w-full px-4">
                            <p className="text-white font-medium text-lg truncate mb-1">
                              {file.name}
                            </p>
                            <p className="text-slate-400 text-sm">
                              {(file.size / (1024 * 1024)).toFixed(2)} MB
                            </p>
                          </div>
                          <div className="flex w-full space-x-4">
                            <button
                              onClick={resetState}
                              className="flex-1 py-3 bg-slate-800/80 hover:bg-slate-700/80 text-white rounded-xl transition-colors font-medium border border-white/5"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={submitAudio}
                              className="flex-1 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-900 rounded-xl transition-colors font-semibold shadow-lg shadow-cyan-500/30 flex justify-center items-center"
                            >
                              Process File
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {uploadStatus === "error" && (
                    <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
                      <p className="font-semibold mb-1">Failed to Process</p>
                      <p className="text-xs opacity-90">{uploadProgressMsg}</p>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-16 space-y-6">
                  {uploadStatus === "uploading" && (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    >
                      <Loader2
                        className={`w-16 h-16 ${type === "upload" ? "text-cyan-500" : "text-purple-500"}`}
                      />
                    </motion.div>
                  )}
                  {uploadStatus === "success" && (
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", bounce: 0.5 }}
                    >
                      <CheckCircle2 className="w-20 h-20 text-emerald-500" />
                    </motion.div>
                  )}
                  <div className="text-center">
                    <h3 className="text-xl font-bold text-white mb-2">
                      {uploadStatus === "success" ? "All Done!" : "Processing"}
                    </h3>
                    <p className="text-slate-400">{uploadProgressMsg}</p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
