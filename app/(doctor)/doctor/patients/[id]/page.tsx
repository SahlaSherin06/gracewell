"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getPatientById, getAppointmentsByPatient } from "@/lib/api";
import {
  FileText,
  Phone,
  Mail,
  ChevronLeft,
  CalendarDays,
  Clock,
  AlertCircle,
  ExternalLink,
  MapPin,
  Activity,
  HeartPulse,
} from "lucide-react";

export default function PatientMedicalHistory() {
  const params = useParams();
  const router = useRouter();
  const patientId = params?.id as string;

  const [patient, setPatient] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [patientData, patientAppointments] = await Promise.all([
          getPatientById(patientId),
          getAppointmentsByPatient(patientId),
        ]);
        
        setPatient(patientData);
        setAppointments(patientAppointments);

        const res = await fetch("http://localhost:5000/prescriptions");
        const allPrescriptions = await res.json();
        const patientPrescriptions = allPrescriptions.filter(
          (p: any) => String(p.patientId) === String(patientId)
        );
        setPrescriptions(patientPrescriptions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (patientId) fetchData();
  }, [patientId]);

  const sortedAppointments = useMemo(() => {
    return [...appointments].sort((a, b) => {
      const aMs = new Date(`${a.date}T${a.time || "00:00"}`).getTime();
      const bMs = new Date(`${b.date}T${b.time || "00:00"}`).getTime();
      return bMs - aMs;
    });
  }, [appointments]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50/50">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-[#1E3A5F] border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50/50 p-6 text-center animate-in fade-in duration-500">
        <div className="bg-white p-10 rounded-[2rem] shadow-xl border border-slate-100 flex flex-col items-center max-w-sm">
          <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mb-6">
            <AlertCircle size={32} className="text-rose-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Patient Not Found</h2>
          <p className="text-slate-500 mb-8">The medical record you are trying to access is unavailable or deleted.</p>
          <button 
            onClick={() => router.back()} 
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-[#1E3A5F] hover:bg-[#162d4a] text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-900/20 active:scale-95"
          >
            <ChevronLeft size={18} />
            Return to Registry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 font-sans relative overflow-hidden">
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 z-10 relative">
        
        {/* ── HEADER ── */}
        <div className="flex items-center justify-between mb-8 animate-in slide-in-from-top-4 duration-500">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-slate-600 hover:text-[#1E3A5F] bg-white hover:bg-slate-50 px-4 py-2 rounded-xl transition-all font-semibold text-sm border border-slate-200 shadow-sm"
          >
            <ChevronLeft size={16} />
            Back to Patients
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* ── LEFT PROFILE COLUMN ── */}
          <div className="lg:col-span-4 space-y-6 animate-in slide-in-from-bottom-8 duration-700">
            
            {/* Main Profile Card */}
            <div className="bg-white rounded-[2.5rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 relative overflow-hidden group">
              <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-br from-blue-50 to-indigo-50/50 group-hover:h-36 transition-all duration-500 ease-out" />
              
              <div className="relative flex flex-col items-center text-center mt-6">
                <img 
                   src={patient.image || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                   alt={patient.name} 
                   className="w-32 h-32 rounded-full object-cover mb-5 shadow-xl shadow-blue-900/10 ring-[6px] ring-white border border-slate-100 bg-white" 
                />
                
                <h1 className="text-2xl font-black text-slate-800 tracking-tight">{patient.name}</h1>
                <p className="text-xs font-bold text-blue-600 mt-1.5 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full">
                  ID: GW-{String(patient.id).slice(-6)}
                </p>
                
                <div className="flex gap-3 mt-6 w-full">
                  <div className="flex-1 bg-slate-50 hover:bg-blue-50 transition-colors py-3 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Gender</p>
                    <p className="text-sm font-bold text-slate-700">{patient.gender || "N/A"}</p>
                  </div>
                  <div className="flex-1 bg-slate-50 hover:bg-blue-50 transition-colors py-3 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Age</p>
                    <p className="text-sm font-bold text-slate-700">{patient.age || "--"}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-4 pt-6 border-t border-slate-100">
                <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-2xl">
                  <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400 shrink-0">
                    <Phone size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Phone Number</p>
                    <p className="text-sm font-semibold text-slate-700 truncate">{patient.phone || "Not provided"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-2xl">
                  <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-slate-400 shrink-0">
                    <Mail size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Email Address</p>
                    <p className="text-sm font-semibold text-slate-700 truncate">{patient.email || "Not provided"}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
               <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:shadow-lg transition-all group">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 group-hover:bg-blue-600 transition-colors text-blue-600 group-hover:text-white flex items-center justify-center mb-4">
                     <CalendarDays size={20} />
                  </div>
                  <p className="text-3xl font-black text-slate-800 leading-none">{appointments.length}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 tracking-widest">Total Visits</p>
               </div>
               <div className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)] hover:shadow-lg transition-all group">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 group-hover:bg-indigo-600 transition-colors text-indigo-600 group-hover:text-white flex items-center justify-center mb-4">
                     <FileText size={20} />
                  </div>
                  <p className="text-3xl font-black text-slate-800 leading-none">{prescriptions.length}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 tracking-widest">Prescriptions</p>
               </div>
            </div>

          </div>

          {/* ── RIGHT APPOINTMENTS COLUMN ── */}
          <div className="lg:col-span-8 animate-in slide-in-from-bottom-8 duration-700 delay-100">
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col h-full min-h-[700px]">
              
              <div className="px-5 sm:px-8 py-6 sm:py-7 border-b border-slate-100 bg-white/80 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between sticky top-0 z-10 gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-50 rounded-2xl text-emerald-600 flex items-center justify-center shrink-0">
                    <Activity size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-800 tracking-tight">Visit History</h2>
                    <p className="text-xs font-semibold text-slate-400 mt-0.5">Chronological medical timeline</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 p-8 bg-slate-50/30">
                {sortedAppointments.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-slate-100">
                       <HeartPulse size={40} className="text-slate-300" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-700">No History Available</h3>
                    <p className="text-slate-500 font-medium mt-2 max-w-xs">There are no recorded appointments or medical history for this patient yet.</p>
                  </div>
                ) : (
                  <div className="relative border-l-[3px] border-slate-100 space-y-8 pl-8 ml-4">
                    {sortedAppointments.map((a, i) => (
                      <div key={a.id} className="relative group animate-in slide-in-from-right-8 fade-in duration-500" style={{ animationDelay: `${i * 100}ms` }}>
                        
                        {/* Timeline Dot */}
                        <div className={`absolute -left-[41px] top-4 w-5 h-5 rounded-full border-[4px] border-white shadow-sm transition-transform group-hover:scale-125 ${
                          a.status === 'Completed' ? 'bg-emerald-500' : 
                          a.status === 'Accepted' ? 'bg-blue-500' : 
                          a.status === 'Pending' ? 'bg-amber-400' : 
                          a.status === 'Cancelled' ? 'bg-rose-400' : 'bg-slate-300'
                        }`} />
                        
                        <div className="bg-white border border-slate-100 rounded-3xl p-5 sm:p-6 shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-blue-100 transition-all duration-300 group-hover:-translate-y-1">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-6">
                            
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
                              <div className="w-16 h-16 rounded-2xl bg-slate-50 group-hover:bg-blue-50 transition-colors flex flex-col items-center justify-center text-slate-600 border border-slate-100 shrink-0">
                                <span className="text-[10px] font-black uppercase text-slate-400 group-hover:text-blue-400 leading-none mb-1">
                                  {new Date(a.date).toLocaleString('default', { month: 'short' })}
                                </span>
                                <span className="text-xl font-black text-slate-800 group-hover:text-blue-700 leading-none">
                                  {new Date(a.date).getDate()}
                                </span>
                              </div>
                              <div>
                                <h3 className="font-bold text-slate-800 text-lg group-hover:text-blue-900 transition-colors">{a.reason || "General Consultation"}</h3>
                                <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-2">
                                  <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-md">
                                    <Clock size={12} className="text-slate-400 shrink-0" /> {a.time}
                                  </span>
                                  <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-md">
                                    <MapPin size={12} className="text-slate-400 shrink-0" /> In-Clinic
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between sm:justify-start lg:justify-end gap-3 w-full lg:w-auto mt-2 lg:mt-0 pt-4 lg:pt-0 border-t lg:border-0 border-slate-50">
                              <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border ${
                                a.status === 'Completed' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                                a.status === 'Accepted' ? 'bg-blue-50 text-blue-600 border-blue-100' : 
                                a.status === 'Pending' ? 'bg-amber-50 text-amber-600 border-amber-100' : 
                                a.status === 'Cancelled' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                'bg-slate-50 text-slate-500 border-slate-200'
                              }`}>
                                {a.status}
                              </span>
                              
                              {a.status === 'Completed' && (
                                <button 
                                  onClick={() => router.push(`/doctor/prescription/${a.id}`)}
                                  className="flex items-center gap-2 px-5 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
                                >
                                  <FileText size={14} />
                                  View Rx
                                  <ExternalLink size={12} className="ml-1 opacity-70" />
                                </button>
                              )}
                              
                              {a.status === 'Accepted' && (
                                <button 
                                  onClick={() => router.push(`/doctor/prescription/${a.id}`)}
                                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white border border-transparent rounded-xl text-xs font-bold transition-all shadow-md hover:shadow-lg shadow-blue-500/30 active:scale-95"
                                >
                                  <FileText size={14} />
                                  Write Rx
                                  <ExternalLink size={12} className="ml-1 opacity-70" />
                                </button>
                              )}

                              {a.status === 'Pending' && (
                                <button 
                                  onClick={() => router.push(`/doctor/drappointment?filter=Pending&highlight=${a.id}`)}
                                  className="flex items-center gap-2 px-5 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-100 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
                                >
                                  <Clock size={14} />
                                  Review
                                  <ExternalLink size={12} className="ml-1 opacity-70" />
                                </button>
                              )}
                            </div>

                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}

