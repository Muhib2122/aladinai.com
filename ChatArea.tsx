import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Send, Image as ImageIcon, Loader2, Sparkles, User, BrainCircuit, Globe } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/src/lib/utils";
import { Message } from "@/src/types";
import toast from "react-hot-toast";

interface ChatAreaProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  isLoading: boolean;
  activeThreadTitle: string;
}

export default function ChatArea({
  messages,
  onSendMessage,
  isLoading,
  activeThreadTitle,
}: ChatAreaProps) {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const adjustHeight = () => {
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 200)}px`;
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0d1117] relative overflow-hidden font-sans">
      {/* Header */}
      <header className="h-14 border-b border-gray-800 flex items-center justify-between px-6 bg-[#0d1117]/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🧞</span>
            <h1 className="font-semibold text-sm tracking-tight text-white">
              Aladdin AI <span className="text-gray-500 font-normal">v3.0</span>
              {activeThreadTitle && <span className="mx-2 text-gray-700">|</span>}
              <span className="text-gray-400 font-medium truncate max-w-[150px] inline-block align-bottom">{activeThreadTitle}</span>
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-gray-800/40 px-3 py-1.5 rounded-full border border-gray-700">
          <span className="text-[10px] font-bold uppercase tracking-widest text-teal-400">Model</span>
          <span className="text-xs font-medium text-gray-300">llama-3.3-70b-versatile</span>
        </div>
      </header>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 md:px-0 py-8 scroll-smooth custom-scrollbar"
      >
        <div className="max-w-3xl mx-auto space-y-12 pb-32">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-8 py-12">
              <div className="w-16 h-16 bg-gray-800/50 rounded-2xl flex items-center justify-center text-4xl shadow-inner border border-gray-800">
                🧞
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-white tracking-tight">
                  How can I help you today?
                </h1>
                <p className="text-gray-500 mt-2 text-sm max-w-sm mx-auto">
                  Powered by Enterprise intelligence for complex tasks and photorealistic generation.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg">
                {[
                  "Generate a realistic image of a sci-fi city",
                  "Explain quantum computing in simple terms",
                  "Compare Llama-3.3 vs GPT-4o",
                  "Write a clean architecture plan for a CRM"
                ].map((hint) => (
                  <button
                    key={hint}
                    onClick={() => setInput(hint)}
                    className="px-4 py-3 bg-gray-800/30 border border-gray-800 rounded-lg text-left text-xs text-gray-400 hover:bg-gray-800/50 hover:text-gray-100 transition-all"
                  >
                    {hint}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-4 w-full",
                  message.role === "assistant" && "bg-gray-800/20 p-6 rounded-xl border border-gray-800/30"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-sm shrink-0 flex items-center justify-center text-sm font-bold shadow-md",
                  message.role === "user" ? "bg-gray-600 text-white" : "bg-teal-700 text-lg"
                )}>
                  {message.role === "user" ? "JD" : "🧞"}
                </div>
                
                <div className="flex-1 min-w-0 space-y-4">
                  {message.type === "image" ? (
                    <div className="space-y-4 max-w-xl">
                      <div className="rounded-lg overflow-hidden border border-gray-700 shadow-2xl group relative">
                        <img
                          src={message.imageUrl}
                          alt="Generated"
                          className="w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                           <span className="text-[10px] text-white font-mono uppercase tracking-widest bg-black/60 px-3 py-1 rounded">Pollinations v3.0 Render</span>
                        </div>
                      </div>
                      <p className="text-sm italic text-gray-500">"{message.content}"</p>
                    </div>
                  ) : (
                    <div className="markdown-body">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
          {isLoading && (
            <div className="flex gap-4 w-full bg-gray-800/20 p-6 rounded-xl border border-gray-800/30">
              <div className="w-8 h-8 rounded-sm bg-teal-700 shrink-0 flex items-center justify-center text-lg shadow-md">
                🧞
              </div>
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5">
                  <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce"></div>
                </div>
                <span className="text-[11px] text-gray-500 font-medium uppercase tracking-widest italic">Gathering Intelligence...</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="p-6 pt-0 bg-gradient-to-t from-[#0d1117] via-[#0d1117] to-transparent sticky bottom-0 z-20">
        <div className="max-w-3xl mx-auto relative group">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              adjustHeight();
            }}
            onKeyDown={handleKeyDown}
            placeholder="Message Aladdin AI v3.0..."
            className="w-full bg-[#2F2F2F] text-gray-100 rounded-xl py-4 pl-4 pr-14 focus:outline-none focus:ring-1 focus:ring-gray-600 resize-none shadow-2xl placeholder:text-gray-500 text-sm leading-relaxed"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className={cn(
              "absolute right-3 bottom-3 p-2 rounded-lg transition-all flex items-center justify-center",
              input.trim() && !isLoading
                ? "bg-white text-black hover:bg-gray-200 shadow-xl scale-100"
                : "text-gray-600 opacity-20 cursor-not-allowed scale-90"
            )}
          >
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : (
              <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
            )}
          </button>
        </div>
        <p className="text-center text-[10px] text-gray-600 mt-4 font-medium tracking-tight">
          Aladdin AI can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}
