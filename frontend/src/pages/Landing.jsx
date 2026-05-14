/**
 * frontend/src/pages/Landing.jsx
 * ────────────────────────────────
 * Public-facing marketing landing page.
 */

import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Star, Users, Briefcase, TrendingUp } from "lucide-react";
import { Button } from "../components/common/UI";

const FEATURES = [
  { icon: "🤖", title: "AI Skill Analysis",        color: "rgba(99,130,255,0.15)",
    desc: "Analyse your profile against 500+ industry roles. Get precise skill gaps and a personalised roadmap to close them." },
  { icon: "🎓", title: "Expert Mentorship",         color: "rgba(167,139,250,0.15)",
    desc: "Connect with 850+ verified mentors from Google, Microsoft, Razorpay. Book 1-on-1 sessions and get real guidance." },
  { icon: "🚀", title: "Project Collaboration",     color: "rgba(56,189,248,0.15)",
    desc: "Join real-world projects. Find teammates by skill, build a portfolio that stands out to recruiters." },
  { icon: "💼", title: "Internship Portal",         color: "rgba(16,217,168,0.15)",
    desc: "Curated internships, hackathons, and jobs from 300+ companies. Apply in one click with your SkillBridge profile." },
  { icon: "📊", title: "Progress Analytics",        color: "rgba(245,158,11,0.15)",
    desc: "Visual dashboards show skill growth, learning streaks, career readiness score, and application success rate." },
  { icon: "🏆", title: "Badges & Achievements",     color: "rgba(248,113,113,0.15)",
    desc: "Earn verifiable badges for completed courses, projects, and milestones. Showcase them on LinkedIn directly." },
];

const STATS = [
  { value: "12K+", label: "Active Students",  icon: Users },
  { value: "850+", label: "Expert Mentors",   icon: Star },
  { value: "2.4K", label: "Opportunities",    icon: Briefcase },
  { value: "94%",  label: "Placement Rate",   icon: TrendingUp },
];

const TESTIMONIALS = [
  { quote: "SkillBridge helped me identify that I needed Docker and Kubernetes. Within 3 months I landed my dream internship at Razorpay!", name: "Priya Sharma", role: "SDE Intern @ Razorpay", init: "PS", color: "from-indigo-500 to-purple-500" },
  { quote: "The mentor sessions were game-changing. My Google mentor reviewed my resume 3 times and coached me through system design.", name: "Rahul Kapoor", role: "Placed @ Microsoft", init: "RK", color: "from-sky-500 to-teal-500" },
  { quote: "Found my final year project team through SkillBridge. We built an ML model together and won a national hackathon!", name: "Ananya Nair", role: "AI/ML Enthusiast", init: "AN", color: "from-amber-500 to-orange-500" },
];

const fadeUp = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.5 } };

export default function Landing() {
  const nav = useNavigate();

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-[#e8edf7] overflow-x-hidden">

      {/* ── Navbar ── */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white">SB</div>
          <span className="text-[17px] font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">SkillBridge</span>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => nav("/login")}    className="text-[13px] text-slate-400 hover:text-white transition-colors px-4 py-2">Sign in</button>
          <button onClick={() => nav("/register")} className="text-[13px] font-semibold px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white hover:opacity-90 transition-all">Get Started</button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative flex flex-col items-center text-center px-6 pt-16 pb-24 overflow-hidden">
        {/* Orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-indigo-600/20 blur-[100px]" />
          <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-purple-600/20 blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-sky-600/10 blur-[80px]" />
        </div>

        <motion.div {...fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold mb-6">
          <Sparkles size={12} /> AI-Powered Career Development Platform
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="text-5xl md:text-6xl font-bold leading-[1.1] max-w-3xl mb-6"
        >
          Bridge Your Skills to{" "}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-sky-400 bg-clip-text text-transparent">
            Industry Success
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
          className="text-[17px] text-slate-400 max-w-xl leading-relaxed mb-10"
        >
          Identify skill gaps, connect with mentors, collaborate on real projects, and unlock internship opportunities — all in one intelligent platform.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
          className="flex items-center gap-4 flex-wrap justify-center mb-16"
        >
          <Button size="lg" onClick={() => nav("/register")}>
            🚀 Start for Free <ArrowRight size={16} />
          </Button>
          <Button size="lg" variant="outline" onClick={() => nav("/login")}>
            🤖 Try AI Advisor
          </Button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
          className="flex items-center gap-10 flex-wrap justify-center"
        >
          {STATS.map(({ value, label }) => (
            <div key={label} className="text-center">
              <div className="text-3xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">{value}</div>
              <div className="text-xs text-slate-500 mt-1">{label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ── Features ── */}
      <section className="px-6 py-20 max-w-6xl mx-auto">
        <motion.div {...fadeUp} className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Everything to go from student → professional</h2>
          <p className="text-slate-500 text-[15px]">A complete ecosystem designed to make you industry-ready</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="bg-[rgba(26,34,54,0.9)] border border-[rgba(99,130,255,0.12)] rounded-2xl p-6
                         hover:border-[rgba(99,130,255,0.25)] hover:-translate-y-1 hover:shadow-xl
                         hover:shadow-black/30 transition-all duration-300 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4"
                   style={{ background: f.color }}>
                {f.icon}
              </div>
              <h3 className="text-[15px] font-bold mb-3">{f.title}</h3>
              <p className="text-[13px] text-slate-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="px-6 py-20 max-w-5xl mx-auto">
        <motion.div {...fadeUp} className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Trusted by students at 200+ colleges</h2>
          <p className="text-slate-500">Real impact, real stories</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="bg-[rgba(26,34,54,0.9)] border border-[rgba(99,130,255,0.12)] rounded-2xl p-6"
            >
              <p className="text-[13px] text-slate-400 leading-relaxed italic mb-5">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-xs font-bold text-white`}>
                  {t.init}
                </div>
                <div>
                  <p className="text-[13px] font-semibold">{t.name}</p>
                  <p className="text-[11px] text-slate-500">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="px-6 py-20">
        <motion.div {...fadeUp} className="max-w-2xl mx-auto text-center bg-gradient-to-br from-[rgba(99,130,255,0.12)] to-[rgba(167,139,250,0.1)] border border-[rgba(99,130,255,0.25)] rounded-3xl p-14">
          <h2 className="text-3xl font-bold mb-4">Ready to become industry-ready?</h2>
          <p className="text-slate-400 mb-8">Join 12,000+ students building their dream careers with SkillBridge.</p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Button size="lg" onClick={() => nav("/register")}>🚀 Get Started Free</Button>
            <Button size="lg" variant="outline" onClick={() => nav("/login")}>Sign In</Button>
          </div>
        </motion.div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-[rgba(99,130,255,0.1)] px-8 py-8 text-center text-[12px] text-slate-600">
        © 2025 SkillBridge. Built with ❤️ to bridge academia and industry.
      </footer>
    </div>
  );
}
