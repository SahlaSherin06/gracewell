"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import {
  Search,
  Filter,
  FileText,
  Activity,
  Calendar,
  Eye,
  Trash2,
  Loader2,
  Pill,
  User,
  Stethoscope,
  Clock,
  Printer,
  X,
  PlusCircle,
  FileCheck2,
  AlertCircle
} from "lucide-react";
import { getAllPrescriptions, getAllPatients } from "@/lib/api";
import { useSearchParams } from "next/navigation";

function PrescriptionsContent() {
  const searchParams = useSearchParams();
  const queryAppointmentId = searchParams.get("appointmentId");

  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [doctorFilter, setDoctorFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [prescData, ptsData] = await Promise.all([
          getAllPrescriptions(),
          getAllPatients()
        ]);
        
        // Sort prescriptions by newest first (by date, then ID descending)
        const sorted = (prescData || []).sort((a: any, b: any) => {
          const dateDiff = new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
          if (dateDiff !== 0) return dateDiff;
          return String(b.id).localeCompare(String(a.id), undefined, { numeric: true });
        });
        setPrescriptions(sorted);
        setPatients(ptsData || []);
      } catch (error) {
        console.error("Failed to fetch prescriptions data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Map patient names to prescriptions
  const enrichedPrescriptions = useMemo(() => {
    return prescriptions.map(presc => {
      const patient = patients.find(p => String(p.id) === String(presc.patientId));
      return {
        ...presc,
        patientName: patient ? patient.name : "Unknown Patient",
        patientAge: patient ? patient.age : "N/A",
        patientGender: patient ? patient.gender : "N/A",
        patientBloodGroup: patient ? patient.bloodGroup : "N/A",
      };
    });
  }, [prescriptions, patients]);

  // Use appointmentId query param if present to optionally filter or highlight
  const filteredPrescriptions = useMemo(() => {
    let filtered = enrichedPrescriptions;
    if (queryAppointmentId) {
      filtered = filtered.filter(p => String(p.appointmentId) === queryAppointmentId);
    }
    
    return filtered.filter(p => {
      const matchesSearch = 
        p.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (p.diagnosis && p.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesDoctor = doctorFilter ? p.doctorName === doctorFilter : true;
      const matchesDate = dateFilter ? p.date === dateFilter : true;
      
      return matchesSearch && matchesDoctor && matchesDate;
    });
  }, [enrichedPrescriptions, searchTerm, doctorFilter, dateFilter, queryAppointmentId]);

  const uniqueDoctors = [...new Set(enrichedPrescriptions.map(p => p.doctorName).filter(Boolean))];

  const stats = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    return {
      total: enrichedPrescriptions.length,
      today: enrichedPrescriptions.filter(p => p.date === today).length,
      medicinesTotal: enrichedPrescriptions.reduce((acc, p) => acc + (p.medicines?.length || 0), 0)
    };
  }, [enrichedPrescriptions]);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
          <p className="text-slate-500 font-medium animate-pulse">Loading prescriptions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex-1 min-w-0 font-sans">
      <div className="max-w-[1600px] mx-auto space-y-8">
        
        {/* 1. Page Header */}
        <div className="bg-[#1E3A5F] rounded-3xl shadow-lg p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-4 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
          <div className="relative z-10">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2">Prescriptions Management</h1>
            <p className="text-blue-100 font-medium text-sm md:text-base">Access, review, and manage patient medical prescriptions securely.</p>
          </div>
        </div>

        {/* 2. Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] transition-transform hover:-translate-y-1">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border bg-blue-50 text-blue-600 border-blue-100">
              <FileCheck2 size={20} />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Total Prescriptions</p>
            <p className="mt-1 text-3xl font-extrabold text-[#1E3A5F]">{stats.total}</p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] transition-transform hover:-translate-y-1">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border bg-emerald-50 text-emerald-600 border-emerald-100">
              <Calendar size={20} />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Issued Today</p>
            <p className="mt-1 text-3xl font-extrabold text-[#1E3A5F]">{stats.today}</p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] transition-transform hover:-translate-y-1">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border bg-violet-50 text-violet-600 border-violet-100">
              <Pill size={20} />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Total Medicines Logged</p>
            <p className="mt-1 text-3xl font-extrabold text-[#1E3A5F]">{stats.medicinesTotal}</p>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="bg-white w-full min-w-0 rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col relative">
          
          {/* Filters */}
          <div className="p-4 sm:p-6 border-b border-slate-100 bg-white z-10 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1 group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
              </div>
              <input
                type="text"
                placeholder="Search patient name or diagnosis..."
                className="block w-full pl-11 pr-4 py-2.5 sm:py-3 border border-slate-200 rounded-xl sm:rounded-2xl leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white text-sm font-medium transition-all shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <input 
                type="date" 
                className="block w-full sm:w-48 px-4 py-2.5 sm:py-3 text-sm font-medium border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 rounded-xl sm:rounded-2xl border bg-slate-50 focus:bg-white text-slate-700 shadow-sm transition-all"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              />
              <select 
                className="block w-full sm:w-64 pl-4 pr-10 py-2.5 sm:py-3 text-sm font-medium border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 rounded-xl sm:rounded-2xl border bg-slate-50 focus:bg-white text-slate-700 shadow-sm appearance-none cursor-pointer"
                value={doctorFilter}
                onChange={(e) => setDoctorFilter(e.target.value)}
              >
                <option value="">All Doctors</option>
                {uniqueDoctors.map(doc => <option key={doc} value={doc}>{doc}</option>)}
              </select>
            </div>
          </div>

          {/* Prescriptions Table */}
          <div className="overflow-x-auto w-full">
            <table className="min-w-full divide-y divide-slate-100">
              <thead className="bg-slate-50/50">
                <tr>
                  <th scope="col" className="px-4 sm:px-6 py-4 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                  <th scope="col" className="px-4 sm:px-6 py-4 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Patient</th>
                  <th scope="col" className="px-4 sm:px-6 py-4 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Doctor</th>
                  <th scope="col" className="px-4 sm:px-6 py-4 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Diagnosis</th>
                  <th scope="col" className="px-4 sm:px-6 py-4 sm:py-5 text-left text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Next Consult</th>
                  <th scope="col" className="px-4 sm:px-6 py-4 sm:py-5 text-center text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Medicines</th>
                  <th scope="col" className="px-4 sm:px-6 py-4 sm:py-5 text-right text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-50">
                {filteredPrescriptions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 sm:px-6 py-10 sm:py-16 text-center text-slate-500">
                      <div className="flex flex-col items-center justify-center">
                        <FileText className="w-12 h-12 sm:w-16 sm:h-16 text-slate-200 mb-4" />
                        <p className="text-lg sm:text-xl font-bold text-slate-900 mb-1">No prescriptions found</p>
                        <p className="text-xs sm:text-sm font-medium text-slate-500">Try adjusting your filters or search term.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredPrescriptions.map((presc) => (
                    <tr key={presc.id} className="hover:bg-blue-50/30 transition-colors group">
                      <td className="px-4 sm:px-6 py-3 sm:py-5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-slate-50 border border-slate-100 text-xs sm:text-sm font-bold text-slate-700">
                          <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400" />
                          {presc.date}
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-5 whitespace-nowrap">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center border-2 border-white text-blue-700 font-bold shadow-sm text-xs sm:text-base">
                            {presc.patientName.charAt(0)}
                          </div>
                          <div>
                            <span className="text-xs sm:text-sm font-bold text-slate-900 block">{presc.patientName}</span>
                            <span className="text-[10px] sm:text-xs font-medium text-slate-500">ID: {presc.patientId}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <Stethoscope className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
                          <span className="text-xs sm:text-sm font-bold text-slate-700">{presc.doctorName}</span>
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-5">
                        <div className="text-xs sm:text-sm font-medium text-slate-700 max-w-[150px] sm:max-w-[200px] truncate" title={presc.diagnosis}>
                          {presc.diagnosis || <span className="text-slate-400 italic">No diagnosis</span>}
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-5 whitespace-nowrap">
                        <div className="text-xs sm:text-sm font-medium text-slate-700">
                          {presc.nextConsultation ? (
                            <span className="inline-flex items-center gap-1 sm:gap-1.5"><Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400"/> {presc.nextConsultation}</span>
                          ) : (
                            <span className="text-slate-400 italic">Not scheduled</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-5 whitespace-nowrap text-center">
                        <span className="inline-flex items-center justify-center px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                          <Pill className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1 sm:mr-1.5 text-blue-500" />
                          {presc.medicines?.length || 0}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-5 whitespace-nowrap text-right text-xs sm:text-sm font-medium">
                        <button 
                          onClick={() => {
                            window.location.href = `/admin/prescriptions/${presc.id}`;
                          }}
                          className="px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg sm:rounded-xl transition-colors font-bold inline-flex items-center gap-1.5 sm:gap-2 border border-blue-100 hover:border-blue-600"
                        >
                          <Eye className="w-4 h-4" /> View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          <div className="p-5 border-t border-slate-100 bg-white flex flex-col sm:flex-row items-center justify-between text-sm text-slate-500 font-medium">
            <span>Showing <span className="font-bold text-slate-900">{filteredPrescriptions.length}</span> prescriptions</span>
          </div>
        </div>
      </div>


    </div>
  );
}

export default function PrescriptionsAdminPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
      </div>
    }>
      <PrescriptionsContent />
    </Suspense>
  );
}
