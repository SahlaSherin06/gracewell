"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getPatientById, getAppointmentsByPatient } from "@/lib/api";
import {
  Calendar,
  FileText,
  Stethoscope,
  Phone,
  Mail,
  Activity,
  X,
  ChevronLeft,
  MapPin,
  CalendarDays,
  Clock,
  ClipboardList,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

export default function PatientMedicalHistory() {
  const params = useParams();
  const router = useRouter();
  const patientId = params?.id as string;

  const [patient, setPatient] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<any | null>(null);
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

  const stats = [
    { 
      label: "Total Visits", 
      value: appointments.length, 
      icon: <CalendarDays className="text-slate-500" size={16} />,
    },
    { 
      label: "Pending", 
      value: appointments.filter((a) => a.status === "Pending").length, 
      icon: <Clock className="text-slate-500" size={16} />,
    },
    { 
      label: "Completed", 
      value: appointments.filter((a) => a.status === "Accepted").length, 
      icon: <Activity className="text-slate-500" size={16} />,
    },
    { 
      label: "Records", 
      value: prescriptions.length, 
      icon: <FileText className="text-slate-500" size={16} />,
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-6 h-6 border-2 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white p-6 text-center">
        <AlertCircle size={32} className="text-slate-300 mb-4" />
        <h2 className="text-lg font-semibold text-slate-800">Patient not found</h2>
        <button onClick={() => router.back()} className="mt-4 text-sm font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4">
          Go back to registry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFBFC] pb-20">
      <div className="max-w-6xl mx-auto px-6 py-10">
        {/* BREADCRUMB */}
        <button 
          onClick={() => router.back()}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-600 transition-colors text-sm font-medium mb-8"
        >
          <ChevronLeft size={16} />
          Back to Patient List
        </button>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* SIDEBAR */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/60 shadow-sm">
              <div className="flex flex-col items-center text-center">
                <PatientAvatar name={patient.name} className="w-20 h-20 rounded-2xl text-xl mb-4" />
                <h1 className="text-xl font-semibold text-slate-900">{patient.name}</h1>
                <p className="text-xs font-medium text-slate-400 mt-1 uppercase tracking-wider">
                  Patient ID: {String(patient.id).slice(-6)}
                </p>
                
                <div className="flex gap-2 mt-4">
                  <span className="px-3 py-1 bg-slate-50 text-slate-600 text-[10px] font-semibold rounded-full border border-slate-100">
                    {patient.gender || "N/A"}
                  </span>
                  <span className="px-3 py-1 bg-slate-50 text-slate-600 text-[10px] font-semibold rounded-full border border-slate-100">
                    Age {patient.age || "--"}
                  </span>
                </div>
              </div>

              <div className="mt-8 space-y-4 border-t border-slate-50 pt-6">
                <div className="flex items-center gap-3 text-slate-600">
                  <Phone size={14} className="text-slate-400" />
                  <span className="text-sm font-normal">{patient.phone || "No phone provided"}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <Mail size={14} className="text-slate-400" />
                  <span className="text-sm font-normal truncate">{patient.email || "No email provided"}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {stats.map((s) => (
                <div key={s.label} className="bg-white border border-slate-200/60 rounded-xl p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    {s.icon}
                    <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{s.label}</span>
                  </div>
                  <p className="text-xl font-semibold text-slate-800">{s.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* MAIN CONTENT */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-50 flex items-center gap-3">
                <ClipboardList size={18} className="text-slate-400" />
                <h2 className="text-base font-semibold text-slate-800">Appointment History</h2>
              </div>

              <div className="divide-y divide-slate-50">
                {sortedAppointments.length === 0 ? (
                  <div className="py-20 text-center">
                    <p className="text-sm text-slate-400">No appointments found for this patient.</p>
                  </div>
                ) : (
                  sortedAppointments.map((a) => (
                    <div 
                      key={a.id}
                      onClick={() => setSelectedAppointment(a)}
                      className="group px-6 py-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-5">
                        <div className="w-10 h-10 rounded-lg bg-slate-50 flex flex-col items-center justify-center border border-slate-100 group-hover:bg-white transition-colors">
                          <span className="text-[8px] font-bold text-slate-400 uppercase leading-none mb-0.5">
                            {new Date(a.date).toLocaleString('default', { month: 'short' })}
                          </span>
                          <span className="text-sm font-semibold text-slate-700 leading-none">
                            {new Date(a.date).getDate()}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">{a.reason || "General Checkup"}</p>
                          <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-400">
                            <span className="flex items-center gap-1"><Clock size={12} /> {a.time}</span>
                            <span className="flex items-center gap-1"><MapPin size={12} /> In-Clinic</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <span className={`px-2.5 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider border ${
                          a.status === 'Accepted' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                          a.status === 'Pending' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-slate-50 text-slate-400 border-slate-100'
                        }`}>
                          {a.status === 'Accepted' ? 'Completed' : a.status}
                        </span>
                        <ChevronLeft size={14} className="text-slate-300 rotate-180" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DRAWER */}
      {selectedAppointment && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[1px]" onClick={() => setSelectedAppointment(null)} />
          <div className="relative w-full max-w-md h-full bg-white shadow-xl animate-in slide-in-from-right duration-300 flex flex-col">
            <div className="p-6 border-b border-slate-50 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Appointment Details</h3>
              <button onClick={() => setSelectedAppointment(null)} className="p-2 hover:bg-slate-50 rounded-lg transition-colors text-slate-400">
                <X size={18} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Date</p>
                  <p className="text-sm font-normal text-slate-700">{selectedAppointment.date}</p>
                </div>
                <div className="p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Time</p>
                  <p className="text-sm font-normal text-slate-700">{selectedAppointment.time}</p>
                </div>
              </div>

              <div>
                <h4 className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-3">Status</h4>
                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-bold text-[10px] uppercase border ${
                  selectedAppointment.status === 'Accepted' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                }`}>
                  <div className={`w-1 h-1 rounded-full ${selectedAppointment.status === 'Accepted' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                  {selectedAppointment.status === 'Accepted' ? 'Completed' : selectedAppointment.status}
                </div>
              </div>

              <div>
                <h4 className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-3">Reason for Visit</h4>
                <p className="text-sm font-normal text-slate-600 leading-relaxed">
                  {selectedAppointment.reason || "Routine medical examination and consultation."}
                </p>
              </div>

              <div>
                <h4 className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-3">Doctor's Note</h4>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-sm font-normal text-slate-500 italic leading-relaxed">
                    "{selectedAppointment.doctorMessage || "No notes provided for this session."}"
                  </p>
                </div>
              </div>

              {/* VIEW PRESCRIPTION - Only for Completed (Accepted) status */}
              {selectedAppointment.status === 'Accepted' && (
                <div className="pt-4 border-t border-slate-50">
                  <button 
                    onClick={() => router.push(`/doctor/prescription/${selectedAppointment.id}`)}
                    className="w-full flex items-center justify-center gap-2 py-3.5 bg-slate-900 text-white rounded-xl text-xs font-semibold uppercase tracking-wider hover:bg-slate-800 transition-colors shadow-sm"
                  >
                    <Stethoscope size={14} /> 
                    View Prescription 
                    <ExternalLink size={12} className="opacity-60" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PatientAvatar({
  name,
  className = "",
}: {
  name?: string;
  className?: string;
}) {
  const initials = (name || "P")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "P";

  return (
    <div className={`flex items-center justify-center bg-slate-900 text-white font-semibold border-4 border-white shadow-sm ${className}`}>
      {initials}
    </div>
  );
}
