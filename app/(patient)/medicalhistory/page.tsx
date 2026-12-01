"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/authContext";
import { getAppointmentsByPatient, getAllDoctors, getPrescriptionsByPatient } from "@/lib/api";
import {  Calendar,  Stethoscope,  Activity,  Loader2,  Pill,  ClipboardList,  Clock,  CheckCircle2,  FileText,  ArrowRight,  Search} from "lucide-react";
import gsap from "gsap";

export default function MedicalHistoryPage() {
  const { user, loading: authLoading } = useAuth() as any;

  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  
  const [searchDoctor, setSearchDoctor] = useState("");
  const [searchDate, setSearchDate] = useState("");

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.id) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);

        const [apps, docs, rxs] = await Promise.all([
          getAppointmentsByPatient(user.id),
          getAllDoctors(),
          getPrescriptionsByPatient(user.id)
        ]);

        const history = apps.filter((app: any) => app.status?.toLowerCase() === "completed");
        
        // Sort by date descending
        history.sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());

        // Attach prescription
        const historyWithRx = history.map((app: any) => {
          return {
            ...app,
            rx: rxs.find((r: any) => r.appointmentId === app.id) || null
          }
        });

        setAppointments(historyWithRx);
        setDoctors(docs);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, authLoading]);

  useEffect(() => {
    if (!loading && appointments.length > 0 && containerRef.current) {
      gsap.fromTo(
        containerRef.current.children,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power3.out" }
      );
    }
  }, [loading, appointments]);

  const getDoctor = (doctorId: string) => {
    return doctors.find((d) => d.id == doctorId);
  };

  const filteredAppointments = appointments.filter((app) => {
    const doc = getDoctor(app.doctorId);
    const docName = doc?.name ? `dr. ${doc.name.toLowerCase()}` : "";
    const matchesDoctor = docName.includes(searchDoctor.toLowerCase());
    const matchesDate = searchDate ? app.date === searchDate : true;
    return matchesDoctor && matchesDate;
  });

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#F7FAFF]">
        <Loader2 className="w-10 h-10 animate-spin text-[#2E5E94]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAFF] px-4 py-12 md:py-16 font-sans">
      <div className="max-w-4xl mx-auto mb-10">
        <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#18345E] to-[#3B72A4] tracking-tight">
          Medical History
        </h1>
        <p className="mt-3 text-lg text-gray-500 font-medium max-w-xl">
          A comprehensive record of your past consultations, diagnoses, and prescriptions.
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        
        {/* FILTERS */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#3B72A4]" size={20} />
            <input 
              type="text" 
              placeholder="Search by doctor name..." 
              value={searchDoctor}
              onChange={(e) => setSearchDoctor(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-[#E6EEF8] bg-white text-[#18345E] font-bold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm"
            />
          </div>
          <div className="relative md:w-64">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-[#3B72A4]" size={20} />
            <input 
              type="date" 
              value={searchDate}
              onChange={(e) => setSearchDate(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-[#E6EEF8] bg-white text-[#18345E] font-bold outline-none focus:ring-4 focus:ring-blue-500/10 transition-all shadow-sm"
            />
          </div>
          {(searchDoctor || searchDate) && (
            <button 
              onClick={() => { setSearchDoctor(""); setSearchDate(""); }}
              className="px-6 py-3.5 rounded-2xl font-bold bg-white border border-[#E6EEF8] text-slate-500 hover:bg-slate-50 hover:text-slate-700 transition-all shadow-sm"
            >
              Clear
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-[#2E5E94] mb-4" />
            <p className="text-[#1E3A5F] font-medium">Loading your records...</p>
          </div>
        ) : appointments.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm flex flex-col items-center">
            <div className="w-24 h-24 bg-blue-50 text-blue-300 rounded-full flex items-center justify-center mb-6">
              <FileText size={40} />
            </div>
            <h3 className="text-2xl font-bold text-[#1E3A5F]">No Medical History</h3>
            <p className="text-gray-500 mt-2 max-w-sm mx-auto font-medium">
              You don't have any completed appointments yet. Past visits and their prescriptions will appear here.
            </p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm flex flex-col items-center">
            <div className="w-24 h-24 bg-rose-50 text-rose-300 rounded-full flex items-center justify-center mb-6">
              <Search size={40} />
            </div>
            <h3 className="text-2xl font-bold text-[#1E3A5F]">No Matches Found</h3>
            <p className="text-gray-500 mt-2 max-w-sm mx-auto font-medium">
              We couldn't find any medical records matching your search filters. Try adjusting them.
            </p>
          </div>
        ) : (
          <div className="space-y-6 relative" ref={containerRef}>
            {/* Timeline line connecting items */}
            <div className="absolute left-[3.5rem] top-8 bottom-8 w-0.5 bg-gradient-to-b from-[#b2c8df] via-[#e2eaf4] to-transparent hidden md:block z-0"></div>

            {filteredAppointments.map((app) => {
              const doc = getDoctor(app.doctorId);
              
              const dateObj = new Date(app.date);
              const isValidDate = !isNaN(dateObj.getTime());
              const day = isValidDate ? dateObj.toLocaleString('default', { day: '2-digit' }) : (app.date?.split('-')[2] || '--');
              const month = isValidDate ? dateObj.toLocaleString('default', { month: 'short' }).toUpperCase() : 'MTH';

              return (
                <div key={app.id} className="relative flex flex-col md:flex-row gap-6 group">
                  
                  {/* Date Badge (Left Side) */}
                  <div className="hidden md:flex flex-col items-center z-10 w-28 shrink-0 relative mt-2">
                    <div className="w-16 h-16 bg-white border border-[#E6EEF8] shadow-sm rounded-2xl flex flex-col items-center justify-center text-[#1E3A5F] group-hover:bg-[#1E3A5F] group-hover:text-white transition-all duration-300">
                      <span className="text-2xl font-bold leading-none">{day}</span>
                      <span className="text-xs font-bold uppercase mt-0.5">{month}</span>
                    </div>
                    {app.time && (
                      <div className="absolute -bottom-3 text-xs font-semibold text-gray-500 flex items-center gap-1 bg-white px-2.5 py-1 rounded-full border border-gray-100 shadow-sm whitespace-nowrap">
                        <Clock size={10} className="text-[#3B72A4]" />
                        {app.time}
                      </div>
                    )}
                  </div>

                  {/* Content Card (Right Side) */}
                  <div className="flex-1 bg-white border border-[#E6EEF8] hover:border-[#b2c8df] rounded-2xl md:rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 p-6 md:p-8 overflow-hidden relative z-10">
                    
                    {/* Decorative Blob */}
                    <div className="absolute top-0 right-0 w-40 h-40 bg-blue-50 rounded-bl-full opacity-60 -z-10 transition-transform duration-700 group-hover:scale-125"></div>

                    {/* Mobile Date Header */}
                    <div className="md:hidden flex items-center gap-3 mb-5 text-[#1E3A5F] font-semibold bg-[#F3F7FC] p-3 rounded-xl border border-[#E6EEF8]">
                      <Calendar size={18} className="text-[#3B72A4]" />
                      <span>{app.date || "No date"}</span>
                      {app.time && (
                        <span className="text-gray-500 text-sm ml-auto flex items-center gap-1 font-medium">
                          <Clock size={14}/>{app.time}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-[#1E3A5F] to-[#3B72A4] rounded-full flex items-center justify-center shrink-0 shadow-md">
                          <Stethoscope className="text-white" size={22} />
                        </div>
                        <div className="pt-0.5">
                          <h3 className="text-xl font-bold text-[#18345E] leading-tight">
                            {doc?.name ? ` ${doc.name}` : "Doctor not assigned"}
                          </h3>
                          <p className="text-[#3B72A4] font-semibold text-sm mt-1 mb-0.5">
                            {doc?.specialization || "General"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full font-bold border border-emerald-200 shadow-sm shrink-0 self-start text-xs uppercase tracking-wide">
                        <CheckCircle2 size={14} />
                        Completed
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-100 to-transparent my-6"></div>

                    {/* Medical Details Grid */}
                    <div className="grid md:grid-cols-2 gap-5">
                      <div className="bg-[#F8FAFC] border border-gray-100 rounded-2xl p-5 hover:bg-white hover:shadow-md hover:border-[#E2EAF4] transition-all duration-300 group/box">
                        <h4 className="flex items-center justify-between text-[#18345E] font-bold text-sm mb-3 uppercase tracking-wide">
                          <span className="flex items-center gap-2">
                            <div className="p-1.5 bg-blue-100/50 rounded-lg text-[#3B72A4] group-hover/box:bg-[#1E3A5F] group-hover/box:text-white transition-colors">
                              <Activity size={16} />
                            </div>
                            Diagnosis
                          </span>
                        </h4>
                        <p className="text-gray-600 font-semibold text-sm leading-relaxed whitespace-pre-wrap">
                          {app.rx?.diagnosis || app.diagnosis || <span className="italic text-gray-400 font-medium">Diagnosis not recorded.</span>}
                        </p>
                      </div>

                      <div className="bg-[#F8FAFC] border border-gray-100 rounded-2xl p-5 hover:bg-white hover:shadow-md hover:border-[#E2EAF4] transition-all duration-300 group/box flex flex-col">
                        <h4 className="flex items-center justify-between text-[#18345E] font-bold text-sm mb-3 uppercase tracking-wide">
                          <span className="flex items-center gap-2">
                            <div className="p-1.5 bg-indigo-100/50 rounded-lg text-indigo-600 group-hover/box:bg-indigo-600 group-hover/box:text-white transition-colors">
                              <Pill size={16} />
                            </div>
                            Prescription
                          </span>
                        </h4>
                        <div className="text-gray-600 font-semibold text-sm leading-relaxed whitespace-pre-wrap flex-1">
                          {app.rx ? (
                             <ul className="list-disc pl-5 space-y-1">
                               {app.rx.medicines?.map((m: any, i: number) => (
                                 <li key={i}>
                                   <span className="font-bold text-slate-800">{m.name}</span> - {m.dosage} ({m.duration})
                                 </li>
                               ))}
                             </ul>
                          ) : (
                             <span className="italic text-gray-400 font-medium">No prescription provided.</span>
                          )}
                        </div>
                        {app.rx && (
                          <div className="mt-4 pt-3 border-t border-gray-100/50">
                            <button 
                              onClick={() => window.location.href = `/prescription/${app.id}`}
                              className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors uppercase tracking-widest"
                            >
                              View Full Prescription <ArrowRight size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Doctor Notes (If any) */}
                    {app.notes && app.notes.trim() !== '' && (
                      <div className="mt-5 bg-amber-50/50 border border-amber-100 rounded-2xl p-5 flex gap-3.5 items-start hover:shadow-md transition-shadow">
                        <div className="p-1.5 bg-amber-100 rounded-lg text-amber-600 shrink-0 mt-0.5">
                          <ClipboardList size={16} />
                        </div>
                        <div>
                          <h4 className="text-amber-800 font-bold text-sm mb-1.5 uppercase tracking-wide">Doctor's Notes</h4>
                          <p className="text-amber-900/80 font-semibold text-sm leading-relaxed whitespace-pre-wrap">
                            {app.notes}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}