/**
 * frontend/src/pages/Mentors.jsx
 */
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { mentorsApi } from "../utils/api";
import { Card, Badge, Button, FilterPills, PageHeader, LoadingSpinner, EmptyState } from "../components/common/UI";
import toast from "react-hot-toast";

const FILTERS = ["All", "Web Dev", "Data Science", "DevOps", "UI/UX", "AI/ML", "System Design"];

export default function Mentors() {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState(null);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    mentorsApi.list({ expertise: filter || undefined })
      .then(({ data }) => setMentors(data.mentors || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter]);

  const handleBook = async (mentorId) => {
    setBooking(mentorId);
    try {
      await mentorsApi.request(mentorId, { message: "I'd love to connect for mentorship!" });
      toast.success("Mentorship request sent! 🎓");
    } catch {
      toast.error("Could not send request");
    } finally {
      setBooking(null);
    }
  };

  // Fallback demo data when API is not connected
  const demo = [
    { _id: "1", name: "Rohan Mehta",    headline: "Senior SDE @ Google",    expertise: ["System Design", "DSA", "Go"],        rating: 4.9, total_sessions: 142, total_mentees: 38, icon: "👨‍💻" },
    { _id: "2", name: "Priya Verma",    headline: "ML Engineer @ Microsoft",expertise: ["Python", "TensorFlow", "NLP"],        rating: 4.8, total_sessions: 89,  total_mentees: 24, icon: "👩‍🔬" },
    { _id: "3", name: "Aditya Joshi",   headline: "Design Lead @ Razorpay", expertise: ["Figma", "UI/UX", "Branding"],         rating: 4.7, total_sessions: 67,  total_mentees: 19, icon: "👨‍🎨" },
    { _id: "4", name: "Sneha Kulkarni", headline: "DevOps Engineer @ AWS",  expertise: ["Docker", "Kubernetes", "CI/CD"],      rating: 4.9, total_sessions: 211, total_mentees: 52, icon: "👩‍💻" },
    { _id: "5", name: "Karthik Rao",    headline: "Data Scientist @ Flipkart",expertise: ["Analytics", "SQL", "Tableau"],      rating: 4.8, total_sessions: 78,  total_mentees: 22, icon: "👨‍🔬" },
    { _id: "6", name: "Divya Sharma",   headline: "PM @ Swiggy",            expertise: ["Product", "Strategy", "Agile"],       rating: 4.6, total_sessions: 44,  total_mentees: 15, icon: "👩‍💼" },
  ];

  const display = mentors.length > 0 ? mentors : demo;

  return (
    <div>
      <PageHeader title="Find a Mentor" subtitle="Connect with 850+ verified industry professionals" />
      <FilterPills options={FILTERS} active={filter} onChange={setFilter} />
      {loading ? <LoadingSpinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {display.map((m) => (
            <Card key={m._id} hover>
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-[#1a2236] border-2 border-[rgba(99,130,255,0.2)]
                                flex items-center justify-center text-3xl mx-auto mb-3">
                  {m.icon || m.avatar_url?.slice(0, 2) || "🧑"}
                </div>
                <h3 className="text-[14px] font-bold">{m.name}</h3>
                <p className="text-[12px] text-slate-500 mb-2">{m.headline}</p>
                <div className="flex items-center justify-center gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={11} className={i < Math.round(m.rating) ? "text-amber-400 fill-amber-400" : "text-slate-600"} />
                  ))}
                  <span className="text-[11px] text-slate-500 ml-1">{m.rating}</span>
                </div>
                <div className="flex flex-wrap justify-center gap-1 mb-4">
                  {(m.expertise || []).slice(0, 3).map((s) => (
                    <span key={s} className="text-[11px] px-2.5 py-1 rounded-full bg-[#1a2236] border border-[rgba(99,130,255,0.12)] text-slate-400">{s}</span>
                  ))}
                </div>
                <div className="flex justify-center gap-6 mb-4">
                  <div className="text-center"><p className="text-[14px] font-bold">{m.total_sessions}</p><p className="text-[10px] text-slate-500">Sessions</p></div>
                  <div className="text-center"><p className="text-[14px] font-bold">{m.total_mentees}</p><p className="text-[10px] text-slate-500">Mentees</p></div>
                </div>
                <Button size="sm" className="w-full" loading={booking === m._id} onClick={() => handleBook(m._id)}>
                  Book Session
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
