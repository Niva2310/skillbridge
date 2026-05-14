/**
 * frontend/src/pages/ForgotPassword.jsx
 */

import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { authApi } from "../utils/api";
import { Button } from "../components/common/UI";

export default function ForgotPassword() {
  const [email,   setEmail]   = useState("");
  const [sent,    setSent]    = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) { setError("Email is required"); return; }
    setLoading(true);
    try {
      await authApi.forgotPassword({ email });
      setSent(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f1a] flex items-center justify-center px-4">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-indigo-600/10 blur-[120px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-[380px] bg-[rgba(17,24,39,0.95)] border border-[rgba(99,130,255,0.15)]
                   rounded-2xl p-10 shadow-2xl relative z-10"
      >
        <Link
          to="/login"
          className="flex items-center gap-1.5 text-[12px] text-slate-500 hover:text-white
                     transition-colors mb-6"
        >
          <ArrowLeft size={13} /> Back to login
        </Link>

        {sent ? (
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={26} className="text-emerald-400" />
            </div>
            <h1 className="text-[18px] font-bold text-white mb-2">Check your inbox</h1>
            <p className="text-[13px] text-slate-400 leading-relaxed mb-6">
              We've sent a password reset link to <strong className="text-white">{email}</strong>.
              The link expires in 1 hour.
            </p>
            <p className="text-[12px] text-slate-600">
              Didn't receive it?{" "}
              <button
                onClick={() => setSent(false)}
                className="text-indigo-400 hover:underline"
              >
                Try again
              </button>
            </p>
          </div>
        ) : (
          <>
            <div className="text-center mb-7">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500
                              flex items-center justify-center text-lg font-bold text-white
                              mx-auto mb-4">
                SB
              </div>
              <h1 className="text-[19px] font-bold text-white">Forgot your password?</h1>
              <p className="text-[13px] text-slate-500 mt-1">
                Enter your email and we'll send a reset link.
              </p>
            </div>

            {error && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-[13px]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-5">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                  Email address
                </label>
                <div className="relative">
                  <Mail
                    size={14}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(""); }}
                    placeholder="you@example.com"
                    className="w-full bg-[#1a2236] border border-[rgba(99,130,255,0.15)] rounded-xl
                               pl-10 pr-4 py-2.5 text-[13px] text-white placeholder:text-slate-600
                               outline-none focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" loading={loading}>
                Send Reset Link
              </Button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}
