"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation"; 
import { useAuth } from "@/context/authContext";
import { getAppointmentsByPatient, getAllDoctors, updateAppointmentStatus } from "@/lib/api";
import { Calendar, Clock, User, Search, AlertCircle, Loader2, Activity, ArrowRight, FileText } from "lucide-react";
import { toast } from "react-toastify";
import gsap from "gsap";

type TabType = "All" | "Upcoming" | "Completed" | "Cancelled";

export default function MyAppointments() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter(); 
  const [appointments, setAppointments] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>("All");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Custom Modal State
  const [cancelModal, setCancelModal] = useState<string | null>(null);
  
  const containerRef = useRef(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.id) {
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        const [apps, docs] = await Promise.all([
          getAppointmentsByPatient(user.id.toString()),
          getAllDoctors(),
        ]);

        const enriched = apps.map((app: any) => ({
          ...app,
          doctor: docs.find((d: any) => String(d.id) === String(app.doctorId)) || {
              name: app.doctorName || "Unknown",
              specialty: "General",
              image: null
          },
        }));

        // Sort latest first automatically
        enriched.reverse();

        setAppointments(enriched);

        const ctx = gsap.context(() => {
          const tl = gsap.timeline({ defaults: { ease: "power3.out", duration: 0.6 } });

          tl.fromTo(".animate-header", { y: -16 }, { y: 0, clearProps: "transform" })
            .fromTo(".animate-tabs", { scale: 0.98 }, { scale: 1, clearProps: "transform" }, "-=0.3")
            .fromTo(".animate-card", { y: 20 }, { y: 0, stagger: 0.08, clearProps: "transform" }, "-=0.2");
        }, containerRef);

        return () => ctx.revert();
      } catch {
        toast.error("Failed to load your appointments");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [user, authLoading]);

  const executeCancel = async (id: string) => {
    try {
      await updateAppointmentStatus(id, "Cancelled");
      setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status: "Cancelled" } : a));
      toast.success("Appointment successfully cancelled!", { position: "bottom-right" });
    } catch {
      toast.error("Cancellation failed. Try again.");
    } finally {
      setCancelModal(null);
    }
  };

  const filteredAppointments = appointments.filter((app) => {
    const status = app.status?.toLowerCase().trim();

    const matchesTab =
      activeTab === "All"
        ? true
        : activeTab === "Upcoming"
        ? status === "pending" || status === "confirmed" || status === "accepted"
        : activeTab === "Completed"
        ? status === "completed" 
        : activeTab === "Cancelled"
        ? status === "cancelled"
        : false;

    const matchesSearch =
      app.doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  return (
    <div ref={containerRef} className="min-h-screen bg-[#FDFDFF] pb-16 sm:pb-20 relative overflow-x-hidden">
      
      {/* CUSTOM CANCEL MODAL DIRECTIVE */}
      {cancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm px-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl sm:rounded-[2rem] p-6 sm:p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-300 border border-slate-100">
             <div className="w-16 h-16 sm:w-20 sm:h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-5 sm:mb-6 shadow-inner">
                <AlertCircle size={36} />
             </div>
             <h3 className="text-xl sm:text-2xl font-semibold text-center text-slate-800 mb-2 tracking-tight">Cancel Booking?</h3>
             <p className="text-center text-sm font-medium text-slate-500 mb-6 sm:mb-8 leading-relaxed">Are you absolutely sure you want to cancel this appointment? This action cannot be reversed.</p>
             <div className="flex flex-col sm:flex-row gap-3">
               <button onClick={() => setCancelModal(null)} className="flex-1 py-3.5 bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-100 active:scale-[0.98] transition-all">Keep it</button>
               <button onClick={() => executeCancel(cancelModal)} className="flex-1 py-3.5 bg-rose-500 text-white font-bold rounded-2xl hover:bg-rose-600 active:scale-[0.98] transition-all shadow-lg shadow-rose-500/30">Yes, Cancel</button>
             </div>
          </div>
        </div>
      )}

      {/* HEADER OVERLAY */}
      <div className="animate-header py-10 sm:py-14 md:h-72 w-full bg-gradient-to-r from-[#1E3A5F] via-[#2A4D7C] to-[#1E3A5F] relative flex flex-col justify-center px-4 sm:px-6 lg:px-8 overflow-hidden rounded-2xl sm:rounded-t-none sm:rounded-b-[3rem] shadow-xl">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
        
        <div className="max-w-7xl mx-auto w-full relative z-10 flex flex-col md:flex-row justify-between items-center gap-4 sm:gap-6">
           <div className="text-white text-center md:text-left">
              <h1 className="text-2xl sm:text-3xl md:text-5xl font-semibold tracking-tight flex items-center gap-3 sm:gap-4 justify-center md:justify-start">
                <Calendar className="w-7 h-7 sm:w-10 sm:h-10 md:w-12 md:h-12 opacity-80 shrink-0" /> My Appointments
              </h1>
              <p className="text-blue-100 mt-2 sm:mt-3 font-medium text-sm sm:text-base md:text-lg">Manage and track your consultation history</p>
           </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-1 sm:px-6 lg:px-8 mt-4 sm:-mt-10 relative z-20 space-y-6 sm:space-y-8">
        
        {/* SEARCH BAR & FILE METRICS */}
        <div className="bg-white rounded-2xl sm:rounded-[2rem] shadow-xl shadow-blue-900/10 p-3 sm:p-4 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3 sm:gap-4 border border-blue-50">
           <div className="relative w-full lg:max-w-md flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-400" size={20} />
              <input
                type="text"
                placeholder="Search by specialty or doctor name..."
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-50 border-none outline-none focus:ring-4 focus:ring-blue-500/10 text-slate-800 text-sm sm:text-base font-bold placeholder:text-slate-400 placeholder:font-medium transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
           </div>

           <div className="animate-tabs grid grid-cols-2 sm:flex gap-1.5 sm:gap-2 bg-slate-50 p-1.5 rounded-2xl border border-slate-100 w-full lg:w-auto">
            {(["All", "Upcoming", "Completed", "Cancelled"] as TabType[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 sm:px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider sm:tracking-widest whitespace-nowrap transition-all duration-300 text-center
                ${
                  activeTab === tab
                    ? "bg-[#1E3A5F] text-white shadow-md shadow-blue-900/20 scale-100"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-700 hover:scale-[0.98]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* APPOINTMENTS GRID */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-blue-300" size={50} />
          </div>
        ) : filteredAppointments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 md:gap-8">
            {filteredAppointments.map((app) => (
              <div key={app.id} className="animate-card h-full">
                <AppointmentCard
                  app={app}
                  onCancel={() => setCancelModal(app.id)}
                  onViewDetails={(id) => router.push(`/myappointments/${id}`)}
                />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState onBook={() => router.push("/bookappointments")} activeTab={activeTab} />
        )}
      </div>
    </div>
  );
}

// ── UI COMPONENTS ──

function AppointmentCard({ app, onCancel, onViewDetails }: { app: any; onCancel: () => void; onViewDetails: (id: string) => void }) {
  const isCancellable = app.status === "Confirmed" || app.status === "Pending" || app.status === "Accepted";
  
  return (
    <div className="bg-white rounded-2xl sm:rounded-[2rem] shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 h-full flex flex-col overflow-hidden relative group">
      
      {/* Decorative Blur */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-50 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="p-4 sm:p-6 md:p-8 flex flex-col flex-1 relative z-10">
        <div className="flex flex-wrap sm:flex-nowrap justify-between items-start gap-3 mb-5 sm:mb-6">
          <div className="flex gap-3 sm:gap-4 items-center min-w-0">
            <div className="relative shrink-0">
              {app.doctor.image ? (
                 <img src={app.doctor.image} alt="doc" className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-[1rem] object-cover ring-4 ring-slate-50 shadow-sm" />
              ) : (
                 <img src="https://cdn-icons-png.flaticon.com/512/149/149071.png" alt="doc" className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-[1rem] object-cover ring-4 ring-slate-50 shadow-sm bg-white" />
              )}
              {isCancellable && (
                <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                   <Activity size={14} className="text-emerald-500" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-base sm:text-lg text-slate-800 tracking-tight leading-tight truncate">
                {app.doctor.name}
              </h3>
              <p className="text-[10px] uppercase tracking-widest font-bold text-blue-500 mt-1 truncate">
                {app.doctor.specialty}
              </p>
            </div>
          </div>
          <div className="shrink-0">
            <StatusBadge status={app.status === 'Accepted' ? 'Confirmed' : app.status} />
          </div>
        </div>

        {/* Schedule Metric Box */}
        <div className="bg-slate-50 rounded-2xl p-3 sm:p-4 flex gap-2 sm:gap-4 divide-x divide-slate-200 border border-slate-100 mb-6 sm:mb-8 shadow-sm">
           <div className="flex-1 min-w-0 text-center">
              <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1.5 flex items-center justify-center gap-1"><Calendar size={10}/> Date</span>
              <span className="block text-xs sm:text-sm font-bold text-slate-700 truncate">{app.date}</span>
           </div>
           <div className="flex-1 min-w-0 text-center pl-2 sm:pl-4">
              <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest mb-1.5 flex items-center justify-center gap-1"><Clock size={10}/> Time</span>
              <span className="block text-xs sm:text-sm font-bold text-slate-700 truncate">{app.time}</span>
           </div>
        </div>

        <div className="mt-auto flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => onViewDetails(app.id)}
            className="flex-1 py-3.5 rounded-2xl bg-[#1E3A5F] text-white text-sm font-bold hover:shadow-lg hover:shadow-blue-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            Insights <ArrowRight size={16}/>
          </button>
          
          {isCancellable && (
            <button
              onClick={onCancel}
              className="py-3.5 px-6 rounded-2xl bg-white border border-rose-200 text-rose-600 text-sm font-bold hover:bg-rose-50 hover:border-rose-300 active:scale-[0.98] transition-all shadow-sm"
            >
              Cancel
            </button>
          )}

          {app.status === "Completed" && (
            <button
              onClick={() => window.location.href = `/prescription/${app.id}`}
              className="flex-1 py-3.5 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 text-sm font-bold hover:bg-emerald-100 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm whitespace-nowrap"
            >
              <FileText size={16} /> Prescription
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onBook, activeTab }: { onBook: () => void, activeTab: string }) {
  return (
    <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-100 shadow-xl shadow-blue-900/5 px-6 max-w-2xl mx-auto">
      <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 border-8 border-white shadow-sm">
        <AlertCircle size={40} className="text-blue-300" />
      </div>
      <h3 className="text-2xl font-semibold text-slate-800 tracking-tight mb-2">
        No {activeTab} Appointments
      </h3>
      <p className="text-slate-500 font-medium text-sm mb-8">
        Your timeline is currently clear. You have no medical records matching this filter category.
      </p>
      <button 
        onClick={onBook}
        className="bg-[#1E3A5F] text-white px-8 py-3.5 rounded-2xl font-bold hover:bg-opacity-90 hover:shadow-lg hover:shadow-blue-900/20 active:scale-[0.98] transition-all shadow-md"
      >
        Book a New Appointment
      </button>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    Pending: "bg-amber-50 text-amber-600 border-amber-200",
    Confirmed: "bg-blue-50 text-blue-600 border-blue-200",
    Completed: "bg-emerald-50 text-emerald-600 border-emerald-200",
    Cancelled: "bg-rose-50 text-rose-600 border-rose-200",
  };
  return (
    <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border shadow-sm ${styles[status] || "bg-slate-100 text-slate-500"}`}>
      {status || "Unknown"}
    </span>
  );
}