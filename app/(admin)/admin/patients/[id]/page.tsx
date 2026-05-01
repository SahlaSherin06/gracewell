"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Droplet,
  Stethoscope,
  FileText,
  Clock,
  Activity,
  Calendar,
  Download,
  Loader2,
  Printer
} from "lucide-react";
import { getPatientById, getAppointmentsByPatient, getPrescriptionsByPatient } from "@/lib/api";

export default function PatientDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const patientId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [patient, setPatient] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const [pat, appts, pres] = await Promise.all([
          getPatientById(patientId),
          getAppointmentsByPatient(patientId),
          getPrescriptionsByPatient(patientId)
        ]);
        
        if (pat) {
          pat.age = pat.age || calculateAge(pat.dob);
          setPatient(pat);
        }
        setAppointments(appts || []);
        setPrescriptions(pres || []);
      } catch (error) {
        console.error("Failed to load patient", error);
      } finally {
        setLoading(false);
      }
    };
    if (patientId) {
      fetchDetails();
    }
  }, [patientId]);

  const calculateAge = (dob: string) => {
    if (!dob) return "N/A";
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  if (loading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center text-center">
        <h2 className="text-2xl font-bold text-slate-800">Patient not found</h2>
        <button onClick={() => router.push('/admin/patients')} className="mt-4 text-blue-600 hover:underline">
          Go back to directory
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12 sm:space-y-8 p-4 md:p-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push('/admin/patients')}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-700"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E3A5F] sm:text-3xl">
            Patient Profile
          </h1>
        </div>
      </div>

      <div className="relative bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col animate-in fade-in duration-300">
        
        {/* Profile Header */}
        <div className="relative overflow-hidden bg-[#1E3A5F] text-white p-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
          
          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6">
            <div className="h-24 w-24 rounded-[2rem] bg-white text-[#1E3A5F] flex items-center justify-center border border-white/20 shadow-xl text-4xl font-extrabold">
              {patient.name?.charAt(0) || "U"}
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-3xl font-extrabold mb-2">{patient.name || "Unknown"}</h2>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs font-bold uppercase tracking-widest text-blue-100">
                <span className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">ID: {patient.id}</span>
                <span className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10">{patient.gender}, {patient.age} yrs</span>
                {patient.bloodGroup && (
                  <span className="bg-red-500/20 text-red-100 px-3 py-1.5 rounded-lg border border-red-500/30 flex items-center gap-1.5">
                    <Droplet className="w-3.5 h-3.5 fill-red-400" /> {patient.bloodGroup}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex px-8 bg-slate-50 border-b border-slate-200 overflow-x-auto no-scrollbar">
          {[
            { id: "overview", label: "Profile Overview" },
            { id: "medical", label: "Medical History" },
            { id: "appointments", label: "Appointments" }
          ].map(tab => (
            <button 
              key={tab.id}
              className={`px-6 py-4 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'border-blue-600 text-[#1E3A5F]' 
                  : 'border-transparent text-slate-400 hover:text-slate-800'
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-8 bg-slate-50 flex-1">
          
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Contact Information</h3>
                
                <div className="flex items-center gap-4 text-slate-700">
                  <div className="bg-blue-50 border border-blue-100 p-3 rounded-2xl"><Mail className="w-5 h-5 text-blue-600" /></div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 mb-0.5">Email Address</p>
                    <p className="font-bold text-slate-900">{patient.email || "Not provided"}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 text-slate-700">
                  <div className="bg-emerald-50 border border-emerald-100 p-3 rounded-2xl"><Phone className="w-5 h-5 text-emerald-600" /></div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 mb-0.5">Phone Number</p>
                    <p className="font-bold text-slate-900">{patient.phone || "Not provided"}</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4 text-slate-700">
                  <div className="bg-violet-50 border border-violet-100 p-3 rounded-2xl"><MapPin className="w-5 h-5 text-violet-600" /></div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 mb-0.5">Home Address</p>
                    <p className="font-bold leading-relaxed text-slate-900">{patient.address || "Not provided"}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-5">Personal Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Gender</p>
                    <p className="font-bold text-[#1E3A5F] capitalize">{patient.gender || "N/A"}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Date of Birth</p>
                    <p className="font-bold text-[#1E3A5F]">{patient.dob || "N/A"}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Blood Group</p>
                    <div className="flex items-center gap-1.5 font-bold text-red-600">
                      <Droplet className="w-4 h-4 fill-red-500" /> {patient.bloodGroup || "N/A"}
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Current Status</p>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-bold border ${patient.status === 'Active' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-slate-100 border-slate-200 text-slate-600'}`}>
                      {patient.status || "Active"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'medical' && (
            <div className="space-y-6 animate-in fade-in duration-300 print:space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:hidden">
                <div className="bg-blue-50 border border-blue-200 p-6 rounded-3xl shadow-sm text-blue-900 flex items-center gap-5">
                  <div className="bg-white p-4 rounded-2xl border border-blue-100">
                    <Stethoscope className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-4xl font-extrabold">{appointments.length}</p>
                    <p className="text-[11px] font-bold text-blue-600 uppercase tracking-widest mt-1">Total Consultations</p>
                  </div>
                </div>
                
                <div className="bg-violet-50 border border-violet-200 p-6 rounded-3xl shadow-sm text-violet-900 flex items-center gap-5">
                  <div className="bg-white p-4 rounded-2xl border border-violet-100">
                    <FileText className="w-8 h-8 text-violet-600" />
                  </div>
                  <div>
                    <p className="text-4xl font-extrabold">{prescriptions.length}</p>
                    <p className="text-[11px] font-bold text-violet-600 uppercase tracking-widest mt-1">Prescriptions</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden print:border-none print:shadow-none">
                <div className="p-6 border-b border-slate-100 flex items-center justify-between print:hidden">
                  <h3 className="font-extrabold text-[#1E3A5F] text-lg">Prescription History</h3>
                </div>
                <div className="divide-y divide-slate-100">
                  {prescriptions.length > 0 ? (
                    prescriptions.map((presc: any, idx: number) => (
                      <div key={idx} className="p-6 hover:bg-slate-50 transition-colors print:bg-white print:border print:border-slate-300 print:mb-4 print:rounded-xl">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-extrabold text-slate-900 text-lg">{presc.diagnosis || "General Consultation"}</h4>
                            <div className="flex items-center gap-2 text-sm font-medium text-slate-500 mt-1">
                              <Clock className="w-4 h-4" /> {presc.date} • <Stethoscope className="w-4 h-4 ml-2" /> Dr. {presc.doctorName}
                            </div>
                          </div>
                          <button 
                            onClick={() => {
                              router.push(`/admin/prescriptions/${presc.id}`);
                            }}
                            className="print:hidden p-2 text-[#1E3A5F] hover:bg-blue-50 hover:border-blue-200 border border-transparent rounded-xl transition-all"
                            title="View / Download Prescription"
                          >
                            <Printer className="w-5 h-5" />
                          </button>
                        </div>
                        
                        {presc.symptoms && (
                          <div className="mb-4 bg-amber-50/50 p-4 rounded-2xl border border-amber-100 print:bg-white print:border-slate-200">
                            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Symptoms</span>
                            <p className="text-sm text-slate-700 mt-1 font-semibold">{presc.symptoms}</p>
                          </div>
                        )}

                        {presc.medicines && presc.medicines.length > 0 && (
                          <div className="mt-4">
                            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-2 block">Prescribed Medicines</span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {presc.medicines.map((med: any, mIdx: number) => (
                                <div key={mIdx} className="bg-white border border-slate-200 p-3 rounded-xl flex items-center gap-3 shadow-sm print:shadow-none">
                                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center border border-blue-100">
                                    <Activity className="w-4 h-4 text-blue-600" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-slate-900">{med.name}</p>
                                    <p className="text-xs font-semibold text-slate-500">{med.dosage} • {med.duration}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-slate-500 font-medium print:hidden">
                      No prescriptions found for this patient.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appointments' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-300">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50/80">
                  <tr>
                    <th scope="col" className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Date & Time</th>
                    <th scope="col" className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Doctor</th>
                    <th scope="col" className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Reason</th>
                    <th scope="col" className="px-6 py-4 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-50">
                  {appointments.length > 0 ? (
                    appointments.map((apt: any, idx: number) => (
                      <tr key={idx} className="hover:bg-blue-50/30 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-slate-900">{apt.date}</div>
                          <div className="text-xs font-semibold text-slate-500">{apt.time}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-bold text-slate-900">Dr. {apt.doctorName}</div>
                          <div className="text-xs font-semibold text-slate-500">{apt.doctorSpecialty || "General"}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-slate-700 max-w-xs truncate" title={apt.reason}>{apt.reason || "N/A"}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                            apt.status === 'Completed' ? 'bg-emerald-50 border-emerald-200 text-emerald-600' :
                            apt.status === 'Pending' ? 'bg-amber-50 border-amber-200 text-amber-600' :
                            'bg-slate-50 border-slate-200 text-slate-600'
                          }`}>
                            {apt.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-slate-500 font-medium">
                        No appointments found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
