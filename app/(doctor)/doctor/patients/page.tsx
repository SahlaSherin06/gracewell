 "use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/authContext";
import { getAppointmentsByDoctor, getPatientsByDoctor } from "@/lib/api";
import {
  Users,
  Search,
  Phone,
  Mail,
  ArrowRight,
  Calendar,
  Clock3,
  Stethoscope,
  History,
  MoreVertical,
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function MyPatientsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "completed">("all");
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const fetchPatients = async () => {
      if (!user?.id) return;
      try {
        const [patientsData, appointmentsData] = await Promise.all([
          getPatientsByDoctor(user.id),
          getAppointmentsByDoctor(user.id),
        ]);
        setPatients(patientsData);
        setAppointments(appointmentsData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, [user?.id]);

  const patientMeta = useMemo(() => {
    const grouped: Record<string, any[]> = {};
    for (const a of appointments) {
      const key = String(a.patientId);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(a);
    }

    const meta: Record<string, { total: number; lastVisit?: string; nextVisit?: string; activeCount: number }> = {};
    for (const key of Object.keys(grouped)) {
      const list = grouped[key];
      const sorted = [...list].sort((a, b) => {
        const aMs = new Date(`${a.date}T${a.time || "00:00"}`).getTime();
        const bMs = new Date(`${b.date}T${b.time || "00:00"}`).getTime();
        return bMs - aMs;
      });

      const lastVisit = sorted.find((a) => a.date <= today)?.date;
      const nextVisit = [...sorted].reverse().find((a) => a.date >= today && a.status !== "Cancelled")?.date;
      const activeCount = list.filter((a) => ["Pending", "Accepted"].includes(a.status)).length;
      meta[key] = { total: list.length, lastVisit, nextVisit, activeCount };
    }
    return meta;
  }, [appointments, today]);

  const filteredPatients = useMemo(() => {
    return patients
      .filter((p) => {
        const matchesSearch =
          p.name?.toLowerCase().includes(search.toLowerCase()) ||
          p.email?.toLowerCase().includes(search.toLowerCase()) ||
          p.phone?.includes(search);

        const pm = patientMeta[String(p.id)];
        const matchesStatus =
          statusFilter === "all"
            ? true
            : statusFilter === "active"
            ? (pm?.activeCount || 0) > 0
            : (pm?.activeCount || 0) === 0;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => (patientMeta[String(b.id)]?.total || 0) - (patientMeta[String(a.id)]?.total || 0));
  }, [patients, search, patientMeta, statusFilter]);

  const activePatientsCount = filteredPatients.filter((p) => (patientMeta[String(p.id)]?.activeCount || 0) > 0).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(1200px_600px_at_15%_-10%,rgba(37,99,235,0.12),transparent_55%),radial-gradient(900px_500px_at_85%_10%,rgba(30,58,95,0.10),transparent_60%),linear-gradient(to_bottom,#f8fafc,#f1f5f9)]">
      <div className="relative overflow-hidden bg-[linear-gradient(135deg,#122c4a_0%,#1E3A5F_45%,#2b5ea8_100%)] pt-10 pb-8 px-4 sm:px-6 lg:px-8 border-b border-white/10 shadow-[0_20px_70px_-40px_rgba(15,45,77,0.7)]">
        <div className="absolute -top-24 -right-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-20 -left-10 h-52 w-52 rounded-full bg-blue-300/20 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.08] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:18px_18px]" />
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
                <Users className="text-blue-200" /> Patient Management
              </h1>
              <p className="text-blue-100/90 text-sm mt-1.5 font-medium">
                You have {patients.length} total patients in your care.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-white/12 text-blue-100 border border-white/20 backdrop-blur-sm">
                  <Stethoscope size={12} /> {activePatientsCount} Active
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-white/12 text-blue-100 border border-white/20 backdrop-blur-sm">
                  <Clock3 size={12} /> {appointments.length} Visits
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-white/12 text-blue-100 border border-white/20 backdrop-blur-sm">
                  <Calendar size={12} /> {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                <input
                  type="text"
                  placeholder="Search patient records..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 pr-4 py-2.5 bg-white border border-white/40 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 rounded-xl text-sm font-semibold text-slate-800 placeholder:text-slate-500 transition-all w-full md:w-72 outline-none shadow-sm"
                />
              </div>

              <div className="flex bg-white/15 backdrop-blur-md p-1 rounded-xl border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                {(["all", "active", "completed"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setStatusFilter(f)}
                    className={`px-4 py-1.5 text-xs font-bold rounded-lg capitalize transition-all ${
                      statusFilter === f ? "bg-[#1E3A5F] text-white shadow-md" : "text-blue-100 hover:text-white"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {filteredPatients.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPatients.map((patient) => {
              const pm = patientMeta[String(patient.id)] || { total: 0, lastVisit: "-", nextVisit: "-", activeCount: 0 };
              const isActive = pm.activeCount > 0;

              return (
                <div
                  key={patient.id}
                  className="group bg-white/90 backdrop-blur border border-slate-200/80 rounded-2xl hover:border-blue-200 hover:shadow-[0_24px_50px_-30px_rgba(30,58,95,0.45)] transition-all duration-300 overflow-hidden relative"
                >
                  <div className={`h-1.5 w-full ${isActive ? "bg-gradient-to-r from-[#1E3A5F] via-[#2563eb] to-cyan-400" : "bg-slate-200"}`} />

                  <div className="p-6">
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex items-center gap-4">
                        <PatientAvatar name={patient.name} className="w-14 h-14 rounded-2xl text-lg" />
                        <div>
                          <h3 className="font-bold text-slate-900 group-hover:text-[#1E3A5F] transition-colors">{patient.name}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-0.5 bg-slate-50 rounded-md border border-slate-100">
                              Age {patient.age || "--"}
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-0.5 bg-slate-50 rounded-md border border-slate-100">
                              {patient.gender || "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button className="text-slate-300 hover:text-[#1E3A5F] transition-colors">
                        <MoreVertical size={20} />
                      </button>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-3 text-slate-500 hover:text-slate-900 transition-colors cursor-default">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
                          <Mail size={14} />
                        </div>
                        <span className="text-xs font-semibold truncate">{patient.email || "No Email"}</span>
                      </div>
                      <div className="flex items-center gap-3 text-slate-500 hover:text-slate-900 transition-colors cursor-default">
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500 shrink-0">
                          <Phone size={14} />
                        </div>
                        <span className="text-xs font-semibold">{patient.phone || "No Phone"}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <p className="text-[9px] font-bold uppercase text-slate-400 tracking-widest mb-1 flex items-center gap-1">
                          <History size={10} /> Last Visit
                        </p>
                        <p className="text-xs font-bold text-slate-700">{pm.lastVisit || "New"}</p>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <p className="text-[9px] font-bold uppercase text-slate-400 tracking-widest mb-1 flex items-center gap-1">
                          <Calendar size={10} /> Next Visit
                        </p>
                        <p className="text-xs font-bold text-blue-600">{pm.nextVisit || "None"}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => router.push(`/doctor/patients/${patient.id}`)}
                      className="w-full mt-5 bg-[#1E3A5F] text-white py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all hover:bg-[#162d4a] hover:shadow-lg hover:shadow-blue-900/20"
                    >
                      View Medical Records <ArrowRight size={14} />
                    </button>
                  </div>

                  <div className="absolute top-4 right-4 pointer-events-none">
                    {isActive && (
                      <span className="flex h-3 w-3 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-white border border-dashed border-slate-300 rounded-[2.5rem]">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <Search className="text-slate-300" size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800">No results found</h3>
            <p className="text-slate-500 text-sm mt-1 max-w-xs text-center">
              We couldn&apos;t find any patients matching your search criteria. Try a different term or filter.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function PatientAvatar({ name, className = "" }: { name?: string; className?: string }) {
  const initials = (name || "P")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "P";

  return (
    <div className={`flex items-center justify-center bg-gradient-to-br from-[#1E3A5F] to-[#2563eb] text-white font-extrabold shadow-inner border border-white/30 ${className}`}>
      {initials}
    </div>
  );
}
