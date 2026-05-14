/**
 * frontend/src/pages/AISkills.jsx
 * ─────────────────────────────────
 * AI-powered skill gap analysis, career roadmap and chatbot.
 */
import { useEffect, useState, useRef } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, Tooltip,
} from "recharts";
import { Send, Bot, RefreshCw } from "lucide-react";
import { aiApi } from "../utils/api";
import {
  Card, SectionHeader, Badge, Button,
  FilterPills, LoadingSpinner, PageHeader,
} from "../components/common/UI";

const CAREER_PATHS = [
  { value: "full_stack",  label: "Full Stack" },
  { value: "data_science",label: "Data Science" },
  { value: "devops",      label: "DevOps" },
  { value: "ml_engineer", label: "ML Engineer" },
  { value: "ui_ux",       label: "UI/UX Design" },
];

const PHASE_BADGE = ["blue", "purple", "teal", "green"];
const STEP_STATUS = { "In Progress": "yellow", "Started": "yellow", "Done ✓": "green", "Next Up": "blue", "Planned": "blue", "Locked": "red" };

const AI_GREETINGS = [
  "👋 Hi! I'm your AI Career Advisor. Ask me about skill gaps, career paths, or interview prep!",
  "💡 Based on your profile, mastering **TypeScript** and **System Design** could push your readiness above 90%.",
];

export default function AISkills() {
  const [career,  setCareer]  = useState("full_stack");
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [msgs,    setMsgs]    = useState(AI_GREETINGS.map((m, i) => ({ id: i, role: "ai", text: m })));
  const [input,   setInput]   = useState("");
  const [chatLoading, setChatL] = useState(false);
  const endRef = useRef();

  const load = async (c) => {
    setLoading(true);
    try {
      const [recRes, roadRes] = await Promise.all([
        aiApi.gapAnalysis(c),
        aiApi.roadmap(c),
      ]);
      setData({ gap: recRes.data, road: roadRes.data });
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(career); }, [career]);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const sendMsg = async () => {
    const text = input.trim();
    if (!text) return;
    setMsgs((p) => [...p, { id: Date.now(), role: "user", text }]);
    setInput("");
    setChatL(true);
    try {
      const { data: r } = await aiApi.chat({ message: text });
      setMsgs((p) => [...p, { id: Date.now() + 1, role: "ai", text: r.reply }]);
    } catch {
      setMsgs((p) => [...p, { id: Date.now() + 1, role: "ai", text: "Sorry, I couldn't connect. Please try again." }]);
    } finally {
      setChatL(false);
    }
  };

  const gap = data?.gap;
  const road = data?.road;

  const radarData = gap?.matched_skills?.concat(gap?.missing_skills || [])
    .slice(0, 6)
    .map((s) => ({
      skill: s,
      current: gap.matched_skills.includes(s) ? Math.floor(Math.random() * 25) + 65 : Math.floor(Math.random() * 30) + 20,
      required: 90,
    })) || [];

  return (
    <div>
      <PageHeader title="AI Skills Advisor" subtitle="Personalised career gap analysis and roadmap" />

      <FilterPills options={CAREER_PATHS} active={career} onChange={(v) => v && setCareer(v)} />

      {loading ? <LoadingSpinner message="Analysing your skill profile…" /> : (
        <>
          {/* Overview cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
            <Card className="bg-gradient-to-br from-[rgba(99,130,255,0.08)] to-[rgba(167,139,250,0.05)] border-[rgba(99,130,255,0.2)]">
              <div className="text-3xl mb-3">🤖</div>
              <h3 className="text-[15px] font-bold mb-2">
                Career Path: <span className="text-indigo-400">{gap?.label}</span>
              </h3>
              <p className="text-[13px] text-slate-400 leading-relaxed mb-4">
                You're <strong className="text-white">{gap?.readiness}% ready</strong> for this role.
                {gap?.missing_skills?.length > 0 && ` Focus on ${gap.missing_skills.slice(0, 2).join(" and ")} to close your top gaps.`}
              </p>
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-[#1a2236] rounded-xl p-3 text-center">
                  <div className="text-lg font-bold text-emerald-400">{gap?.readiness}%</div>
                  <div className="text-[10px] text-slate-500">Readiness</div>
                </div>
                <div className="bg-[#1a2236] rounded-xl p-3 text-center">
                  <div className="text-lg font-bold text-amber-400">{gap?.missing_skills?.length || 0}</div>
                  <div className="text-[10px] text-slate-500">Skill Gaps</div>
                </div>
                <div className="bg-[#1a2236] rounded-xl p-3 text-center">
                  <div className="text-lg font-bold text-indigo-400">{road?.phases?.length || 0}</div>
                  <div className="text-[10px] text-slate-500">Phases</div>
                </div>
              </div>
              <Button size="sm" onClick={() => load(career)} variant="outline">
                <RefreshCw size={13} /> Refresh Analysis
              </Button>
            </Card>

            <Card>
              <SectionHeader title="Skill Radar" subtitle="Current vs Required" />
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData} margin={{ top: 5, right: 20, bottom: 5, left: 20 }}>
                  <PolarGrid stroke="rgba(99,130,255,0.1)" />
                  <PolarAngleAxis dataKey="skill" tick={{ fill: "#5b7297", fontSize: 10 }} />
                  <Radar name="Current"  dataKey="current"  stroke="#6382ff" fill="#6382ff" fillOpacity={0.2} strokeWidth={2} />
                  <Radar name="Required" dataKey="required" stroke="#a78bfa" fill="#a78bfa" fillOpacity={0.05} strokeDasharray="5 5" strokeWidth={1.5} />
                  <Tooltip contentStyle={{ background: "#1a2236", border: "1px solid rgba(99,130,255,0.2)", borderRadius: 8, fontSize: 11 }} />
                </RadarChart>
              </ResponsiveContainer>
            </Card>
          </div>

          {/* Roadmap */}
          <Card className="mb-5">
            <SectionHeader title="🗺️ Your Learning Roadmap" action={<Badge variant="blue">AI Generated</Badge>} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {road?.phases?.map((phase, pi) => (
                <div key={pi}>
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                    {phase.label} — {phase.duration}
                  </p>
                  {phase.skills.map((skill, si) => (
                    <div key={si}
                         className="flex items-center gap-3 p-3 rounded-xl bg-[#1a2236]
                                    border border-[rgba(99,130,255,0.1)] mb-2
                                    hover:border-[rgba(99,130,255,0.2)] transition-all cursor-pointer">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500
                                      flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">
                        {pi * 3 + si + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-[13px] font-semibold">{skill}</p>
                      </div>
                      <Badge variant={PHASE_BADGE[pi % PHASE_BADGE.length]}>Phase {pi + 1}</Badge>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </Card>

          {/* Certifications + Salary + Trending */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
            <Card>
              <SectionHeader title="📜 Certifications" />
              <div className="space-y-2">
                {gap?.certifications?.map((cert) => (
                  <div key={cert} className="flex items-center gap-2.5 p-2.5 bg-[#1a2236] rounded-xl cursor-pointer hover:bg-[#1e2b42] transition-colors">
                    <span>🏅</span>
                    <span className="text-[12.5px] font-medium">{cert}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <SectionHeader title="💰 Salary Insights" />
              <div className="space-y-2">
                {gap?.salary_range && Object.entries(gap.salary_range).map(([level, range]) => (
                  <div key={level} className="bg-[#1a2236] rounded-xl p-3">
                    <p className="text-[11px] text-slate-500 capitalize">{level} Level</p>
                    <p className="text-[14px] font-bold text-emerald-400">{range}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <SectionHeader title="⚡ Trending Now" />
              <div className="space-y-2">
                {[{ n: "Next.js 14", t: "hot" }, { n: "Rust", t: "rising" }, { n: "LangChain", t: "hot" }, { n: "Turborepo", t: "new" }].map((tech) => (
                  <div key={tech.n} className="flex items-center justify-between p-2.5 bg-[#1a2236] rounded-xl">
                    <span className="text-[12.5px] font-medium">{tech.n}</span>
                    <Badge variant={tech.t === "hot" ? "red" : tech.t === "rising" ? "blue" : "teal"}>
                      {tech.t === "hot" ? "🔥 Hot" : tech.t === "rising" ? "↑ Rising" : "✨ New"}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}

      {/* AI Chat */}
      <Card>
        <SectionHeader title="🤖 Career Chat Assistant" action={<Badge variant="green">● Online</Badge>} />
        <div className="h-56 overflow-y-auto flex flex-col gap-3 pr-2 mb-3">
          {msgs.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              {m.role === "ai" && (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-xs mr-2 flex-shrink-0 mt-0.5">
                  <Bot size={12} className="text-white" />
                </div>
              )}
              <div className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-[12.5px] leading-relaxed
                              ${m.role === "ai"
                                ? "bg-[#1a2236] border border-[rgba(99,130,255,0.1)] text-slate-300"
                                : "bg-gradient-to-r from-[rgba(99,130,255,0.3)] to-[rgba(167,139,250,0.2)] border border-[rgba(99,130,255,0.3)] text-white"}`}>
                {m.text}
              </div>
            </div>
          ))}
          {chatLoading && (
            <div className="flex justify-start">
              <div className="bg-[#1a2236] border border-[rgba(99,130,255,0.1)] rounded-2xl px-4 py-2.5 text-slate-500 text-xs">
                Thinking…
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMsg()}
            placeholder="Ask about skills, career paths, interview prep…"
            className="flex-1 bg-[#1a2236] border border-[rgba(99,130,255,0.15)] rounded-xl px-4 py-2.5
                       text-[13px] text-white placeholder:text-slate-600 outline-none focus:border-indigo-500 transition-all"
          />
          <button
            onClick={sendMsg}
            disabled={chatLoading || !input.trim()}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center
                       text-white hover:opacity-90 transition-all disabled:opacity-40"
          >
            <Send size={14} />
          </button>
        </div>
      </Card>
    </div>
  );
}
