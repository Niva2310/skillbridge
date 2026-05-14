/**
 * frontend/src/components/common/NotificationPanel.jsx
 * ──────────────────────────────────────────────────────
 * Dropdown notification panel rendered from AppLayout.
 */

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { Bell, Check, X } from "lucide-react";
import { usersApi } from "../../utils/api";
import { Badge } from "./UI";

const TYPE_ICON = {
  mentor_request_accepted: "🎓",
  session_booked:          "📅",
  project_join_approved:   "🚀",
  project_join_request:    "🤝",
  opportunity_match:       "💼",
  badge_earned:            "🏆",
  system:                  "🔔",
  default:                 "🔔",
};

export default function NotificationPanel({ onClose }) {
  const [notifs,  setNotifs]  = useState([]);
  const [loading, setLoading] = useState(true);
  const ref = useRef();

  useEffect(() => {
    usersApi.getNotifications()
      .then(({ data }) => setNotifs(data.notifications || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  const markRead = async (id) => {
    await usersApi.markRead(id).catch(() => {});
    setNotifs((prev) => prev.map((n) => n._id === id ? { ...n, read: true } : n));
  };

  const markAll = async () => {
    await usersApi.markRead().catch(() => {});
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifs.filter((n) => !n.read).length;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.97 }}
      transition={{ duration: 0.18 }}
      className="absolute top-12 right-0 w-80 bg-[#111827] border border-[rgba(99,130,255,0.15)]
                 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden z-50"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(99,130,255,0.1)]">
        <div className="flex items-center gap-2">
          <Bell size={14} className="text-indigo-400" />
          <span className="text-[13px] font-bold">Notifications</span>
          {unreadCount > 0 && (
            <Badge variant="blue">{unreadCount} new</Badge>
          )}
        </div>
        <div className="flex items-center gap-1">
          {unreadCount > 0 && (
            <button onClick={markAll} className="text-[11px] text-indigo-400 hover:underline mr-2">
              Mark all read
            </button>
          )}
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X size={14} />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="max-h-80 overflow-y-auto">
        {loading ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading…</div>
        ) : notifs.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-2xl mb-2">🔔</p>
            <p className="text-sm text-slate-500">You're all caught up!</p>
          </div>
        ) : (
          notifs.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.read && markRead(n._id)}
              className={`flex items-start gap-3 px-4 py-3 border-b border-[rgba(99,130,255,0.05)]
                          transition-colors cursor-pointer
                          ${n.read ? "" : "bg-[rgba(99,130,255,0.04)] hover:bg-[rgba(99,130,255,0.08)]"}`}
            >
              <div className="w-8 h-8 rounded-full bg-[#1a2236] flex items-center justify-center
                              text-sm flex-shrink-0">
                {TYPE_ICON[n.type] || TYPE_ICON.default}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-[12.5px] font-semibold truncate ${n.read ? "text-slate-400" : "text-white"}`}>
                  {n.title}
                </p>
                <p className="text-[11.5px] text-slate-500 line-clamp-2 mt-0.5">{n.message}</p>
                <p className="text-[10.5px] text-slate-600 mt-1">
                  {n.created_at ? new Date(n.created_at).toLocaleDateString() : ""}
                </p>
              </div>
              {!n.read && (
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 flex-shrink-0" />
              )}
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
