"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/authContext";
import { useRouter } from "next/navigation";
import { 
  FileText, Search, ChevronRight, FileSignature, 
  Clock, CalendarDays, Activity, FilePlus 
} from "lucide-react";

import { getPrescriptionsByDoctor, getPatientById, getAppointmentsByDoctor } from "@/lib/api";

export default function PrescriptionHistory() {
  const { user } = useAuth();
  const router = useRouter();

  const [historyAppointments, setHistoryAppointments] = useState<any[]>([]);
  const [pendingAppointments, setPendingAppointments] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"pending" | "history">("pending");

  useEffect(() => {
    if (!user?.id) return;

    const fetchPrescriptions = async () => {
      try {
        const [rxData, appsData] = await Promise.all([
          getPrescriptionsByDoctor(user.id),
          getAppointmentsByDoctor(user.id)
        ]);

        const completedApps = appsData.filter((app: any) => app.status === "Completed");

        const populatedHistory = await Promise.all(
          completedApps.map(async (app: any) => {
            let pImage = null;
            try {
              const p = await getPatientById(app.patientId);
              pImage = p?.image || null;
            } catch {}

            // Find matching prescription
            const rx = rxData.find((r: any) => String(r.appointmentId) === String(app.id));

            return { 
              ...app, 
              patientImage: pImage,
              hasPrescription: !!rx,
              prescriptionDetails: rx || null
            };
          })
        );

        setHistoryAppointments(populatedHistory.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));

        const pending = appsData.filter((app: any) => app.status === "Accepted");
        
        // fetch patient details for pending appointments
        const populatedPending = await Promise.all(
          pending.map(async (app: any) => {
            let pImage = null;
            try {
              const p = await getPatientById(app.patientId);
              pImage = p?.image || null;
            } catch {}
            return { ...app, patientImage: pImage };
          })
        );
        
        setPendingAppointments(populatedPending.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPrescriptions();
  }, [user]);

  const filteredHistory = historyAppointments.filter(
    (a) =>
      a.patientName?.toLowerCase().includes(search.toLowerCase()) ||
      a.prescriptionDetails?.diagnosis?.toLowerCase().includes(search.toLowerCase()) ||
      a.reason?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredPending = pendingAppointments.filter(
    (app) =>
      app.patientName?.toLowerCase().includes(search.toLowerCase()) ||
      app.reason?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans pb-24">
      
      <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">

        {/* ── HEADER SECTION ── */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#1E3A5F] to-[#122c4a] rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-[#1E3A5F]/20">
          {/* Background Accents */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-10 w-72 h-72 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 text-blue-200 shadow-inner">
                  <FileSignature size={24} />
                </div>
                <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">Prescription Records</h1>
              </div>
              <p className="text-blue-200/80 text-sm md:text-base font-medium max-w-md">
                Manage and review all medical prescriptions issued to your patients.
              </p>
            </div>

            <div className="w-full md:w-96 relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={20} />
              <input
                type="text"
                placeholder="Search by patient name or diagnosis..."
                className="w-full pl-12 pr-4 py-3.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-sm font-semibold text-white placeholder:text-blue-200/50 focus:bg-white focus:text-slate-800 focus:placeholder:text-slate-400 focus:ring-4 focus:ring-white/20 outline-none transition-all shadow-inner"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* ── STATS BAR ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
           <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
             <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100"><Clock size={20}/></div>
             <div><p className="text-2xl font-black text-slate-800 leading-none">{pendingAppointments.length}</p><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Pending Rx</p></div>
           </div>
           <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
             <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100"><FileText size={20}/></div>
             <div><p className="text-2xl font-black text-slate-800 leading-none">{historyAppointments.length}</p><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Completed</p></div>
           </div>
        </div>

        {/* ── TABS ── */}
        <div className="flex bg-slate-200/50 p-1.5 rounded-xl w-full max-w-sm border border-slate-200">
          <button 
            onClick={() => setActiveTab("pending")}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === "pending" ? "bg-white text-indigo-700 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
            }`}
          >
            Pending Actions
          </button>
          <button 
            onClick={() => setActiveTab("history")}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
              activeTab === "history" ? "bg-white text-indigo-700 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
            }`}
          >
            Prescription History
          </button>
        </div>

        {/* ── CONTENT AREA ── */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="relative w-16 h-16 mb-4">
              <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-[#1E3A5F] border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-slate-500 font-semibold animate-pulse">Loading records...</p>
          </div>
        ) : activeTab === "history" ? (
          /* HISTORY TAB */
          filteredHistory.length === 0 ? (
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-12 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-500">
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 border-4 border-slate-100 shadow-sm">
                <FileText size={32} className="text-slate-300" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 mb-2">No Completed Appointments</h2>
              <p className="text-slate-500 text-sm max-w-sm mb-8">
                 {search 
                   ? "We couldn't find any completed appointments matching your search." 
                   : "There are no completed appointments in your history yet."}
              </p>
              {search && (
                <button 
                  onClick={() => setSearch("")} 
                  className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition-colors"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-8 fade-in">
              {filteredHistory.map((app, index) => (
                <div
                  key={app.id}
                  className="group bg-white rounded-3xl border border-slate-100 p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-xl hover:border-indigo-100 transition-all duration-300 flex flex-col relative overflow-hidden"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform duration-500" />
                  
                  <div className="flex items-start justify-between mb-6 z-10">
                    <div className="flex items-center gap-4">
                      <img 
                        src={app.patientImage || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                        alt={app.patientName} 
                        className="w-14 h-14 rounded-2xl object-cover ring-4 ring-white shadow-md bg-white shrink-0" 
                      />
                      <div>
                        <h3 className="text-lg font-black text-slate-800 group-hover:text-indigo-700 transition-colors tracking-tight leading-tight">{app.patientName}</h3>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-1.5">
                          <CalendarDays size={12} className="text-indigo-400" /> {app.date || "Unknown Date"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 flex-1 z-10">
                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100/80">
                      <p className="text-[10px] font-black uppercase text-indigo-500 tracking-widest flex items-center gap-1.5 mb-1.5">
                        <Activity size={12} /> Reason for Visit
                      </p>
                      <p className="text-sm font-bold text-slate-700 line-clamp-1">
                        {app.reason || "General Checkup"}
                      </p>
                    </div>

                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
                      <p className="text-[10px] font-black uppercase text-blue-500 tracking-widest flex items-center gap-1.5">
                        <FileText size={12} /> Prescription Status
                      </p>
                      <div className="flex items-center">
                        {app.hasPrescription ? (
                          <span className="flex items-center gap-2 text-emerald-600 font-bold bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 text-xs shadow-sm">
                             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Written
                          </span>
                        ) : (
                          <span className="flex items-center gap-2 text-rose-500 font-bold bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-100 text-xs shadow-sm">
                             <div className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Not Written
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="z-10 mt-6 pt-6 border-t border-slate-100/80">
                    {app.hasPrescription ? (
                      <button 
                        onClick={() => router.push(`/doctor/prescription/${app.id}`)}
                        className="w-full py-3.5 rounded-2xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-bold text-sm transition-all border border-indigo-100 hover:border-transparent flex items-center justify-center gap-2 shadow-sm hover:shadow-lg hover:shadow-indigo-600/20 active:scale-[0.98]"
                      >
                        View Prescription <ChevronRight size={16} />
                      </button>
                    ) : (
                      <button 
                        onClick={() => router.push(`/doctor/prescription/${app.id}`)}
                        className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all shadow-md hover:shadow-xl hover:shadow-indigo-600/30 flex items-center justify-center gap-2 active:scale-[0.98]"
                      >
                        <FilePlus size={16} /> Write Prescription
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          /* PENDING TAB */
          filteredPending.length === 0 ? (
            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-12 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-500">
              <div className="w-24 h-24 bg-amber-50 rounded-full flex items-center justify-center mb-6 border-4 border-amber-100 shadow-sm">
                <FilePlus size={40} className="text-amber-400" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-2">No Pending Actions</h2>
              <p className="text-slate-500 max-w-sm mb-8">
                 {search 
                   ? "We couldn't find any pending appointments matching your search criteria." 
                   : "All caught up! There are no accepted appointments awaiting a prescription right now."}
              </p>
              {search && (
                <button 
                  onClick={() => setSearch("")} 
                  className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-sm transition-colors"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-8 fade-in">
              {filteredPending.map((app, index) => (
                <div
                  key={app.id}
                  className="group bg-white rounded-3xl border border-slate-100 p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-xl hover:border-blue-100 transition-all duration-300 flex flex-col relative overflow-hidden"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform duration-500" />
                  
                  <div className="flex items-start justify-between mb-6 z-10">
                    <div className="flex items-center gap-4">
                      <img 
                        src={app.patientImage || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                        alt={app.patientName} 
                        className="w-14 h-14 rounded-2xl object-cover ring-4 ring-white shadow-md bg-white shrink-0" 
                      />
                      <div>
                        <h3 className="text-lg font-black text-slate-800 group-hover:text-[#1E3A5F] transition-colors tracking-tight leading-tight">{app.patientName}</h3>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1 flex items-center gap-1.5">
                          ID: GW-{app.patientId}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 flex-1 z-10">
                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
                      <div>
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5 mb-1.5">
                          <CalendarDays size={12} /> Appointment Date
                        </p>
                        <p className="text-sm font-bold text-slate-700">
                          {app.date}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5 mb-1.5 justify-end">
                          <Clock size={12} /> Time
                        </p>
                        <p className="text-sm font-bold text-slate-700">
                          {app.time}
                        </p>
                      </div>
                    </div>
                    
                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-100/80">
                      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5 mb-1.5">
                        Reason / Symptoms
                      </p>
                      <p className="text-sm font-bold text-slate-600 line-clamp-2">
                        {app.reason || "General Checkup"}
                      </p>
                    </div>
                  </div>
                  
                  <div className="z-10 mt-6 pt-6 border-t border-slate-100/80">
                    <button 
                      onClick={() => router.push(`/doctor/prescription/${app.id}`)}
                      className="w-full py-3.5 rounded-2xl bg-[#1E3A5F] hover:bg-[#162d4a] text-white font-bold text-sm transition-all shadow-md hover:shadow-xl hover:shadow-blue-900/20 flex items-center justify-center gap-2 active:scale-[0.98]"
                    >
                      <FilePlus size={16} /> Write Prescription
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        )}

      </div>
    </div>
  );
}


