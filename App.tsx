import React, { useState, useEffect, useCallback } from "react";
import { Toaster } from "react-hot-toast";
import { motion, AnimatePresence } from "motion/react";
import Sidebar from "./components/Sidebar";
import ChatArea from "./components/ChatArea";
import AuthOverlay from "./components/AuthOverlay";
import { Message, ChatThread, UserSession } from "./types";
import toast from "react-hot-toast";
import confetti from "canvas-confetti";

export default function App() {
  const [user, setUser] = useState<UserSession | null>(null);
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [isLoading, setIsLoading] = useState(false);

  // Load data from localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem("aladdin_user");
    const savedThreads = localStorage.getItem("aladdin_threads");

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedThreads) {
      const parsedThreads = JSON.parse(savedThreads);
      setThreads(parsedThreads);
      if (parsedThreads.length > 0) setActiveThreadId(parsedThreads[0].id);
    }
  }, []);

  // Save data to localStorage
  useEffect(() => {
    if (user) localStorage.setItem("aladdin_user", JSON.stringify(user));
    localStorage.setItem("aladdin_threads", JSON.stringify(threads));
  }, [user, threads]);

  const handleLogin = (email: string) => {
    const newUser = { email, isAuthenticated: true };
    setUser(newUser);
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#a855f7', '#6366f1', '#ffffff']
    });
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("aladdin_user");
    toast.success("Signed out successfully");
  };

  const onNewChat = () => {
    const newThread: ChatThread = {
      id: Date.now().toString(),
      title: "New Conversation",
      messages: [],
      updatedAt: Date.now(),
    };
    setThreads([newThread, ...threads]);
    setActiveThreadId(newThread.id);
    if (window.innerWidth <= 768) setIsSidebarOpen(false);
  };

  const activeThread = threads.find((t) => t.id === activeThreadId) || null;

  const handleSendMessage = async (content: string) => {
    if (!activeThreadId && threads.length === 0) {
      const newThreadId = Date.now().toString();
      const newThread: ChatThread = {
        id: newThreadId,
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        messages: [],
        updatedAt: Date.now(),
      };
      setThreads([newThread]);
      setActiveThreadId(newThreadId);
      // Wait for thread to be created in state
      setTimeout(() => processMessage(newThreadId, content), 0);
    } else {
      processMessage(activeThreadId!, content);
    }
  };

  const processMessage = async (threadId: string, content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: Date.now(),
    };

    // Update thread to add user message
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [...t.messages, userMessage],
              title: t.messages.length === 0 ? content.slice(0, 30) : t.title,
              updatedAt: Date.now(),
            }
          : t
      )
    );

    // Image Generation Logic (Polinations/Stable Diffusion)
    const imageMatch = content.toLowerCase().match(/(generate|create|make) (a|an|the|realistic )?image of (.+)/i);
    if (imageMatch) {
      setIsLoading(true);
      try {
        const topic = imageMatch[3];
        // Enhanced prompt for Pollinations
        const enhancedPrompt = encodeURIComponent(`${topic}, photorealistic, 4k, highly detailed, masterpiece, sharp focus, volumetric lighting`);
        const imageUrl = `https://pollinations.ai/p/${enhancedPrompt}?width=1024&height=1024&seed=${Math.floor(Math.random() * 1000000)}`;

        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: `I've generated a professional image of: ${topic}`,
          type: "image",
          imageUrl,
          timestamp: Date.now(),
        };

        setThreads((prev) =>
          prev.map((t) =>
            t.id === threadId ? { ...t, messages: [...t.messages, assistantMessage] } : t
          )
        );
      } catch (err) {
        toast.error("Failed to generate image");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // AI Generation Logic (Groq)
    setIsLoading(true);
    try {
      const thread = threads.find((t) => t.id === threadId);
      const history = (thread?.messages || []).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const systemPrompt = "You are Aladdin, a highly intelligent, realistic, and helpful AI assistant. Provide factual data and maintain a professional yet approachable tone. You are v3.0, powered by Llama-3.3-70b.";

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "system", content: systemPrompt }, ...history, { role: "user", content }],
          stream: true,
        }),
      });

      if (!response.ok) throw new Error("Network Response error");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantContent = "";
      
      const assistantMessageId = (Date.now() + 1).toString();
      
      // Initialize assistant message in thread
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  { id: assistantMessageId, role: "assistant", content: "", timestamp: Date.now() },
                ],
              }
            : t
        )
      );

      while (true) {
        const { done, value } = await reader!.read();
        if (done) break;

        const chunks = decoder.decode(value);
        const lines = chunks.split("\n\n");
        
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.replace("data: ", "");
            if (dataStr === "[DONE]") break;
            try {
              const { content } = JSON.parse(dataStr);
              assistantContent += content;
              
              // Update state with partial content
              setThreads((prev) =>
                prev.map((t) =>
                  t.id === threadId
                    ? {
                        ...t,
                        messages: t.messages.map((m) =>
                          m.id === assistantMessageId ? { ...m, content: assistantContent } : m
                        ),
                      }
                    : t
                )
              );
            } catch (e) {
              // Ignore parse errors for partial chunks
            }
          }
        }
      }
    } catch (error) {
      console.error("AI Error:", error);
      toast.error("Failed to connect to Aladdin Intelligence. Check API config.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#0d1117] text-gray-200 overflow-hidden font-sans">
      <Toaster position="top-right" toastOptions={{
        style: { 
          background: '#161b22', 
          color: '#e6edf3', 
          border: '1px border #30363d',
          fontSize: '13px',
          borderRadius: '6px'
        },
      }} />
      
      {!user && <AuthOverlay onLogin={handleLogin} />}

      <AnimatePresence>
        {user && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex w-full h-full"
          >
            <Sidebar
              isOpen={isSidebarOpen}
              setIsOpen={setIsSidebarOpen}
              threads={threads}
              activeThreadId={activeThreadId}
              onSelectThread={setActiveThreadId}
              onNewChat={onNewChat}
              user={user}
              onLogout={handleLogout}
            />
            <main className="flex-1 min-w-0 h-full relative">
              <ChatArea
                messages={activeThread?.messages || []}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                activeThreadTitle={activeThread?.title || "Aladdin AI v3.0"}
              />
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
