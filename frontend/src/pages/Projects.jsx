/**
 * frontend/src/pages/Projects.jsx
 */
import { useEffect, useState } from "react";
import { Plus, Github } from "lucide-react";
import { projectsApi } from "../utils/api";
import { Card, Badge, Button, FilterPills, PageHeader, LoadingSpinner, ProgressBar } from "../components/common/UI";
import toast from "react-hot-toast";

const FILTERS = [
  { value: "all",         label: "All Projects" },
  { value: "open",        label: "Open to Join" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed",   label: "Completed" },
];

const DEMO = [
  { _id: "1", title: "EduTrack — Student Progress App", description: "A platform for teachers to track student performance with interactive dashboards. Built with React, Node.js and MongoDB. Looking for 1 more backend dev.", tech_stack: ["React", "Node.js", "MongoDB"], domain: "web", status: "open", spots_left: 1, members: ["a","b","c"], max_members: 4, progress: 30 },
  { _id: "2", title: "MedAI — Symptom Checker",          description: "AI-powered medical symptom checker using NLP. Looking for a Python/ML developer to improve the NLP pipeline accuracy.", tech_stack: ["Python", "FastAPI", "TensorFlow"], domain: "ai_ml", status: "open", spots_left: 2, members: ["a","b"], max_members: 3, progress: 20 },
  { _id: "3", title: "FinDash — Personal Finance",        description: "Budget tracker and investment planner with beautiful charts. Full team, in active development.", tech_stack: ["Next.js", "Recharts", "Prisma"], domain: "web", status: "in_progress", spots_left: 0, members: ["a","b","c","d"], max_members: 4, progress: 60 },
  { _id: "4", title: "GreenRoute — Eco Navigation",       description: "Suggest eco-friendly routes optimising for lower carbon emissions. Early stage, looking for co-founders.", tech_stack: ["React Native", "Maps API", "Node.js"], domain: "mobile", status: "open", spots_left: 3, members: ["a"], max_members: 4, progress: 10 },
];

const DOMAIN_COLOR = { web: "blue", ai_ml: "purple", mobile: "teal", data: "green", devops: "yellow" };
const MEMBER_COLORS = ["from-indigo-500 to-purple-500", "from-sky-500 to-teal-500", "from-amber-500 to-orange-500", "from-red-500 to-pink-500"];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState("all");
  const [joining,  setJoining]  = useState(null);

  useEffect(() => {
    const params = filter !== "all" ? { status: filter } : {};
    projectsApi.list(params)
      .then(({ data }) => setProjects(data.projects || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter]);

  const handleJoin = async (id) => {
    setJoining(id);
    try {
      await projectsApi.join(id);
      toast.success("Join request sent! 🚀");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send request");
    } finally {
      setJoining(null);
    }
  };

  const display = projects.length > 0 ? projects : DEMO;

  return (
    <div>
      <PageHeader
        title="Project Collaboration"
        subtitle="Build real projects, find teammates, grow your portfolio"
        action={<Button size="sm"><Plus size={14} /> Create Project</Button>}
      />
      <FilterPills options={FILTERS} active={filter} onChange={(v) => v && setFilter(v)} />
      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {display.map((p) => (
            <Card key={p._id} hover>
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-[14px] font-bold flex-1 pr-3">{p.title}</h3>
                <div className="flex -space-x-2">
                  {(p.members || []).slice(0, 4).map((_, i) => (
                    <div key={i} className={`w-6 h-6 rounded-full bg-gradient-to-br ${MEMBER_COLORS[i % MEMBER_COLORS.length]} border-2 border-[#111827] flex items-center justify-center text-[9px] font-bold text-white`}>
                      {String.fromCharCode(65 + i)}
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-[12.5px] text-slate-400 leading-relaxed mb-3">{p.description}</p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {(p.tech_stack || []).map((t) => (
                  <Badge key={t} variant={DOMAIN_COLOR[p.domain] || "blue"}>{t}</Badge>
                ))}
              </div>
              <div className="mb-3">
                <ProgressBar value={p.progress || 0} height="h-1" />
              </div>
              <div className="flex items-center justify-between">
                <Badge variant={p.spots_left > 0 ? "green" : "red"}>
                  {p.spots_left > 0 ? `Open · ${p.spots_left} spot${p.spots_left > 1 ? "s" : ""} left` : "Full Team"}
                </Badge>
                <div className="flex gap-2">
                  {p.github_url && (
                    <a href={p.github_url} target="_blank" rel="noreferrer">
                      <Button size="sm" variant="ghost"><Github size={13} /></Button>
                    </a>
                  )}
                  {p.spots_left > 0 && (
                    <Button size="sm" loading={joining === p._id} onClick={() => handleJoin(p._id)}>
                      Request to Join
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
