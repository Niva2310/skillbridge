/**
 * frontend/src/pages/Register.jsx
 */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, User, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/common/UI";

const ROLES = [
  { value: "student", label: "🎓 Student", desc: "I'm looking to learn and grow" },
  { value: "mentor",  label: "🧑‍💼 Mentor",  desc: "I want to guide students" },
];

export default function Register() {
  const [form,    setForm]    = useState({ name: "", email: "", password: "", role: "student" });
  const [show,    setShow]    = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors,  setErrors]  = useState({});
  const { register, loginWithGoogle } = useAuth();
  const nav = useNavigate();

  const validate = () => {
    const e = {};
    if (!form.name  || form.name.trim().length < 2) e.name     = "Name must be at least 2 characters";
    if (!form.email)                                 e.email    = "Email is required";
    if (!form.password || form.password.length < 6) e.password = "Password must be at least 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form);
      nav("/dashboard");
    } catch (err) {
      const msg = err.response?.data?.error || "Registration failed";
      if (msg.includes("already exists")) setErrors({ email: "An account with this email already exists" });
      else setErrors({ general: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f1a] flex items-center justify-center px-4 py-10">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-purple-600/15 blur-[120px]" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-indigo-600/15 blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="w-full max-w-[440px] bg-[rgba(17,24,39,0.95)] border border-[rgba(99,130,255,0.15)] rounded-2xl p-10 shadow-2xl relative z-10"
      >
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-lg font-bold text-white mx-auto mb-4">SB</div>
          <h1 className="text-xl font-bold text-white">Create your account</h1>
          <p className="text-sm text-slate-500 mt-1">Join 12,000+ students on SkillBridge</p>
        </div>

        {errors.general && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {errors.general}
          </div>
        )}

        {/* Role selector */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {ROLES.map((r) => (
            <button
              key={r.value} type="button"
              onClick={() => setForm({ ...form, role: r.value })}
              className={`p-3 rounded-xl border text-left transition-all
                          ${form.role === r.value
                            ? "bg-[rgba(99,130,255,0.12)] border-indigo-500 text-white"
                            : "bg-[#1a2236] border-[rgba(99,130,255,0.12)] text-slate-400 hover:border-indigo-500/40"}`}
            >
              <div className="text-[13px] font-semibold mb-0.5">{r.label}</div>
              <div className="text-[11px] opacity-60">{r.desc}</div>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Name */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Full Name</label>
            <div className="relative">
              <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="text" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Arjun Kumar"
                className={`w-full bg-[#1a2236] border rounded-xl pl-10 pr-4 py-2.5 text-[13px] text-white
                            placeholder:text-slate-600 outline-none transition-all
                            ${errors.name ? "border-red-500/50" : "border-[rgba(99,130,255,0.15)] focus:border-indigo-500"}`}
              />
            </div>
            {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
          </div>

          {/* Email */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Email</label>
            <div className="relative">
              <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="email" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className={`w-full bg-[#1a2236] border rounded-xl pl-10 pr-4 py-2.5 text-[13px] text-white
                            placeholder:text-slate-600 outline-none transition-all
                            ${errors.email ? "border-red-500/50" : "border-[rgba(99,130,255,0.15)] focus:border-indigo-500"}`}
              />
            </div>
            {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">Password</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type={show ? "text" : "password"} value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min. 6 characters"
                className={`w-full bg-[#1a2236] border rounded-xl pl-10 pr-10 py-2.5 text-[13px] text-white
                            placeholder:text-slate-600 outline-none transition-all
                            ${errors.password ? "border-red-500/50" : "border-[rgba(99,130,255,0.15)] focus:border-indigo-500"}`}
              />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                {show ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
          </div>

          <Button type="submit" className="w-full" loading={loading}>Create Account</Button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-[rgba(99,130,255,0.1)]" />
          <span className="text-xs text-slate-600">or</span>
          <div className="flex-1 h-px bg-[rgba(99,130,255,0.1)]" />
        </div>

        <button
          onClick={async () => { try { await loginWithGoogle(); nav("/dashboard"); } catch {} }}
          className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl
                     bg-[#1a2236] border border-[rgba(99,130,255,0.15)] text-[13px] font-semibold
                     text-slate-300 hover:border-indigo-500/50 transition-all"
        >
          <svg width="16" height="16" viewBox="0 0 18 18"><path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/><path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/><path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/></svg>
          Continue with Google
        </button>

        <p className="text-center text-[12px] text-slate-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-indigo-400 font-semibold hover:underline">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
