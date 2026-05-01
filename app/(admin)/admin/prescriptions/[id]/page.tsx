"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  FileText,
  Calendar,
  Stethoscope,
  User,
  Activity,
  AlertCircle,
  FileCheck2,
  Clock,
  Pill,
  Printer,
  ArrowLeft,
  Loader2
} from "lucide-react";
import { getAllPrescriptions, getPatientById } from "@/lib/api";

function PrescriptionDetailsContent() {
  const router = useRouter();
  const params = useParams();
  const prescriptionId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [prescription, setPrescription] = useState<any>(null);

  useEffect(() => {
    const fetchPrescription = async () => {
      try {
        setLoading(true);
        const prescriptions = await getAllPrescriptions();
        const found = prescriptions?.find((p: any) => String(p.id) === prescriptionId);
        
        if (found) {
          const patientData = await getPatientById(found.patientId);
          setPrescription({
            ...found,
            patientName: patientData?.name || "Unknown Patient",
            patientAge: patientData?.age || "N/A",
            patientGender: patientData?.gender || "N/A",
          });
        }
      } catch (error) {
        console.error("Failed to fetch prescription:", error);
      } finally {
        setLoading(false);
      }
    };
    
    if (prescriptionId) {
      fetchPrescription();
    }
  }, [prescriptionId]);

  if (loading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!prescription) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center text-center">
        <h2 className="text-2xl font-bold text-slate-800">Prescription not found</h2>
        <button onClick={() => router.push('/admin/prescriptions')} className="mt-4 text-blue-600 hover:underline">
          Go back to prescriptions
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl w-full min-w-0 space-y-6 pb-12 sm:space-y-8 p-4 md:p-8 font-sans">
      {/* Header (Hidden when printing) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            onClick={() => router.push('/admin/prescriptions')}
            className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-700"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1E3A5F] sm:text-3xl">
              Prescription Details
            </h1>
          </div>
        </div>
        <button 
          onClick={() => window.print()}
          className="px-4 sm:px-5 py-2 sm:py-2.5 text-sm font-bold text-white bg-[#1E3A5F] rounded-xl hover:bg-blue-900 transition-all shadow-md flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Printer className="w-4 h-4" /> Print
        </button>
      </div>

      <div className="relative bg-white w-full min-w-0 rounded-2xl sm:rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col animate-in fade-in duration-300 print:shadow-none print:border-none print:rounded-none">
        
        {/* Prescription Header */}
        <div className="relative overflow-hidden bg-white border-b border-slate-100 p-5 sm:p-6 md:p-8 flex items-start justify-between">
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center border border-blue-200 shadow-sm text-blue-600 shrink-0">
              <FileText className="w-6 h-6 sm:w-8 sm:h-8" />
            </div>
            <div>
              <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 mb-1 print:text-[#1E3A5F]">Prescription Record</h2>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm font-medium text-slate-500">
                <span>ID: {prescription.id}</span>
                <span className="hidden sm:inline">•</span>
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {prescription.date}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 md:p-8 bg-slate-50/50 print:bg-white flex-1 relative space-y-6 sm:space-y-8 print:space-y-6 print:p-0 print:pt-6">
          
          {/* Doctor & Patient Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 print:gap-4">
            
            {/* Doctor Box */}
            <div className="bg-white p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden print:border print:border-slate-300 print:shadow-none print:rounded-xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 print:hidden"></div>
              <h3 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 sm:mb-4 flex items-center gap-2">
                <Stethoscope className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500" /> Prescribed By
              </h3>
              <p className="text-lg sm:text-xl font-bold text-slate-900 mb-1 print:text-[#1E3A5F]">{prescription.doctorName}</p>
              <p className="text-xs sm:text-sm font-semibold text-slate-500">Consulting Physician</p>
            </div>

            {/* Patient Box */}
            <div className="bg-white p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm relative overflow-hidden print:border print:border-slate-300 print:shadow-none print:rounded-xl">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2 print:hidden"></div>
              <h3 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 sm:mb-4 flex items-center gap-2">
                <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500" /> Patient Details
              </h3>
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-3">
                <div>
                  <p className="text-lg sm:text-xl font-bold text-slate-900 mb-1 print:text-[#1E3A5F]">{prescription.patientName}</p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-500">Patient ID: {prescription.patientId}</p>
                </div>
                <div className="sm:text-right">
                  <span className="inline-flex items-center justify-center px-2 sm:px-3 py-1 rounded-lg text-[10px] sm:text-xs font-bold bg-slate-100 text-slate-700 print:border print:border-slate-300">
                    {prescription.patientAge} yrs • {prescription.patientGender}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Diagnosis and Notes */}
          <div className="grid grid-cols-1 gap-4 sm:gap-6 print:gap-4">
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm overflow-hidden print:border print:border-slate-300 print:shadow-none print:rounded-xl">
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100 print:divide-slate-300">
                
                <div className="p-4 sm:p-6 space-y-4">
                  <div>
                    <h4 className="text-[10px] sm:text-xs font-bold text-[#1E3A5F] uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5" /> Diagnosis
                    </h4>
                    <p className="text-sm sm:text-base text-slate-800 font-semibold leading-relaxed">
                      {prescription.diagnosis || <span className="text-slate-400 italic">No diagnosis provided</span>}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-50 print:border-slate-200">
                    <h4 className="text-[10px] sm:text-xs font-bold text-orange-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" /> Symptoms
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                      {prescription.symptoms || <span className="text-slate-400 italic">No symptoms provided</span>}
                    </p>
                  </div>
                </div>

                <div className="p-4 sm:p-6 space-y-4 bg-slate-50/50 print:bg-white">
                  <div>
                    <h4 className="text-[10px] sm:text-xs font-bold text-teal-600 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5" /> Medical Advice & Notes
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                      {prescription.advice || <span className="text-slate-400 italic">No advice provided</span>}
                    </p>
                  </div>
                  
                  {prescription.nextConsultation && (
                    <div className="pt-4 mt-auto">
                      <div className="inline-flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-blue-50 border border-blue-100 w-full print:bg-white print:border-slate-300">
                        <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 shrink-0" />
                        <div>
                          <p className="text-[10px] sm:text-xs font-bold text-blue-800 uppercase tracking-wider">Next Consultation</p>
                          <p className="text-xs sm:text-sm font-extrabold text-blue-900 mt-0.5">{prescription.nextConsultation}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Medicines List */}
          <div className="space-y-4 print:pt-4">
            <h3 className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-widest flex items-center gap-2 px-2 print:text-[#1E3A5F]">
              <Pill className="w-4 h-4 sm:w-5 sm:h-5 text-[#1E3A5F]" /> Prescribed Medications
            </h3>
            
            <div className="bg-white w-full min-w-0 rounded-2xl sm:rounded-3xl border border-slate-100 shadow-sm overflow-hidden print:border print:border-slate-300 print:shadow-none print:rounded-xl">
              {prescription.medicines && prescription.medicines.length > 0 ? (
                <div className="overflow-x-auto w-full">
                  <table className="min-w-full divide-y divide-slate-100 print:divide-slate-300">
                    <thead className="bg-slate-50/80 print:bg-slate-100/50">
                      <tr>
                        <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider print:text-[#1E3A5F]">Medicine Name</th>
                        <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider print:text-[#1E3A5F]">Dosage</th>
                        <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider print:text-[#1E3A5F]">Duration</th>
                        <th className="px-4 sm:px-6 py-3 sm:py-4 text-left text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider print:text-[#1E3A5F]">Instructions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 print:divide-slate-200">
                      {prescription.medicines.map((med: any, idx: number) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                          <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                            <span className="text-xs sm:text-sm font-bold text-slate-900">{med.name || "-"}</span>
                          </td>
                          <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                            <span className="inline-flex px-2 py-1 rounded-lg bg-blue-50 text-blue-700 text-[10px] sm:text-xs font-bold border border-blue-100 print:bg-white print:border-slate-300 print:text-slate-800">
                              {med.dosage || "-"}
                            </span>
                          </td>
                          <td className="px-4 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                            <span className="text-xs sm:text-sm font-medium text-slate-700">{med.duration || "-"}</span>
                          </td>
                          <td className="px-4 sm:px-6 py-3 sm:py-4 min-w-[200px]">
                            <span className="text-xs sm:text-sm font-medium text-slate-600 block">{med.instruction || "-"}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center">
                  <p className="text-slate-500 font-medium">No medicines prescribed.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PrescriptionDetailsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    }>
      <PrescriptionDetailsContent />
    </Suspense>
  );
}
