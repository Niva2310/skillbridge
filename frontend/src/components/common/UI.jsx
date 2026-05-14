/**
 * frontend/src/components/common/UI.jsx
 * ───────────────────────────────────────
 * All reusable base UI primitives used across the app.
 */

import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

// ── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, className = "", hover = false }) {
  return (
    <div
      className={`bg-[rgba(26,34,54,0.9)] border border-[rgba(99,130,255,0.12)]
                  rounded-2xl p-5 transition-all duration-250
                  ${hover ? "hover:border-[rgba(99,130,255,0.25)] hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/30 cursor-pointer" : ""}
                  ${className}`}
    >
      {children}
    </div>
  );
}

// ── StatCard ─────────────────────────────────────────────────────────────────
export function StatCard({ icon, value, label, delta, deltaUp = true, glowColor = "#6382ff" }) {
  return (
    <Card className="relative overflow-hidden">
      <div
        className="absolute -top-5 -right-5 w-20 h-20 rounded-full opacity-15 blur-2xl pointer-events-none"
        style={{ background: glowColor }}
      />
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg mb-3"
           style={{ background: `${glowColor}25` }}>
        {icon}
      </div>
      <div className="text-[26px] font-bold text-white">{value}</div>
      <div className="text-xs text-slate-500 mt-0.5">{label}</div>
      {delta && (
        <span className={`inline-flex items-center gap-1 text-[11px] font-semibold mt-2
                          px-2 py-0.5 rounded-full
                          ${deltaUp
                            ? "bg-[rgba(16,217,168,0.12)] text-[#10d9a8]"
                            : "bg-[rgba(248,113,113,0.12)] text-[#f87171]"}`}>
          {delta}
        </span>
      )}
    </Card>
  );
}

// ── Badge ─────────────────────────────────────────────────────────────────────
const BADGE_STYLES = {
  blue:   "bg-[rgba(99,130,255,0.15)]   text-indigo-400  border-[rgba(99,130,255,0.2)]",
  purple: "bg-[rgba(167,139,250,0.15)]  text-purple-400  border-[rgba(167,139,250,0.2)]",
  teal:   "bg-[rgba(56,189,248,0.15)]   text-sky-400     border-[rgba(56,189,248,0.2)]",
  green:  "bg-[rgba(16,217,168,0.15)]   text-emerald-400 border-[rgba(16,217,168,0.2)]",
  yellow: "bg-[rgba(245,158,11,0.15)]   text-amber-400   border-[rgba(245,158,11,0.2)]",
  red:    "bg-[rgba(248,113,113,0.15)]  text-red-400     border-[rgba(248,113,113,0.2)]",
};

export function Badge({ children, variant = "blue", className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full
                      text-[11px] font-semibold border
                      ${BADGE_STYLES[variant]} ${className}`}>
      {children}
    </span>
  );
}

// ── Button ────────────────────────────────────────────────────────────────────
export function Button({
  children, variant = "primary", size = "md",
  loading = false, disabled = false,
  className = "", onClick, type = "button",
}) {
  const sizes = { sm: "px-3.5 py-1.5 text-xs", md: "px-5 py-2.5 text-[13px]", lg: "px-7 py-3 text-[14px]" };
  const variants = {
    primary: "bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/20 hover:opacity-90",
    outline: "bg-transparent border border-[rgba(99,130,255,0.25)] text-slate-300 hover:border-indigo-500 hover:text-indigo-400",
    ghost:   "bg-transparent text-slate-400 hover:bg-[#1a2236] hover:text-white",
    danger:  "bg-[rgba(248,113,113,0.15)] border border-[rgba(248,113,113,0.25)] text-red-400 hover:bg-[rgba(248,113,113,0.25)]",
  };
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold
                  transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed
                  active:scale-[0.98] ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {loading && <Loader2 size={14} className="animate-spin" />}
      {children}
    </button>
  );
}

// ── ProgressBar ───────────────────────────────────────────────────────────────
export function ProgressBar({ value = 0, color = "indigo", height = "h-1.5", label, showValue = false }) {
  const colors = {
    indigo: "from-indigo-500 to-purple-500",
    teal:   "from-teal-500 to-sky-500",
    green:  "from-emerald-500 to-teal-500",
    amber:  "from-amber-500 to-orange-500",
  };
  return (
    <div>
      {(label || showValue) && (
        <div className="flex justify-between mb-1.5">
          {label && <span className="text-[13px] font-semibold">{label}</span>}
          {showValue && <span className="text-xs text-slate-500">{value}%</span>}
        </div>
      )}
      <div className={`w-full bg-[#1a2236] rounded-full overflow-hidden ${height}`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(value, 100)}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full rounded-full bg-gradient-to-r ${colors[color] || colors.indigo}`}
        />
      </div>
    </div>
  );
}

// ── SkillTag ──────────────────────────────────────────────────────────────────
export function SkillTag({ children, highlighted = false, onRemove }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium
                      border transition-all ${highlighted
                        ? "bg-[rgba(99,130,255,0.12)] border-[rgba(99,130,255,0.3)] text-indigo-300"
                        : "bg-[#1a2236] border-[rgba(99,130,255,0.1)] text-slate-400"}`}>
      {children}
      {onRemove && (
        <button onClick={onRemove} className="text-slate-500 hover:text-red-400 transition-colors ml-0.5">
          ×
        </button>
      )}
    </span>
  );
}

// ── SectionHeader ─────────────────────────────────────────────────────────────
export function SectionHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div>
        <h2 className="text-[16px] font-bold text-white">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

// ── FilterPills ───────────────────────────────────────────────────────────────
export function FilterPills({ options, active, onChange }) {
  return (
    <div className="flex flex-wrap gap-2 mb-5">
      {options.map((opt) => {
        const key = typeof opt === "string" ? opt : opt.value;
        const label = typeof opt === "string" ? opt : opt.label;
        return (
          <button
            key={key}
            onClick={() => onChange(key === active ? null : key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all
                        ${active === key
                          ? "bg-[rgba(99,130,255,0.15)] border-indigo-500 text-indigo-400"
                          : "bg-[#1a2236] border-[rgba(99,130,255,0.1)] text-slate-400 hover:border-indigo-500/50 hover:text-slate-300"}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

// ── PageHeader ────────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="text-xl font-bold text-white">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

// ── Input ─────────────────────────────────────────────────────────────────────
export function Input({ label, error, className = "", ...props }) {
  return (
    <div className="mb-4">
      {label && <label className="block text-xs font-semibold text-slate-400 mb-1.5">{label}</label>}
      <input
        className={`w-full bg-[#1a2236] border rounded-xl px-4 py-2.5 text-[13px] text-[#e8edf7]
                    placeholder:text-slate-600 outline-none transition-all
                    ${error
                      ? "border-red-500/50 focus:border-red-500"
                      : "border-[rgba(99,130,255,0.15)] focus:border-indigo-500"}
                    ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}

// ── Loading spinner overlay ───────────────────────────────────────────────────
export function LoadingSpinner({ message = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="w-8 h-8 rounded-full border-2 border-t-transparent border-indigo-500 animate-spin" />
      <p className="text-sm text-slate-400">{message}</p>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
export function EmptyState({ icon = "📭", title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-[15px] font-bold text-white mb-2">{title}</h3>
      {subtitle && <p className="text-sm text-slate-500 mb-5 max-w-xs">{subtitle}</p>}
      {action}
    </div>
  );
}
