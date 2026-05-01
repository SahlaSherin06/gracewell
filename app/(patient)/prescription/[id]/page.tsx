"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { 
  ArrowLeft, Pill, Stethoscope, Printer, Activity, FileSignature, CalendarDays
} from "lucide-react";
import { getAppointmentById, getPatientById, getPrescriptionByAppointmentId } from "@/lib/api";

export default function PatientPrescriptionViewer() {
  const { id } = useParams(); // appointment id
  const router = useRouter();
  const { user } = useAuth(); // patient

  const [appointment, setAppointment] = useState<any>(null);
  const [rx, setRx] = useState<any>(null);

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const data = await getAppointmentById(id as string);
        if (!data) return;

        const pData = await getPatientById(data.patientId);
        setAppointment({ ...data, patientData: pData });

        const existingRx = await getPrescriptionByAppointmentId(id as string);
        if (existingRx) {
           setRx(existingRx);
        }
      } catch (err) {
        console.error("Failed to load data", err);
      }
    };

    if (id) fetchAppointment();
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  if (!appointment || !rx) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
      {!rx && appointment ? (
         <p className="text-xl font-bold text-slate-500">Prescription not found.</p>
      ) : (
         <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      )}
    </div>
  );

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #prescription-pad, #prescription-pad * {
            visibility: visible;
          }
          #prescription-pad {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>
      <div className="min-h-screen bg-slate-100/60 p-4 sm:p-6 md:p-10 pb-24 font-sans selection:bg-[#1E3A5F]/20">
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">

          {/* ── TOP ACTION BAR (Hidden on Print) ── */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
            <button 
              onClick={() => router.back()}
              className="flex items-center gap-2 text-slate-500 hover:text-[#1E3A5F] font-bold bg-slate-50 hover:bg-blue-50 px-5 py-2.5 rounded-xl transition-all border border-slate-100"
            >
              <ArrowLeft size={18} /> Go Back
            </button>

            <div className="flex items-center gap-3">
              <button 
                onClick={handlePrint}
                className="flex items-center gap-2 text-[#1E3A5F] bg-blue-50 border border-blue-200 hover:bg-blue-100 hover:shadow-md font-bold px-6 py-2.5 rounded-xl transition-all"
              >
                <Printer size={18} /> Print Prescription
              </button>
            </div>
          </div>

          {/* ── RX PAD (Only this shows on print) ── */}
          <div id="prescription-pad" className="relative bg-white shadow-2xl shadow-slate-300/40 border-t-[24px] border-[#1E3A5F] rounded-b-3xl overflow-hidden min-h-[900px]">
            
            {/* Subtle watermark background */}
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none">
              <Stethoscope size={600} />
            </div>

            {/* PAD HEADER */}
            <div className="p-8 md:p-14 border-b border-slate-200 relative bg-white overflow-hidden">
               <div className="flex justify-between items-start relative z-10">
                 <div>
                   <h1 className="text-4xl font-black text-slate-800 tracking-tighter">GraceWell</h1>
                   <p className="text-sm font-bold text-blue-600 tracking-widest mt-1 uppercase">Hospital & Clinic</p>
                   <div className="w-12 h-1 bg-blue-600 mt-4 rounded-full"></div>
                 </div>
                 <div className="text-right text-slate-600 space-y-1">
                   <p className="font-black text-slate-800 text-lg">{rx.doctorName || "Dr. Authorized"}</p>
                   <p className="text-sm font-semibold text-slate-500">Medical Professional</p>
                   <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full inline-block">Reg No: GW-{rx.doctorId}8992</p>
                 </div>
               </div>

               {/* Rx Watermark at the top right/center */}
               <div className="absolute -top-10 right-1/3 opacity-[0.04] pointer-events-none select-none">
                  <span className="font-serif text-[14rem] font-bold text-[#1E3A5F] leading-none">Rx</span>
               </div>
            </div>

          {/* PATIENT INFO BANNER */}
          <div className="bg-[#1E3A5F] border-b border-slate-200 p-6 md:px-14 flex flex-wrap gap-x-16 gap-y-6 print:bg-slate-50 print:text-slate-800 text-white">
             <div>
               <p className="text-[10px] font-black uppercase text-blue-200 tracking-widest mb-1.5 print:text-slate-400">Patient Name</p>
               <p className="font-bold text-white text-lg print:text-slate-800">{appointment.patientName}</p>
             </div>
             <div>
               <p className="text-[10px] font-black uppercase text-blue-200 tracking-widest mb-1.5 print:text-slate-400">Age / Gender</p>
               <p className="font-bold text-white text-lg print:text-slate-800">{appointment.patientData?.age || "N/A"} <span className="text-blue-300/50 mx-1 print:text-slate-300">/</span> {appointment.patientData?.gender || "N/A"}</p>
             </div>
             <div>
               <p className="text-[10px] font-black uppercase text-blue-200 tracking-widest mb-1.5 print:text-slate-400">Date</p>
               <p className="font-bold text-white text-lg print:text-slate-800">{rx.date || new Date().toLocaleDateString()}</p>
             </div>
             <div>
               <p className="text-[10px] font-black uppercase text-blue-200 tracking-widest mb-1.5 print:text-slate-400">Patient ID</p>
               <p className="font-bold text-white text-lg print:text-slate-800">#PAT-{appointment.patientId}</p>
             </div>
          </div>

          {/* PAD BODY */}
          <div className="p-8 md:p-14 flex flex-col md:flex-row gap-12 pointer-events-none">
            
            {/* LEFT COLUMN: Vitals & Details */}
            <div className="w-full md:w-1/3 space-y-10 border-r-0 md:border-r border-slate-200 md:pr-10">
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-[#1E3A5F]">
                   <div className="p-2 bg-blue-50 rounded-xl print:bg-transparent print:p-0"><Activity size={20} /></div>
                   <h3 className="font-black text-sm tracking-widest uppercase">Symptoms</h3>
                </div>
                 <div className="w-full text-sm p-4 bg-slate-50 border border-slate-200 rounded-2xl min-h-[120px] shadow-inner font-medium text-slate-700 print:border-none print:shadow-none print:bg-transparent print:p-0 whitespace-pre-wrap">
                   {rx.symptoms || "Not recorded"}
                 </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-[#1E3A5F]">
                   <div className="p-2 bg-blue-50 rounded-xl print:bg-transparent print:p-0"><Stethoscope size={20} /></div>
                   <h3 className="font-black text-sm tracking-widest uppercase">Diagnosis</h3>
                </div>
                 <div className="w-full text-sm p-4 bg-slate-50 border border-slate-200 rounded-2xl min-h-[120px] shadow-inner font-medium text-slate-700 print:border-none print:shadow-none print:bg-transparent print:p-0 whitespace-pre-wrap">
                   {rx.diagnosis || "Not recorded"}
                 </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Medicines & Advice */}
            <div className="flex-1 space-y-10">
              
              {/* MEDICINES LIST */}
              <div className="space-y-4">
                {rx.medicines?.map((med: any, i: number) => (
                  <div key={i} className="group relative bg-white border border-slate-200 shadow-sm rounded-2xl p-5 print:border-none print:shadow-none print:p-2 print:border-b print:rounded-none">
                    <div className="grid grid-cols-12 gap-3 items-end print:gap-1">
                       
                       <div className="col-span-12 sm:col-span-4 print:col-span-4">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5 mb-1.5 print:hidden">
                             <Pill size={12} className="text-blue-500" /> Medicine
                          </label>
                          <div className="w-full p-2.5 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg shadow-inner print:border-none print:shadow-none print:bg-transparent print:p-0">
                            {med.name || "N/A"}
                          </div>
                       </div>

                       <div className="col-span-12 sm:col-span-3 print:col-span-3">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block print:hidden">Dosage</label>
                          <div className="w-full p-2.5 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg shadow-inner print:border-none print:shadow-none print:bg-transparent print:p-0">
                            {med.dosage || "N/A"}
                          </div>
                       </div>

                       <div className="col-span-12 sm:col-span-2 print:col-span-2">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block print:hidden">Duration</label>
                          <div className="w-full p-2.5 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg shadow-inner print:border-none print:shadow-none print:bg-transparent print:p-0">
                            {med.duration || "N/A"}
                          </div>
                       </div>

                       <div className="col-span-12 sm:col-span-3 print:col-span-3">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block print:hidden">Instruction</label>
                          <div className="w-full p-2.5 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg shadow-inner print:border-none print:shadow-none print:bg-transparent print:p-0">
                            {med.instruction || "N/A"}
                          </div>
                       </div>

                    </div>
                  </div>
                ))}
              </div>
              
              <div className="pt-8 space-y-4">
                <div className="flex items-center gap-3 text-[#1E3A5F]">
                   <div className="p-2 bg-blue-50 rounded-xl print:bg-transparent print:p-0"><FileSignature size={20} /></div>
                   <h3 className="font-black text-sm tracking-widest uppercase">Advice / Instructions</h3>
                </div>
                 <div className="w-full text-sm p-4 bg-slate-50 border border-slate-200 rounded-2xl min-h-[120px] shadow-inner font-medium text-slate-700 print:border-none print:shadow-none print:bg-transparent print:p-0 whitespace-pre-wrap">
                   {rx.advice || "No specific advice"}
                 </div>
              </div>

            </div>
          </div>

          {/* PAD FOOTER */}
          <div className="p-8 md:p-14 pt-0 mt-10 flex justify-between items-end border-t border-slate-100 print:border-none">
             <div className="w-72 bg-slate-50 p-5 rounded-2xl border border-slate-200 shadow-inner print:border-none print:shadow-none print:bg-transparent print:p-0">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3 block">Follow-up Review Date</label>
                <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200 transition-all print:border-none print:p-0">
                   <CalendarDays size={20} className="text-[#1E3A5F] print:hidden" />
                   <div className="w-full text-sm font-bold text-slate-800 bg-transparent">
                     {rx.followUp || "No follow-up required"}
                   </div>
                </div>
             </div>

             <div className="text-center pt-8">
                <div className="w-56 border-b-2 border-slate-400 border-dashed pb-12 mb-3 relative">
                   <div className="absolute bottom-2 inset-x-0 font-serif text-3xl text-blue-900/40 -rotate-6 select-none pointer-events-none print:text-black/50">
                      Digitally Signed
                   </div>
                </div>
                <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Doctor's Signature</p>
             </div>
          </div>
          </div>
        </div>
      </div>
    </>
  );
}
