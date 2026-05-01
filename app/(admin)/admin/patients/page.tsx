"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  Users,
  UserPlus,
  Activity,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  FileText,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  Droplet,
  Stethoscope,
  X,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Loader2,
  UserCircle,
  ShieldCheck,
  Save,
  AlertTriangle
} from "lucide-react";
import { getAllPatients, getAllAppointments, getAllPrescriptions, updatePatient } from "@/lib/api";

const API = "http://localhost:5000";

const deletePatientLocally = async (id: string | number) => {
  const res = await fetch(`${API}/patients/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete patient");
};

export default function PatientsAdminPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [bloodGroupFilter, setBloodGroupFilter] = useState("");
  
  const [patients, setPatients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [patientToDelete, setPatientToDelete] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [patientsData, appointmentsData, prescriptionsData] = await Promise.all([
        getAllPatients(),
        getAllAppointments(),
        getAllPrescriptions()
      ]);
      setPatients(patientsData || []);
      setAppointments(appointmentsData || []);
      setPrescriptions(prescriptionsData || []);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleViewPatient = (patient: any) => {
    router.push(`/admin/patients/${patient.id}`);
  };

  const handleDeletePatient = async () => {
    if (!patientToDelete) return;
    setSubmitting(true);
    try {
      await deletePatientLocally(patientToDelete.id);
      await fetchData();
      setPatientToDelete(null);
    } catch (err) {
      console.error("Failed to delete patient", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (patient: any) => {
    try {
      const newStatus = patient.status === "Inactive" ? "Active" : "Inactive";
      await updatePatient(patient.id, { status: newStatus });
      setPatients(current => current.map(p => p.id === patient.id ? { ...p, status: newStatus } : p));
    } catch (err) {
      console.error("Failed to toggle status", err);
    }
  };

  // Process data for the table
  const enrichedPatients = useMemo(() => {
    let result = patients.map(patient => {
      const patientAppointments = appointments.filter(a => String(a.patientId) === String(patient.id));
      const patientPrescriptions = prescriptions.filter(p => String(p.patientId) === String(patient.id));
      
      // Sort appointments by date descending
      patientAppointments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      const lastAppointment = patientAppointments.length > 0 ? patientAppointments[0].date : "No visits yet";

      return {
        ...patient,
        status: patient.status || "Active", // Default to Active if not set
        appointments: patientAppointments,
        prescriptions: patientPrescriptions,
        lastAppointment,
        age: patient.age || calculateAge(patient.dob),
      };
    }).filter(patient => {
      const matchesSearch = patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            patient.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesGender = genderFilter ? patient.gender?.toLowerCase() === genderFilter.toLowerCase() : true;
      const matchesBloodGroup = bloodGroupFilter ? patient.bloodGroup === bloodGroupFilter : true;
      return matchesSearch && matchesGender && matchesBloodGroup;
    });

    // Newest first
    result.reverse();
    return result;
  }, [patients, appointments, prescriptions, searchTerm, genderFilter, bloodGroupFilter]);

  const recentActivityAppointments = useMemo(() => {
    return [...appointments]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);
  }, [appointments]);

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

  // Stats calculation
  const totalPatients = patients.length;
  const malePatients = patients.filter(p => p.gender?.toLowerCase() === "male").length;
  const femalePatients = patients.filter(p => p.gender?.toLowerCase() === "female").length;
  const recentPatients = patients.slice(-5); // "New Patients"

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
          <p className="text-slate-500 font-medium animate-pulse">Loading patient records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans flex-1 overflow-x-hidden">
      <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
        
        {/* Header - Premium Solid Blue UI */}
        <div className="relative overflow-hidden bg-[#1E3A5F] shadow-lg rounded-3xl p-6 md:p-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-sky-400/20 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/3"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/20 border border-blue-400/30 text-blue-100 text-xs font-bold uppercase tracking-widest mb-4">
                <ShieldCheck className="w-4 h-4" /> Patient Management
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">Patient Directory</h1>
              <p className="text-blue-100 font-medium">Manage and monitor patient records, medical histories, and upcoming visits.</p>
            </div>
            <div className="flex items-center gap-3">
              {/* Export Data button removed as requested */}
              {/* <button className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md hover:shadow-lg hover:from-blue-700 hover:to-indigo-700 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transform hover:-translate-y-0.5">
                <UserPlus className="w-4 h-4 mr-2" />
                Add Patient
              </button> */}
            </div>
          </div>
        </div>

        {/* Patient Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: "Total Patients", value: totalPatients, icon: Users, color: "blue" },
            { label: "New Patients", value: recentPatients.length, icon: UserPlus, color: "emerald" },
            { label: "Male Patients", value: malePatients, icon: Activity, color: "indigo" },
            { label: "Female Patients", value: femalePatients, icon: Activity, color: "purple" },
          ].map((stat, idx) => {
            const colorClasses = 
              stat.color === "blue" ? "bg-blue-50 text-blue-600 group-hover:bg-blue-100" :
              stat.color === "emerald" ? "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100" :
              stat.color === "indigo" ? "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100" :
              "bg-purple-50 text-purple-600 group-hover:bg-purple-100";

            return (
              <div key={idx} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] transition-transform hover:-translate-y-1 flex flex-col group">
                <div className={`w-12 h-12 rounded-2xl ${colorClasses} flex items-center justify-center shadow-inner mb-4 transition-colors`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1">{stat.label}</p>
                <h3 className="text-3xl font-extrabold text-[#1E3A5F]">{stat.value}</h3>
              </div>
            );
          })}
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          
          {/* Left Column: Table */}
          <div className="xl:col-span-3 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col relative">
              {/* Table Header Controls */}
              <div className="p-6 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white z-10">
                <div className="relative flex-1 w-full group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search by patient name or email..."
                    className="block w-full pl-11 pr-4 py-3.5 border border-slate-200 rounded-2xl bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white text-sm font-medium transition-all shadow-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
                  <select 
                    className="block w-full sm:w-[160px] pl-4 pr-10 py-3.5 text-sm font-medium border-slate-200 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-2xl border bg-slate-50 focus:bg-white text-slate-700 shadow-sm appearance-none cursor-pointer"
                    value={genderFilter}
                    onChange={(e) => setGenderFilter(e.target.value)}
                  >
                    <option value="">All Genders</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  <select 
                    className="block w-full sm:w-[160px] pl-4 pr-10 py-3.5 text-sm font-medium border-slate-200 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 rounded-2xl border bg-slate-50 focus:bg-white text-slate-700 shadow-sm appearance-none cursor-pointer"
                    value={bloodGroupFilter}
                    onChange={(e) => setBloodGroupFilter(e.target.value)}
                  >
                    <option value="">All Blood</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
              </div>

              {/* Patients Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead className="bg-slate-50/50">
                    <tr>
                      <th scope="col" className="px-6 py-5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Patient</th>
                      <th scope="col" className="px-6 py-5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Contact</th>
                      <th scope="col" className="px-6 py-5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Demographics</th>
                      <th scope="col" className="px-6 py-5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Last Visit</th>
                      <th scope="col" className="px-6 py-5 text-left text-[11px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                      <th scope="col" className="px-6 py-5 text-right text-[11px] font-bold text-slate-400 uppercase tracking-widest">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-50">
                    {enrichedPatients.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                          <div className="flex flex-col items-center justify-center">
                            <UserCircle className="w-12 h-12 text-slate-300 mb-3" />
                            <p className="text-lg font-bold text-[#1E3A5F]">No patients found</p>
                            <p className="text-sm font-medium">Try adjusting your filters or search term.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      enrichedPatients.map((patient) => (
                        <tr key={patient.id} className="hover:bg-blue-50/30 transition-colors group">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-12 w-12 relative">
                                <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-lg border border-slate-200">
                                  {patient.name?.charAt(0) || "U"}
                                </div>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-bold text-[#1E3A5F] group-hover:text-blue-700 transition-colors">{patient.name || "Unknown"}</div>
                                <div className="text-xs font-semibold text-slate-500 mt-0.5">ID: {patient.id}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-slate-900 flex items-center gap-2">
                              <Mail className="w-3.5 h-3.5 text-slate-400" />
                              {patient.email || "N/A"}
                            </div>
                            <div className="text-sm font-medium text-slate-500 flex items-center gap-2 mt-1">
                              <Phone className="w-3.5 h-3.5 text-slate-400" />
                              {patient.phone || "N/A"}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-semibold text-slate-900 capitalize">{patient.gender || "N/A"}, {patient.age || "N/A"} yrs</div>
                            {patient.bloodGroup && (
                              <div className="inline-flex items-center gap-1.5 mt-1.5 px-2 py-0.5 rounded-lg bg-red-50 border border-red-100 text-xs font-bold text-red-600">
                                <Droplet className="w-3 h-3 fill-red-500 text-red-500" /> 
                                {patient.bloodGroup}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700">
                              <Calendar className="w-4 h-4 text-slate-400" />
                              {patient.lastAppointment}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => handleToggleStatus(patient)}
                              className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border hover:opacity-80 transition-opacity ${
                                patient.status === 'Active' 
                                  ? 'bg-emerald-50 text-emerald-600 border-emerald-200' 
                                  : 'bg-slate-100 text-slate-600 border-slate-300'
                              }`}
                              title="Click to toggle status"
                            >
                              {patient.status}
                            </button>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button 
                                onClick={() => handleViewPatient(patient)}
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 border border-blue-100 text-blue-600 hover:bg-blue-100 transition-all"
                                title="View Details"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => setPatientToDelete(patient)}
                                className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 border border-rose-100 text-rose-600 hover:bg-rose-100 transition-all"
                                title="Delete Patient"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column: Sidebar */}
          <div className="xl:col-span-1 space-y-6">
            {/* Quick Actions removed as requested */}

            {/* Recent Activity Stream */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-[#1E3A5F]">Recent Activity</h3>
                <button 
                  onClick={() => router.push('/admin/appointments')}
                  className="text-sm text-blue-600 hover:text-blue-700 font-bold transition-colors"
                >
                  View All
                </button>
              </div>
              
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-blue-200 before:via-slate-200 before:to-transparent">
                {recentActivityAppointments.length > 0 ? recentActivityAppointments.map((apt, idx) => (
                  <div key={idx} className="relative flex items-start gap-4 group">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-blue-100 text-blue-600 shadow-sm shrink-0 z-10 group-hover:scale-110 transition-transform">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div className="flex-1 bg-slate-50 p-4 rounded-2xl border border-slate-100 group-hover:border-blue-100 group-hover:bg-blue-50/30 transition-colors">
                      <div className="text-[11px] font-bold text-blue-600 mb-1 tracking-wider uppercase">{apt.date} • {apt.time}</div>
                      <div className="text-sm font-bold text-slate-900">With {apt.doctorName}</div>
                      <div className="text-xs font-semibold text-slate-500 mt-1">Patient: {apt.patientName}</div>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-4 text-slate-500 text-sm">No recent appointments.</div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Delete Patient Modal */}
      {patientToDelete && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={() => setPatientToDelete(null)} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-200 p-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 mb-5">
              <AlertTriangle className="h-8 w-8 text-rose-600" />
            </div>
            <h2 className="text-center text-xl font-extrabold text-slate-900">Delete Patient Record?</h2>
            <p className="mt-3 text-center text-sm font-medium text-slate-500 leading-relaxed">
              Are you sure you want to delete <span className="font-bold text-slate-800">{patientToDelete.name}</span>? This action is permanent and cannot be reversed.
            </p>
            <div className="mt-8 flex gap-3">
              <button onClick={() => setPatientToDelete(null)} className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleDeletePatient} disabled={submitting} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-70 transition-colors">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />} Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
