/**
 * frontend/src/pages/AdminPanel.jsx
 */
import { useEffect, useState } from "react";
import { Search, Shield, Trash2, Edit2, CheckCircle, XCircle } from "lucide-react";
import { adminApi } from "../utils/api";
import { Card, StatCard, Badge, Button, SectionHeader, PageHeader, LoadingSpinner } from "../components/common/UI";
import toast from "react-hot-toast";

const ROLE_BADGE = { student: "blue", mentor: "purple", admin: "red" };
const STATUS_BADGE = { active: "green", pending: "yellow", inactive: "red" };

const DEMO_USERS = [
  { _id:"1", name:"Arjun Kumar",   email:"arjun@example.com", role:"student", profile_complete:78, is_active:true,  created_at:"2025-01-15" },
  { _id:"2", name:"Priya Verma",   email:"priya@example.com", role:"mentor",  profile_complete:95, is_active:true,  created_at:"2024-11-10" },
  { _id:"3", name:"Rohan Mehta",   email:"rohan@example.com", role:"mentor",  profile_complete:90, is_active:true,  created_at:"2024-09-01" },
  { _id:"4", name:"Sneha Nair",    email:"sneha@example.com", role:"student", profile_complete:45, is_active:false, created_at:"2025-02-20" },
  { _id:"5", name:"Admin User",    email:"admin@sb.dev",      role:"admin",   profile_complete:40, is_active:true,  created_at:"2024-01-01" },
];

const DEMO_REPORTS = [
  { _id:"r1", type:"spam",          target_type:"project",     reason:"Spam listing",          report_count:3, status:"pending" },
  { _id:"r2", type:"inappropriate", target_type:"mentor",      reason:"Inappropriate content", report_count:1, status:"pending" },
  { _id:"r3", type:"fake",          target_type:"opportunity", reason:"Fake company",           report_count:5, status:"pending" },
];

export default function AdminPanel() {
  const [stats,   setStats]   = useState(null);
  const [users,   setUsers]   = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [roleFilter, setRole] = useState("");
  const [resolving, setRes]   = useState(null);

  useEffect(() => {
    Promise.all([
      adminApi.stats(),
      adminApi.users({ per_page: 20 }),
      adminApi.reports("pending"),
    ])
      .then(([s, u, r]) => {
        setStats(s.data);
        setUsers(u.data.users || []);
        setReports(r.data.reports || []);
      })
      .catch(() => {
        setUsers(DEMO_USERS);
        setReports(DEMO_REPORTS);
        setStats({ students: 12482, mentors: 854, opportunities: 2410, projects: 347, applications: 5820, pending_reports: 3 });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleToggleUser = async (id, current) => {
    try {
      await adminApi.updateUser(id, { is_active: !current });
      setUsers((p) => p.map((u) => u._id === id ? { ...u, is_active: !current } : u));
      toast.success(`User ${current ? "deactivated" : "activated"}`);
    } catch { toast.error("Action failed"); }
  };

  const handleReport = async (id, action) => {
    setRes(id);
    try {
      await adminApi.resolveRep(id, { action });
      setReports((p) => p.filter((r) => r._id !== id));
      toast.success(`Report ${action === "resolve" ? "resolved" : "dismissed"}`);
    } catch { toast.error("Action failed"); }
    finally { setRes(null); }
  };

  const filtered = users.filter((u) =>
    (u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())) &&
    (!roleFilter || u.role === roleFilter)
  );

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-xl bg-red-500/20 flex items-center justify-center">
          <Shield size={16} className="text-red-400" />
        </div>
        <PageHeader title="Admin Panel" subtitle="Platform management and moderation" />
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard icon="🎓" value={stats.students?.toLocaleString()}    label="Total Students"  delta="↑ 342 this week" glowColor="#6382ff" />
          <StatCard icon="🧑‍💼" value={stats.mentors?.toLocaleString()}     label="Active Mentors"  delta="↑ 12 new"        glowColor="#a78bfa" />
          <StatCard icon="💼" value={stats.opportunities?.toLocaleString()} label="Opportunities"  delta="↑ 48 added"      glowColor="#38bdf8" />
          <StatCard icon="⚠️" value={stats.pending_reports}              label="Pending Reports" delta="Review needed" deltaUp={false} glowColor="#f87171" />
        </div>
      )}

      {loading ? <LoadingSpinner /> : (
        <>
          {/* User management */}
          <Card className="mb-5">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <SectionHeader title="User Management" subtitle={`${filtered.length} users`} />
              <div className="flex gap-2 flex-wrap">
                <div className="flex items-center gap-2 bg-[#1a2236] border border-[rgba(99,130,255,0.12)] rounded-xl px-3 py-2">
                  <Search size={13} className="text-slate-500" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search users…" className="bg-transparent outline-none text-[13px] text-white placeholder:text-slate-600 w-36" />
                </div>
                <select value={roleFilter} onChange={(e) => setRole(e.target.value)}
                  className="bg-[#1a2236] border border-[rgba(99,130,255,0.12)] rounded-xl px-3 py-2 text-[13px] text-white outline-none">
                  <option value="">All Roles</option>
                  <option value="student">Student</option>
                  <option value="mentor">Mentor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-[rgba(99,130,255,0.08)]">
                    {["Name", "Role", "Joined", "Completion", "Status", "Actions"].map((h) => (
                      <th key={h} className="text-left py-2.5 px-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u._id} className="border-b border-[rgba(99,130,255,0.04)] hover:bg-[#1a2236] transition-colors">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                            {u.name?.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold">{u.name}</p>
                            <p className="text-[11px] text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3"><Badge variant={ROLE_BADGE[u.role] || "blue"}>{u.role}</Badge></td>
                      <td className="py-3 px-3 text-slate-500 text-[12px]">{u.created_at ? new Date(u.created_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : "—"}</td>
                      <td className="py-3 px-3"><span className="text-indigo-400 font-semibold">{u.profile_complete || 0}%</span></td>
                      <td className="py-3 px-3">
                        <Badge variant={u.is_active ? "green" : "red"}>{u.is_active ? "Active" : "Inactive"}</Badge>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex gap-1.5">
                          <button className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-400 hover:bg-[#1e2b42] transition-all"><Edit2 size={13} /></button>
                          <button onClick={() => handleToggleUser(u._id, u.is_active)}
                            className={`p-1.5 rounded-lg transition-all ${u.is_active ? "text-slate-500 hover:text-red-400 hover:bg-[#1e2b42]" : "text-slate-500 hover:text-green-400 hover:bg-[#1e2b42]"}`}>
                            {u.is_active ? <XCircle size={13} /> : <CheckCircle size={13} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Reports */}
          <Card>
            <SectionHeader title="Reported Content" action={<Badge variant="red">{reports.length} pending</Badge>} />
            {reports.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm">✅ No pending reports</div>
            ) : (
              <div className="space-y-3">
                {reports.map((r) => (
                  <div key={r._id} className="flex items-start gap-3 p-3 bg-[#1a2236] rounded-xl border border-[rgba(99,130,255,0.08)]">
                    <div className="w-8 h-8 rounded-full bg-red-500/15 flex items-center justify-center text-sm flex-shrink-0">⚠️</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold capitalize">{r.type} · {r.target_type}</p>
                      <p className="text-[12px] text-slate-400 mt-0.5">{r.reason}</p>
                      <p className="text-[11px] text-slate-600 mt-0.5">Reported {r.report_count} time{r.report_count > 1 ? "s" : ""}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" loading={resolving === r._id} onClick={() => handleReport(r._id, "dismiss")}>Dismiss</Button>
                      <Button size="sm" variant="danger"  loading={resolving === r._id} onClick={() => handleReport(r._id, "resolve")}>Resolve</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
