/**
 * frontend/src/components/common/AppLayout.jsx
 * ──────────────────────────────────────────────
 * Shell that wraps every authenticated page:
 * fixed sidebar on the left, topbar at top, page content on the right.
 */

import { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, User, Bot, GraduationCap, Rocket,
  Briefcase, BarChart3, Settings, Bell, Search,
  LogOut, Menu, X, ChevronRight, Shield,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import NotificationPanel from "./NotificationPanel";

const NAV = [
  { label: "Dashboard",    href: "/dashboard",   icon: LayoutDashboard, section: "Main" },
  { label: "My Profile",   href: "/profile",      icon: User,            section: "Main" },
  { label: "AI Advisor",   href: "/ai-skills",    icon: Bot,             section: "Learn" },
  { label: "Mentors",      href: "/mentors",       icon: GraduationCap,   section: "Learn" },
  { label: "Projects",     href: "/projects",      icon: Rocket,          section: "Learn" },
  { label: "Internships",  href: "/internships",   icon: Briefcase,       section: "Opportunities" },
  { label: "Analytics",    href: "/analytics",     icon: BarChart3,       section: "Opportunities" },
];

const ADMIN_NAV = { label: "Admin Panel", href: "/admin", icon: Shield, section: "Admin" };

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifOpen,   setNotifOpen]   = useState(false);
  const [search,      setSearch]      = useState("");

  const navItems = user?.role === "admin" ? [...NAV, ADMIN_NAV] : NAV;
  const sections = [...new Set(navItems.map((n) => n.section))];

  const initials = user?.name
    ? user.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <div className="flex min-h-screen bg-[#0b0f1a] text-[#e8edf7]">
      {/* ── Sidebar ── */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -240 }}
            animate={{ x: 0 }}
            exit={{ x: -240 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed top-0 left-0 bottom-0 w-60 z-50 flex flex-col
                       bg-[#111827] border-r border-[rgba(99,130,255,0.12)]"
          >
            {/* Logo */}
            <div className="flex items-center gap-3 px-5 py-6">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500
                              flex items-center justify-center text-sm font-bold text-white shadow-lg">
                SB
              </div>
              <span className="text-[17px] font-bold bg-gradient-to-r from-indigo-400 to-purple-400
                               bg-clip-text text-transparent">
                SkillBridge
              </span>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 overflow-y-auto">
              {sections.map((section) => (
                <div key={section} className="mb-5">
                  <p className="text-[10px] font-semibold tracking-widest text-slate-500
                                uppercase px-2 mb-2">
                    {section}
                  </p>
                  {navItems
                    .filter((n) => n.section === section)
                    .map(({ label, href, icon: Icon }) => (
                      <NavLink
                        key={href}
                        to={href}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5
                           text-[13.5px] font-medium transition-all duration-200
                           ${isActive
                             ? "bg-gradient-to-r from-[rgba(99,130,255,0.18)] to-[rgba(167,139,250,0.12)] text-white border border-[rgba(99,130,255,0.22)]"
                             : "text-slate-400 hover:bg-[#1a2236] hover:text-white"
                           }`
                        }
                      >
                        <Icon size={16} className="flex-shrink-0" />
                        {label}
                      </NavLink>
                    ))}
                </div>
              ))}
            </nav>

            {/* Profile card */}
            <div className="p-3 border-t border-[rgba(99,130,255,0.1)]">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#1a2236] cursor-pointer
                              hover:border hover:border-[rgba(99,130,255,0.2)] transition-all"
                   onClick={() => navigate("/profile")}>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500
                                flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                  {initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold truncate">{user?.name}</p>
                  <p className="text-[11px] text-slate-500 capitalize">{user?.role} · {user?.profile_complete || 0}%</p>
                </div>
                <ChevronRight size={14} className="text-slate-600" />
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 w-full px-3 py-2 mt-1 rounded-xl
                           text-[13px] text-slate-500 hover:text-red-400 hover:bg-[#1a2236] transition-all"
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Main area ── */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? "ml-60" : "ml-0"}`}>
        {/* Topbar */}
        <header className="h-[60px] sticky top-0 z-40 flex items-center gap-3 px-5
                           bg-[#111827] border-b border-[rgba(99,130,255,0.1)]">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="w-8 h-8 flex items-center justify-center rounded-lg
                       text-slate-400 hover:bg-[#1a2236] hover:text-white transition-all"
          >
            {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
          </button>

          <div className="flex-1" />

          {/* Search */}
          <div className="flex items-center gap-2 bg-[#1a2236] border border-[rgba(99,130,255,0.12)]
                          rounded-lg px-3 py-2 w-52">
            <Search size={13} className="text-slate-500 flex-shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search…"
              className="bg-transparent border-none outline-none text-[13px] text-[#e8edf7]
                         placeholder:text-slate-600 w-full"
            />
          </div>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#1a2236]
                         border border-[rgba(99,130,255,0.12)] text-slate-400
                         hover:border-indigo-500 hover:text-indigo-400 transition-all"
            >
              <Bell size={15} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full" />
            </button>
            <AnimatePresence>
              {notifOpen && (
                <NotificationPanel onClose={() => setNotifOpen(false)} />
              )}
            </AnimatePresence>
          </div>

          {/* Settings */}
          <button
            onClick={() => navigate("/profile")}
            className="w-9 h-9 flex items-center justify-center rounded-lg bg-[#1a2236]
                       border border-[rgba(99,130,255,0.12)] text-slate-400
                       hover:border-indigo-500 hover:text-indigo-400 transition-all"
          >
            <Settings size={15} />
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
