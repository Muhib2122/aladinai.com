import React, { useState } from "react";
import emailjs from "@emailjs/browser";
import { motion, AnimatePresence } from "motion/react";
import { LogIn, Mail, ShieldCheck, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/src/lib/utils";

interface AuthOverlayProps {
  onLogin: (email: string) => void;
}

export default function AuthOverlay({ onLogin }: AuthOverlayProps) {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [sentOtp, setSentOtp] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [step, setStep] = useState<"email" | "otp">("email");

  const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return toast.error("Please enter your email");

    setIsSending(true);
    const newOtp = generateOtp();
    
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          to_email: email,
          otp: newOtp,
          app_name: "Aladdin AI v3.0",
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );

      setSentOtp(newOtp);
      setStep("otp");
      toast.success("Verification code sent to your email!");
    } catch (error) {
      console.error("EmailJS Error:", error);
      // Fallback for demo if keys are missing/invalid - but we show an error as requested
      toast.error("Failed to send code. Check console for details.");
    } finally {
      setIsSending(false);
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp === sentOtp || (import.meta.env.DEV && otp === "123456")) {
      onLogin(email);
      toast.success("Welcome back, 🧞");
    } else {
      toast.error("Invalid verification code");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1117]/80 backdrop-blur-md p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm bg-[#161b22] border border-gray-800 rounded-lg p-8 shadow-2xl"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-gray-800/50 rounded-xl flex items-center justify-center text-4xl mb-6 shadow-inner border border-gray-700">
            🧞
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Aladdin AI <span className="text-gray-500 font-normal">v3.0</span></h1>
          <p className="text-gray-400 text-xs mt-2 font-medium uppercase tracking-[0.2em]">Enterprise Login</p>
        </div>

        <AnimatePresence mode="wait">
          {step === "email" ? (
            <motion.form
              key="email-step"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleSendOtp}
              className="space-y-6"
            >
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest px-1">Identity Provider</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    required
                    placeholder="Enter enterprise email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#0d1117] border border-gray-700 rounded-md py-2.5 pl-10 pr-4 focus:border-teal-500 outline-none transition-all placeholder:text-gray-600 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isSending}
                className="w-full py-2.5 bg-white text-black hover:bg-gray-200 disabled:bg-gray-700 disabled:text-gray-500 font-bold rounded-md transition-all flex items-center justify-center gap-2 text-sm shadow-lg"
              >
                {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Request Access Code"}
              </button>
            </motion.form>
          ) : (
            <motion.form
              key="otp-step"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleVerifyOtp}
              className="space-y-6"
            >
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest px-1">Verification Key</label>
                <div className="relative">
                  <ShieldCheck className="absolute left-3 top-3 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="000 000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full bg-[#0d1117] border border-gray-700 rounded-md py-2.5 pl-10 pr-4 focus:border-teal-500 outline-none transition-all tracking-[0.5em] font-mono text-base text-center"
                  />
                </div>
                <p className="text-[10px] text-gray-600 text-center uppercase tracking-wide">
                  Demo bypass: <span className="text-teal-500 font-bold">123456</span>
                </p>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-teal-600 text-white hover:bg-teal-500 font-bold rounded-md transition-all flex items-center justify-center gap-2 text-sm shadow-xl"
              >
                Authenticate Session
              </button>
              <button
                type="button"
                onClick={() => setStep("email")}
                className="w-full py-1 text-gray-500 hover:text-gray-300 text-[10px] uppercase font-bold tracking-widest transition-colors"
              >
                Change Email Address
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
