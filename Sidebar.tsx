import React from "react";
import { Plus, MessageSquare, User, LogOut, Settings, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import toast from "react-hot-toast";
import { cn } from "@/src/lib/utils";
import { ChatThread, UserSession } from "@/src/types";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  threads: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (id: string) => void;
  onNewChat: () => void;
  user: UserSession | null;
  onLogout: () => void;
}

export default function Sidebar({
  isOpen,
  setIsOpen,
  threads,
  activeThreadId,
  onSelectThread,
  onNewChat,
  user,
  onLogout,
}: SidebarProps) {
  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 120 }}
            className="fixed inset-y-0 left-0 z-40 w-[260px] bg-[#161b22] border-r border-gray-800 flex flex-col md:relative"
          >
            {/* Header */}
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="text-xl">🧞</div>
                <h1 className="font-semibold text-sm tracking-tight text-white">Aladdin AI <span className="text-gray-500 font-normal">v3.0</span></h1>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-gray-400 hover:text-white transition-colors md:hidden"
              >
                <PanelLeftClose size={18} />
              </button>
            </div>

            {/* New Chat Button */}
            <div className="px-4 mb-4">
              <button
                onClick={onNewChat}
                className="w-full flex items-center gap-3 px-3 py-3 border border-gray-700 rounded-md hover:bg-gray-800 transition-colors text-sm font-medium text-gray-200"
              >
                <Plus size={16} /> New Chat
              </button>
            </div>

            {/* Chat History */}
            <div className="flex-1 overflow-y-auto px-2 space-y-1 custom-scrollbar">
              <div className="px-3 py-4 text-[11px] font-bold text-gray-500 uppercase tracking-widest">
                Recent Chats
              </div>
              {threads.length === 0 ? (
                <div className="px-3 py-4 text-xs text-gray-600 italic">
                  No history found
                </div>
              ) : (
                threads.map((thread) => (
                  <div
                    key={thread.id}
                    onClick={() => onSelectThread(thread.id)}
                    className={cn(
                      "group px-3 py-2 rounded-md flex items-center gap-3 cursor-pointer transition-colors",
                      activeThreadId === thread.id
                        ? "bg-gray-800 text-gray-100"
                        : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
                    )}
                  >
                    <MessageSquare size={14} className={cn(activeThreadId === thread.id ? "text-gray-300" : "text-gray-600")} />
                    <span className="text-sm truncate flex-1">{thread.title}</span>
                  </div>
                ))
              )}
            </div>

            {/* User Profile */}
            <div className="mt-auto border-t border-gray-800 p-4 bg-[#161b22]">
              <div className="flex items-center gap-3 p-2 rounded-md bg-gray-800/50 mb-4 transition-all">
                <div className="w-8 h-8 rounded-sm bg-teal-600 flex items-center justify-center font-bold text-xs uppercase text-white shadow-lg">
                  {user?.email.substring(0, 2)}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="text-sm font-medium truncate text-gray-100">{user?.email.split('@')[0]}</p>
                  <p className="text-[10px] text-teal-400 font-semibold uppercase tracking-wider">Enterprise Plan</p>
                </div>
              </div>
              <div className="flex items-center justify-between text-[10px] text-gray-500 mb-2">
                <div className="flex items-center gap-1.5 px-1 py-0.5 bg-gray-800/30 rounded border border-gray-800">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="tracking-wide">Connected</span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-1 hover:text-red-400 transition-colors"
                  title="Logout"
                >
                  <LogOut size={12} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed top-4 left-4 z-50 p-2 bg-[#161b22] hover:bg-gray-800 text-gray-400 hover:text-white rounded-md border border-gray-700 transition-all shadow-xl"
        >
          <PanelLeftOpen size={18} />
        </button>
      )}
    </>
  );
}
