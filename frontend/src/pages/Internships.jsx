/**
 * frontend/src/pages/Internships.jsx — FIXED
 * ────────────────────────────────────────────
 * Fixes:
 *  1. "Invalid ID format" — demo data used string IDs like "1","2"
 *     Now checks if ID is a valid 24-char MongoDB ObjectId before API call
 *  2. Apply opens the external link when using demo data
 *  3. Save shows local toggle when backend not connected
 */

import { useEffect, useState } from "react";
import { Clock, Bookmark, BookmarkCheck, ExternalLink, WifiOff } from "lucide-react";
import { opportunitiesApi } from "../utils/api";
import {
  Card, Badge, Button, FilterPills,
  PageHeader, LoadingSpinner,
} from "../components/common/UI";
import toast from "react-hot-toast";

const TYPE_FILTERS = [
  { value: "all",        label: "All" },
  { value: "internship", label: "Internships" },
  { value: "hackathon",  label: "Hackathons" },
  { value: "job",        label: "Jobs" },
  { value: "workshop",   label: "Workshops" },
];

const MODE_FILTERS = [
  { value: "all",    label: "Any Mode" },
  { value: "remote", label: "🌐 Remote" },
  { value: "hybrid", label: "🏢 Hybrid" },
  { value: "onsite", label: "🏙️ Onsite" },
];

// Demo data uses real-looking _id placeholders
// Real data from MongoDB will have 24-char hex ObjectId strings
const DEMO_OPPS = [
  {
    _id: null, isDemo: true,
    title: "Backend Developer Intern", company: "Razorpay",
    type: "internship", domain: "web", work_mode: "hybrid",
    skills_req: ["Node.js", "MongoDB", "AWS"],
    stipend: "₹35K/mo", days_left: 5,
    apply_link: "https://razorpay.com/careers", icon: "🏦",
  },
  {
    _id: null, isDemo: true,
    title: "ML Research Intern", company: "Flipkart",
    type: "internship", domain: "ai_ml", work_mode: "remote",
    skills_req: ["Python", "TensorFlow", "NLP"],
    stipend: "₹40K/mo", days_left: 12,
    apply_link: "https://flipkart.com/careers", icon: "🛍️",
  },
  {
    _id: null, isDemo: true,
    title: "Full Stack Intern", company: "Swiggy",
    type: "internship", domain: "web", work_mode: "hybrid",
    skills_req: ["React", "Go", "PostgreSQL"],
    stipend: "₹30K/mo", days_left: 8,
    apply_link: "https://swiggy.com/careers", icon: "🍕",
  },
  {
    _id: null, isDemo: true,
    title: "Smart India Hackathon 2025", company: "Govt of India",
    type: "hackathon", domain: "other", work_mode: "onsite",
    skills_req: [], stipend: null,
    prize: "₹1,00,000", days_left: 20,
    apply_link: "https://sih.gov.in", icon: "🏆",
  },
  {
    _id: null, isDemo: true,
    title: "UI/UX Design Intern", company: "Meesho",
    type: "internship", domain: "design", work_mode: "remote",
    skills_req: ["Figma", "Research"],
    stipend: "₹25K/mo", days_left: 3,
    apply_link: "https://meesho.com/careers", icon: "🔵",
  },
  {
    _id: null, isDemo: true,
    title: "AI Engineer Intern", company: "AI Startup",
    type: "internship", domain: "ai_ml", work_mode: "remote",
    skills_req: ["LLMs", "Python", "Research"],
    stipend: "₹45K/mo", days_left: 30,
    apply_link: "#", icon: "🤖",
  },
];

const DOMAIN_BADGE = {
  web: "blue", ai_ml: "purple", design: "teal",
  other: "yellow", devops: "green", mobile: "teal",
};

/** Returns true only for real 24-char MongoDB ObjectId strings */
function isValidObjectId(id) {
  return typeof id === "string" && /^[a-f\d]{24}$/i.test(id);
}

export default function Internships() {
  const [opps,     setOpps]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [isDemo,   setIsDemo]   = useState(false);
  const [typeF,    setTypeF]    = useState("all");
  const [modeF,    setModeF]    = useState("all");
  const [saved,    setSaved]    = useState({});   // local toggle state
  const [applying, setApplying] = useState(null);
  const [saving,   setSaving]   = useState(null);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (typeF !== "all") params.type      = typeF;
    if (modeF !== "all") params.work_mode = modeF;

    opportunitiesApi.list(params)
      .then(({ data }) => {
        const list = data.opportunities || [];
        if (list.length > 0) {
          setOpps(list);
          setIsDemo(false);
        } else {
          // Backend returned empty — show demo data
          setOpps(DEMO_OPPS);
          setIsDemo(true);
        }
      })
      .catch(() => {
        // Backend offline — show demo data
        setOpps(DEMO_OPPS);
        setIsDemo(true);
      })
      .finally(() => setLoading(false));
  }, [typeF, modeF]);

  /* ── Apply handler ─────────────────────────────────────────────────────── */
  const handleApply = async (opp) => {
    // Demo item or no valid MongoDB ID → just open external link
    if (opp.isDemo || !isValidObjectId(opp._id)) {
      if (opp.apply_link && opp.apply_link !== "#") {
        window.open(opp.apply_link, "_blank");
      } else {
        toast("This is a demo listing — no real application link", { icon: "ℹ️" });
      }
      return;
    }

    setApplying(opp._id);
    try {
      await opportunitiesApi.apply(opp._id);
      toast.success("🎉 Application submitted!");
    } catch (err) {
      const msg = err.response?.data?.error || "";
      if (msg.includes("Already applied")) {
        toast("You've already applied to this opportunity", { icon: "ℹ️" });
      } else if (err.code === "ERR_NETWORK") {
        // Backend offline → open external link
        if (opp.apply_link && opp.apply_link !== "#") {
          window.open(opp.apply_link, "_blank");
          toast("Opened external application page", { icon: "🔗" });
        } else {
          toast.error("Backend offline and no external link available");
        }
      } else {
        toast.error(err.response?.data?.error || "Could not submit application");
      }
    } finally {
      setApplying(null);
    }
  };

  /* ── Save/bookmark handler ─────────────────────────────────────────────── */
  const handleSave = async (opp) => {
    // Demo item — just toggle locally with a toast
    if (opp.isDemo || !isValidObjectId(opp._id)) {
      setSaved(p => ({ ...p, [opp.title]: !p[opp.title] }));
      toast(saved[opp.title] ? "Removed from saved" : "📌 Saved locally (demo mode)", { icon: "📌" });
      return;
    }

    setSaving(opp._id);
    try {
      const { data } = await opportunitiesApi.save(opp._id);
      setSaved(p => ({ ...p, [opp._id]: data.bookmarked }));
      toast.success(data.bookmarked ? "📌 Opportunity saved!" : "Removed from saved");
    } catch (err) {
      if (err.code === "ERR_NETWORK") {
        setSaved(p => ({ ...p, [opp._id]: !p[opp._id] }));
        toast("Saved locally — connect backend to sync", { icon: "📌" });
      } else {
        toast.error("Could not save opportunity");
      }
    } finally {
      setSaving(null);
    }
  };

  const isSaved = (opp) =>
    opp.isDemo ? !!saved[opp.title] : !!saved[opp._id];

  return (
    <div>
      <PageHeader
        title="Opportunities Portal"
        subtitle="Curated internships, hackathons & jobs from top companies"
      />

      {/* Demo banner */}
      {isDemo && (
        <div className="flex items-center gap-3 p-3 mb-4 rounded-xl
                        bg-amber-500/10 border border-amber-500/20 text-amber-400">
          <WifiOff size={14} className="flex-shrink-0"/>
          <p className="text-[12.5px]">
            <strong>Demo mode</strong> — showing sample listings.
            Start the Flask backend to load real opportunities from the database.
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-5">
        <div>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Type</p>
          <FilterPills options={TYPE_FILTERS} active={typeF}
                       onChange={(v) => v && setTypeF(v)} />
        </div>
        <div>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Work Mode</p>
          <FilterPills options={MODE_FILTERS} active={modeF}
                       onChange={(v) => v && setModeF(v)} />
        </div>
      </div>

      {loading ? <LoadingSpinner message="Finding opportunities…" /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {opps.map((opp, idx) => {
            const key = opp._id || `demo-${idx}`;
            return (
              <Card key={key} hover>
                {/* Card header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="w-11 h-11 rounded-xl bg-[#1a2236] flex items-center
                                  justify-center text-xl border border-[rgba(99,130,255,0.1)]">
                    {opp.icon || "💼"}
                  </div>
                  <button
                    onClick={() => handleSave(opp)}
                    disabled={saving === opp._id}
                    className="text-slate-500 hover:text-indigo-400 transition-colors p-1"
                    title={isSaved(opp) ? "Remove from saved" : "Save opportunity"}
                  >
                    {isSaved(opp)
                      ? <BookmarkCheck size={16} className="text-indigo-400"/>
                      : <Bookmark size={16}/>}
                  </button>
                </div>

                {/* Title + company */}
                <h3 className="text-[14px] font-bold mb-1 leading-snug">{opp.title}</h3>
                <p className="text-[12px] text-slate-500 mb-3">
                  {opp.company} ·{" "}
                  {opp.work_mode === "remote" ? "🌐 Remote"
                    : opp.work_mode === "hybrid" ? "🏢 Hybrid"
                    : "🏙️ Onsite"}
                </p>

                {/* Badges */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  <Badge variant={opp.type === "hackathon" ? "yellow" : "blue"}>
                    {opp.type}
                  </Badge>
                  <Badge variant={DOMAIN_BADGE[opp.domain] || "blue"}>
                    {opp.domain}
                  </Badge>
                  {(opp.skills_req || []).slice(0, 2).map(s => (
                    <span key={s}
                          className="text-[11px] px-2 py-0.5 rounded-full bg-[#1a2236]
                                     border border-[rgba(99,130,255,0.1)] text-slate-400">
                      {s}
                    </span>
                  ))}
                </div>

                {/* Stipend / prize */}
                {opp.stipend && (
                  <p className="text-[12px] font-semibold text-emerald-400 mb-1">
                    💰 {opp.stipend}
                  </p>
                )}
                {opp.prize && (
                  <p className="text-[12px] font-semibold text-amber-400 mb-1">
                    🏆 Prize: {opp.prize}
                  </p>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center gap-1">
                    <Clock size={11} className={
                      (opp.days_left || 0) <= 3 ? "text-red-400" : "text-amber-400"
                    }/>
                    <span className={`text-[11px] font-semibold
                      ${(opp.days_left || 0) <= 3 ? "text-red-400" : "text-amber-400"}`}>
                      {(opp.days_left || 0) <= 0
                        ? "Deadline passed"
                        : `${opp.days_left} days left`}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    {opp.apply_link && opp.apply_link !== "#" && (
                      <a href={opp.apply_link} target="_blank" rel="noreferrer">
                        <Button size="sm" variant="ghost" title="Open external link">
                          <ExternalLink size={12}/>
                        </Button>
                      </a>
                    )}
                    <Button
                      size="sm"
                      loading={applying === opp._id}
                      onClick={() => handleApply(opp)}
                    >
                      {opp.isDemo ? "View →" : "Apply Now"}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
