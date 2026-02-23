"use client";

import { motion } from "framer-motion";
import { Send, Bot, User as UserIcon, Loader2, Trash2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import {
  fetchChatMessages,
  sendChatMessage,
  clearChatHistory,
} from "@/lib/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Message {
  id: string;
  sender: "ai" | "user";
  text: string;
}

interface RecordingChatProps {
  recordingId: string;
}

export function RecordingChat({ recordingId }: RecordingChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial welcome message
  const initialMessage: Message = {
    id: "welcome",
    sender: "ai",
    text: "Hi! I'm Voxa. I've analyzed this recording. You can ask me anything about the discussion, decisions, or action items.",
  };

  // Fetch chat history on mount
  useEffect(() => {
    const loadMessages = async () => {
      try {
        setIsInitialLoading(true);
        const chatMessages = await fetchChatMessages(recordingId);

        if (chatMessages.length === 0) {
          // No messages yet, show welcome
          setMessages([initialMessage]);
        } else {
          // Convert backend messages to frontend format
          setMessages(
            chatMessages.map((msg) => ({
              id: msg.id.toString(),
              sender: msg.sender as "ai" | "user",
              text: msg.text,
            })),
          );
        }
      } catch (err) {
        console.error("Failed to load chat messages:", err);
        // If API fails, still show welcome message
        setMessages([initialMessage]);
      } finally {
        setIsInitialLoading(false);
      }
    };

    loadMessages();
  }, [recordingId]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue.trim();

    // Add user message immediately
    const newUserMsg: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: userText,
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setInputValue("");
    setIsLoading(true);
    setError(null);

    try {
      // Send to API and get AI response
      const response = await sendChatMessage(recordingId, userText);

      // Add AI response
      const newAIMsg: Message = {
        id: response.message.id.toString(),
        sender: "ai",
        text: response.message.text,
      };

      setMessages((prev) => [...prev, newAIMsg]);
    } catch (err) {
      console.error("Failed to send message:", err);
      setError("Failed to get response. Please try again.");

      // Show error message in chat
      const errorMsg: Message = {
        id: Date.now().toString(),
        sender: "ai",
        text: "Sorry, I couldn't process your question. Please try again.",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = async () => {
    if (!confirm("Are you sure you want to clear the chat history?")) return;

    try {
      await clearChatHistory(recordingId);
      setMessages([initialMessage]);
    } catch (err) {
      console.error("Failed to clear chat:", err);
      setError("Failed to clear chat history.");
    }
  };

  if (isInitialLoading) {
    return (
      <div className="flex flex-col h-full h-[500px] items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        <p className="mt-2 text-slate-400 text-sm">Loading chat...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full h-[500px]">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-cyan-400" />
          <span className="text-sm font-medium text-slate-300">
            Chat with Voxa
          </span>
        </div>
        <button
          onClick={handleClearChat}
          className="text-slate-500 hover:text-red-400 transition-colors p-1"
          title="Clear chat history"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex gap-3 ${msg.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.sender === "user"
                  ? "bg-gradient-to-br from-cyan-400 to-purple-600"
                  : "bg-slate-800 border border-white/10"
              }`}
            >
              {msg.sender === "user" ? (
                <UserIcon className="w-4 h-4 text-white" />
              ) : (
                <Bot className="w-4 h-4 text-cyan-400" />
              )}
            </div>

            {/* Message Bubble */}
            <div
              className={`max-w-[80%] rounded-2xl p-4 text-sm font-sans leading-relaxed ${
                msg.sender === "user"
                  ? "bg-cyan-500/10 border border-cyan-500/20 text-white rounded-tr-sm"
                  : "bg-slate-900/50 border border-white/5 text-slate-300 rounded-tl-sm"
              }`}
            >
              {msg.sender === "ai" ? (
                <div className="prose prose-invert prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5 prose-headings:my-2 prose-headings:text-white prose-strong:text-cyan-300 prose-code:text-cyan-300 prose-code:bg-slate-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-pre:bg-slate-950 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-lg prose-a:text-cyan-400 prose-blockquote:border-cyan-500/50 prose-blockquote:text-slate-400">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.text}
                  </ReactMarkdown>
                </div>
              ) : (
                msg.text
              )}
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3 flex-row"
          >
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-slate-800 border border-white/10">
              <Bot className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="bg-slate-900/50 border border-white/5 rounded-2xl rounded-tl-sm p-4">
              <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Error Message */}
      {error && (
        <div className="px-6 py-2">
          <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="px-6 pb-6 pt-2 border-t border-white/5">
        <form
          onSubmit={handleSendMessage}
          className="relative flex items-center"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about this recording..."
            disabled={isLoading}
            className="w-full bg-slate-900/50 border border-white/10 rounded-xl pl-4 pr-12 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 focus:bg-white/5 transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="absolute right-2 p-2 bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 rounded-lg transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
