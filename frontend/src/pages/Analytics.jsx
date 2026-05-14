/**
 * frontend/src/pages/Analytics.jsx
 */
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, StatCard, SectionHeader, ProgressBar, PageHeader } from "../components/common/UI";

const GROWTH = [
  { month: "Jan", score: 45 }, { month: "Feb", score: 52 },
  { month: "Mar", score: 58 }, { month: "Apr", score: 65 },
  { month: "May", score: 72 }, { month: "Jun", score: 78 },
];

const HOURS = [
  { week: "Wk1", hours: 18 }, { week: "Wk2", hours: 22 },
  { week: "Wk3", hours: 15 }, { week: "Wk4", hours: 28 },
  { week: "Wk5", hours: 31 }, { week: "Wk6", hours: 25 },
];

const PLATFORM_GROWTH = [
  { month: "Jan", students: 8200, mentors: 600 }, { month: "Feb", students: 9100, mentors: 680 },
  { month: "Mar", students: 10200, mentors: 740 },{ month: "Apr", students: 11400, mentors: 800 },
  { month: "May", students: 12482, mentors: 854 },
];

const SKILL_PIE = [
  { name: "Frontend",    value: 35, color: "#6382ff" },
  { name: "Backend",     value: 30, color: "#a78bfa" },
  { name: "DevOps",      value: 15, color: "#38bdf8" },
  { name: "AI/ML",       value: 12, color: "#10d9a8" },
  { name: "Design",      value: 8,  color: "#f59e0b" },
];

const TT = {
  contentStyle: { background: "#1a2236", border: "1px solid rgba(99,130,255,0.2)", borderRadius: 10, fontSize: 12 },
  labelStyle:   { color: "#8fa3c8" },
  itemStyle:    { color: "#e8edf7" },
};

export default function Analytics() {
  return (
    <div>
      <PageHeader title="Analytics" subtitle="Track your growth, applications and career readiness" />

      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon="🎯" value="78%"  label="Career Readiness"  delta="↑ 12% this month" glowColor="#6382ff" />
        <StatCard icon="⏱️" value="340"  label="Hours Learned"     delta="↑ 28h this week"  glowColor="#10d9a8" />
        <StatCard icon="📬" value="5"    label="Applications Sent" delta="2 shortlisted"     glowColor="#f59e0b" />
        <StatCard icon="🎁" value="3"    label="Offers Received"   delta="+1 this week"      glowColor="#a78bfa" />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <Card>
          <SectionHeader title="Career Readiness Growth" subtitle="Last 6 months" />
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={GROWTH}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6382ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6382ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(99,130,255,0.07)" />
              <XAxis dataKey="month" tick={{ fill:"#5b7297", fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0,100]} tick={{ fill:"#5b7297", fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip {...TT} />
              <Area type="monotone" dataKey="score" stroke="#6382ff" strokeWidth={2} fill="url(#g1)" dot={{ r:3, fill:"#6382ff" }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <SectionHeader title="Learning Hours per Week" />
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={HOURS} barSize={30}>
              <CartesianGrid vertical={false} stroke="rgba(99,130,255,0.07)" />
              <XAxis dataKey="week" tick={{ fill:"#5b7297", fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:"#5b7297", fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip {...TT} />
              <Bar dataKey="hours" fill="url(#barG)" radius={[6,6,0,0]} />
              <defs>
                <linearGradient id="barG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"  stopColor="#a78bfa" />
                  <stop offset="100%" stopColor="#6382ff" stopOpacity={0.7} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <Card>
          <SectionHeader title="Application Funnel" />
          <div className="space-y-4 mt-2">
            {[
              { label: "Applied",      count: 5, pct: 100, color: "indigo" },
              { label: "Shortlisted",  count: 3, pct: 60,  color: "teal" },
              { label: "Interviewed",  count: 2, pct: 40,  color: "green" },
              { label: "Offers",       count: 1, pct: 20,  color: "amber" },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-[13px] font-semibold">{row.label}</span>
                  <span className="text-[13px] font-bold text-white">{row.count}</span>
                </div>
                <ProgressBar value={row.pct} color={row.color} height="h-2" />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionHeader title="Skills Distribution" />
          <div className="flex items-center gap-4">
            <ResponsiveContainer width="55%" height={200}>
              <PieChart>
                <Pie data={SKILL_PIE} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {SKILL_PIE.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip {...TT} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2">
              {SKILL_PIE.map((s) => (
                <div key={s.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: s.color }} />
                  <span className="text-[12px] text-slate-400">{s.name}</span>
                  <span className="text-[12px] font-bold ml-auto">{s.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Platform growth (visible to all for context) */}
      <Card>
        <SectionHeader title="Platform Growth" subtitle="Students & Mentors over time" />
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={PLATFORM_GROWTH}>
            <defs>
              <linearGradient id="pg1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#6382ff" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#6382ff" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="pg2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#a78bfa" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(99,130,255,0.07)" />
            <XAxis dataKey="month" tick={{ fill:"#5b7297", fontSize:11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill:"#5b7297", fontSize:11 }} axisLine={false} tickLine={false} />
            <Tooltip {...TT} />
            <Legend wrapperStyle={{ fontSize:11, color:"#5b7297" }} />
            <Area type="monotone" dataKey="students" name="Students" stroke="#6382ff" strokeWidth={2} fill="url(#pg1)" />
            <Area type="monotone" dataKey="mentors"  name="Mentors"  stroke="#a78bfa" strokeWidth={2} fill="url(#pg2)" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}
