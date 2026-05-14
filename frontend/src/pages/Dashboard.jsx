/**
 * frontend/src/pages/Dashboard.jsx  — FIXED
 * ──────────────────────────────────────────
 * Uses REAL user data from backend. No hardcoded mock values.
 * Shows helpful onboarding when profile is empty.
 */

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import { WifiOff, RefreshCw, Plus, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { aiApi, opportunitiesApi, mentorsApi } from "../utils/api";
import {
  StatCard, Card, SectionHeader, ProgressBar,
  Badge, Button, PageHeader,
} from "../components/common/UI";

const TT = {
  contentStyle: { background:"#1a2236", border:"1px solid rgba(99,130,255,0.2)", borderRadius:10, fontSize:12 },
  labelStyle:   { color:"#8fa3c8" },
  itemStyle:    { color:"#e8edf7" },
};

const WEEK_DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const { user } = useAuth();
  const nav = useNavigate();

  const [recs,           setRecs]           = useState(null);
  const [recsLoading,    setRecsLoading]     = useState(true);
  const [recsError,      setRecsError]       = useState(null);
  const [recentOpps,     setRecentOpps]      = useState([]);
  const [sessions,       setSessions]        = useState([]);
  const [backendOnline,  setBackendOnline]   = useState(true);

  // ── Fetch data ─────────────────────────────────────────────────────────────
  useEffect(() => {
    // AI recommendations
    aiApi.recommendations()
      .then(({ data }) => { setRecs(data); setBackendOnline(true); })
      .catch((err) => {
        if (err.code === "ERR_NETWORK") { setBackendOnline(false); setRecsError("offline"); }
        else setRecsError("error");
      })
      .finally(() => setRecsLoading(false));

    // Recent opps (no ID needed — list call)
    opportunitiesApi.list({ per_page: 3 })
      .then(({ data }) => setRecentOpps(data.opportunities || []))
      .catch(() => {});

    // Sessions
    mentorsApi.mySessions()
      .then(({ data }) => setSessions(data.sessions || []))
      .catch(() => {});
  }, []);

  // ── Derived from REAL user object ──────────────────────────────────────────
  const firstName     = user?.name?.split(" ")[0] || "there";
  const skills        = user?.skills    || [];
  const badges        = user?.badges    || [];
  const completion    = user?.profile_complete || 0;
  const streak        = user?.streak    || 0;
  const careerGoal    = user?.career_goal || null;
  const hasResume     = !!user?.resume_url;
  const hasGithub     = !!user?.github;
  const hasLinkedin   = !!user?.linkedin;
  const hasBio        = !!user?.bio;

  // From AI or zeros — NEVER hardcoded
  const readiness     = recs?.gap_analysis?.readiness      ?? 0;
  const missingSkills = recs?.gap_analysis?.missing_skills ?? [];
  const matchedSkills = recs?.gap_analysis?.matched_skills ?? [];
  const careerLabel   = recs?.gap_analysis?.label          ?? careerGoal ?? "Not set";

  // Onboarding steps
  const steps = [
    { done: hasBio,            label: "Write your bio",            href: "/profile" },
    { done: skills.length > 0, label: "Add at least one skill",    href: "/profile" },
    { done: !!careerGoal,      label: "Set a career goal",         href: "/profile" },
    { done: hasResume,         label: "Upload your resume",        href: "/profile" },
    { done: hasGithub,         label: "Link GitHub profile",       href: "/profile" },
    { done: hasLinkedin,       label: "Link LinkedIn profile",     href: "/profile" },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const allDone   = doneCount === steps.length;

  // Dummy activity data shape (zeros — real tracking would need activity model)
  const activityData = WEEK_DAYS.map((day) => ({ day, hours: 0 }));

  // ── Components ─────────────────────────────────────────────────────────────
  const OfflineBanner = () => (
    <div className="flex items-start gap-3 p-4 mb-5 rounded-xl
                    bg-amber-500/10 border border-amber-500/25 text-amber-300">
      <WifiOff size={16} className="flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        <p className="text-[13px] font-bold">Flask backend is not running</p>
        <p className="text-[12px] opacity-80 mt-0.5 leading-relaxed">
          The app works in demo mode, but to save real data start the backend:
        </p>
        <code className="block mt-2 text-[11px] bg-black/30 px-3 py-1.5 rounded-lg font-mono">
          cd backend &amp;&amp; python app.py
        </code>
      </div>
      <button onClick={() => window.location.reload()}
              className="flex items-center gap-1.5 text-[12px] font-semibold hover:underline flex-shrink-0">
        <RefreshCw size={12} /> Retry
      </button>
    </div>
  );

  const OnboardingCard = () => (
    <Card className="mb-5 border-[rgba(99,130,255,0.22)]
                     bg-gradient-to-br from-[rgba(99,130,255,0.06)] to-transparent">
      <SectionHeader
        title="🎯 Complete your profile"
        subtitle={`${doneCount} of ${steps.length} steps completed`}
        action={<Badge variant="blue">{completion}% done</Badge>}
      />
      <div className="mb-4">
        <ProgressBar value={completion} height="h-2" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {steps.map((step) => (
          <div
            key={step.label}
            onClick={() => !step.done && nav(step.href)}
            className={`flex items-center gap-2.5 p-3 rounded-xl transition-all
                        ${step.done
                          ? "opacity-60"
                          : "bg-[#1a2236] border border-[rgba(99,130,255,0.1)] cursor-pointer hover:border-indigo-500/40"}`}
          >
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] flex-shrink-0
                             ${step.done ? "bg-emerald-500/25 text-emerald-400" : "bg-slate-700 text-slate-500"}`}>
              {step.done ? "✓" : "○"}
            </div>
            <span className={`text-[12.5px] font-medium ${step.done ? "line-through text-slate-500" : "text-slate-300"}`}>
              {step.label}
            </span>
            {!step.done && <span className="ml-auto text-[11px] text-indigo-400">→</span>}
          </div>
        ))}
      </div>
    </Card>
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div>
      <PageHeader
        title={`${getGreeting()}, ${firstName} 👋`}
        subtitle="Here's your career progress at a glance."
        action={<Button size="sm" onClick={() => nav("/ai-skills")}>🤖 AI Advisor</Button>}
      />

      {!backendOnline && <OfflineBanner />}
      {!allDone       && <OnboardingCard />}

      {/* ── Real stat cards ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon="🛠️" value={skills.length}
          label="Skills Added"
          delta={skills.length === 0 ? "Add skills →" : `${matchedSkills.length} matched to goal`}
          deltaUp={skills.length > 0}
          glowColor="#6382ff"
        />
        <StatCard
          icon="🏆" value={badges.length}
          label="Badges Earned"
          delta={badges.length === 0 ? "Complete tasks to earn" : "Well done!"}
          deltaUp={badges.length > 0}
          glowColor="#a78bfa"
        />
        <StatCard
          icon="💼" value={sessions.length}
          label="Sessions Booked"
          delta={sessions.length === 0 ? "Book your first session" : `${sessions.filter(s=>s.status==="confirmed").length} confirmed`}
          deltaUp={sessions.length > 0}
          glowColor="#38bdf8"
        />
        <StatCard
          icon="🔥" value={streak}
          label="Day Learning Streak"
          delta={streak > 0 ? "Keep it up!" : "Log in daily to start"}
          deltaUp={streak > 0}
          glowColor="#10d9a8"
        />
      </div>

      {/* ── Career Readiness + Activity ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">

        {/* Career Readiness */}
        <Card>
          <SectionHeader
            title="Career Readiness"
            action={
              recsLoading ? (
                <Badge variant="blue">Analysing…</Badge>
              ) : recsError === "offline" ? (
                <Badge variant="yellow">Offline</Badge>
              ) : (
                <Badge variant={readiness >= 70 ? "green" : readiness >= 40 ? "yellow" : "red"}>
                  {readiness}%
                </Badge>
              )
            }
          />

          {/* No skills → show CTA */}
          {skills.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="text-4xl mb-3">🎯</div>
              <p className="text-[14px] font-bold mb-1">Add skills to see your score</p>
              <p className="text-[12px] text-slate-500 mb-4 max-w-xs leading-relaxed">
                The AI needs to know what you already know before it can measure your readiness.
              </p>
              <Button size="sm" onClick={() => nav("/profile")}>
                <Plus size={13} /> Add Skills
              </Button>
            </div>
          ) : recsLoading ? (
            <div className="flex items-center justify-center gap-2 py-10 text-slate-500 text-sm">
              <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"/>
              Analysing your profile…
            </div>
          ) : recsError === "offline" ? (
            <div className="flex items-center gap-2 py-6 text-amber-400 text-[13px]">
              <AlertCircle size={14}/>
              Start the backend to see AI-powered readiness.
            </div>
          ) : (
            <>
              <div className="space-y-3 mb-4">
                <ProgressBar
                  label={`Skills matched for ${careerLabel}`}
                  value={matchedSkills.length > 0
                    ? Math.round(matchedSkills.length/(matchedSkills.length+missingSkills.length)*100)
                    : 0}
                  showValue color="indigo"
                />
                <ProgressBar label="Profile completion" value={completion} showValue color="teal" />
                <ProgressBar
                  label="Overall readiness"
                  value={readiness} showValue
                  color={readiness>=70?"green":"amber"}
                />
              </div>

              {missingSkills.length > 0 && (
                <div className="bg-[#1a2236] rounded-xl p-3 mb-3">
                  <p className="text-[11px] font-semibold text-slate-500 mb-2">
                    Skills to learn for {careerLabel}:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {missingSkills.slice(0,5).map(s => (
                      <span key={s} className="text-[11px] px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {matchedSkills.length > 0 && (
                <div className="bg-[#1a2236] rounded-xl p-3 mb-4">
                  <p className="text-[11px] font-semibold text-slate-500 mb-2">
                    Skills you already have ✅
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {matchedSkills.slice(0,5).map(s => (
                      <span key={s} className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              <Button size="sm" onClick={() => nav("/ai-skills")}>
                🤖 Get Full Roadmap
              </Button>
            </>
          )}
        </Card>

        {/* Activity chart — empty until real tracking is built */}
        <Card>
          <SectionHeader title="Weekly Activity" subtitle="Learning hours this week" />
          <div className="flex flex-col items-center justify-center h-44 text-center">
            <div className="text-3xl mb-3">📅</div>
            <p className="text-[13px] font-semibold mb-1">Activity tracking coming soon</p>
            <p className="text-[12px] text-slate-500 max-w-xs leading-relaxed">
              Once you complete courses and sessions, your daily learning hours will appear here.
            </p>
          </div>
        </Card>
      </div>

      {/* ── Your real skills ─────────────────────────────────────────────── */}
      <Card className="mb-5">
        <SectionHeader
          title="Your Skills"
          action={
            <Button size="sm" variant="outline" onClick={() => nav("/profile")}>
              <Plus size={13}/> {skills.length === 0 ? "Add Skills" : "Manage"}
            </Button>
          }
        />
        {skills.length === 0 ? (
          <div className="flex items-center gap-3 p-4 rounded-xl border border-dashed
                          border-[rgba(99,130,255,0.2)] bg-[#1a2236]">
            <div className="text-2xl">🛠️</div>
            <div className="flex-1">
              <p className="text-[13px] font-semibold">No skills added yet</p>
              <p className="text-[12px] text-slate-500 mt-0.5">
                Add the technologies you know — React, Python, SQL, Docker, etc.
              </p>
            </div>
            <Button size="sm" className="flex-shrink-0" onClick={() => nav("/profile")}>
              Add Now
            </Button>
          </div>
        ) : (
          <div>
            <div className="flex flex-wrap gap-2 mb-4">
              {skills.map((s) => (
                <span key={s.name}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium
                             bg-[rgba(99,130,255,0.1)] border border-[rgba(99,130,255,0.2)] text-indigo-300">
                  {s.name}
                  {s.verified && <span className="text-emerald-400 text-[9px]">✓</span>}
                </span>
              ))}
            </div>
            <div className="space-y-2.5">
              {skills.slice(0,5).map((s) => (
                <ProgressBar key={s.name} label={s.name}
                  value={s.level==="advanced"?88:s.level==="intermediate"?62:35}
                  showValue height="h-1.5"
                  color={s.level==="advanced"?"green":s.level==="intermediate"?"teal":"indigo"}
                />
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* ── Quick action tiles ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            icon:"🤖", title:"AI Career Roadmap",
            desc: careerGoal
              ? `Personalised for ${careerGoal}`
              : "Set your career goal first",
            href:"/ai-skills",
            warn: !careerGoal,
          },
          {
            icon:"🎓", title:"Find a Mentor",
            desc:"Book a 1-on-1 session with an industry expert",
            href:"/mentors",
          },
          {
            icon:"💼", title:"Browse Internships",
            desc: recentOpps.length > 0
              ? `${recentOpps.length} new opportunities`
              : "Find internships matching your skills",
            href:"/internships",
          },
        ].map((item) => (
          <div key={item.title} onClick={() => nav(item.href)}
               className="bg-[#1a2236] border border-[rgba(99,130,255,0.1)] rounded-2xl p-5
                          cursor-pointer hover:border-indigo-500/40 hover:-translate-y-0.5
                          hover:shadow-lg hover:shadow-black/20 transition-all">
            <div className="text-2xl mb-2">{item.icon}</div>
            <p className="text-[13px] font-bold mb-1">{item.title}</p>
            <p className="text-[12px] text-slate-500 leading-relaxed">{item.desc}</p>
            {item.warn && (
              <Badge variant="yellow" className="mt-2">Set career goal →</Badge>
            )}
          </div>
        ))}
      </div>

      {/* Resume nudge */}
      {!hasResume && (
        <div className="mt-4 flex items-center gap-3 p-4 rounded-xl
                        bg-purple-500/8 border border-purple-500/20">
          <div className="text-xl">📄</div>
          <div className="flex-1">
            <p className="text-[13px] font-semibold text-purple-300">Upload your resume for AI analysis</p>
            <p className="text-[12px] text-slate-500">
              Get a score and actionable tips to improve your chances.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => nav("/profile")}
                  className="border-purple-500/30 text-purple-400 flex-shrink-0">
            Upload
          </Button>
        </div>
      )}
    </div>
  );
}
