"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { 
  ArrowLeft, Pill, Stethoscope, Save, Printer, Plus, Trash2, 
  Activity, FileSignature, CalendarDays
} from "lucide-react";
import { getAppointmentById, getPatientById, getPrescriptionByAppointmentId, createPrescription, updateAppointmentStatus } from "@/lib/api";

export default function PrescriptionPage() {
  const { id } = useParams(); // appointment id
  const router = useRouter();
  const { user } = useAuth(); // doctor

  const [appointment, setAppointment] = useState<any>(null);

  const [form, setForm] = useState({
    diagnosis: "",
    symptoms: "",
    advice: "",
    followUp: "",
    medicines: [{ name: "", dosage: "", duration: "", instruction: "" }],
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);

  // Predefined Dropdown Options
  const dosageOptions = ["1-0-1", "1-1-1", "0-0-1", "1-0-0", "SOS", "As directed"];
  const durationOptions = ["1 Day", "3 Days", "5 Days", "1 Week", "2 Weeks", "1 Month", "Ongoing"];
  const instructionOptions = ["After Food", "Before Food", "Empty Stomach", "With warm water", "At Bedtime"];

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const data = await getAppointmentById(id as string);
        if (!data) return;

        const pData = await getPatientById(data.patientId);
        setAppointment({ ...data, patientData: pData });

        const existingRx = await getPrescriptionByAppointmentId(id as string);
        if (existingRx) {
           setForm({
              diagnosis: existingRx.diagnosis || "",
              symptoms: existingRx.symptoms || "",
              advice: existingRx.advice || "",
              followUp: existingRx.followUp || "",
              medicines: existingRx.medicines?.length 
                 ? existingRx.medicines 
                 : [{ name: "", dosage: "", duration: "", instruction: "" }]
           });
           setIsReadOnly(true);
        }
      } catch (err) {
        console.error("Failed to load data", err);
      }
    };

    if (id) fetchAppointment();
  }, [id]);

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleMedicineChange = (index: number, field: string, value: string) => {
    const updated = [...form.medicines];
    (updated[index] as any)[field] = value;
    setForm({ ...form, medicines: updated });
  };

  const addMedicine = () => {
    setForm({
      ...form,
      medicines: [...form.medicines, { name: "", dosage: "", duration: "", instruction: "" }],
    });
  };

  const removeMedicine = (index: number) => {
    const updated = form.medicines.filter((_, i) => i !== index);
    setForm({ ...form, medicines: updated });
  };

  const handleSubmit = async () => {
    if (isReadOnly) return;
    setIsSaving(true);
    try {
      const existingRx = await getPrescriptionByAppointmentId(id as string);
      if (existingRx) {
        alert("Prescription already exists for this appointment.");
        return;
      }

      const payload = {
        appointmentId: id,
        patientId: appointment?.patientId,
        doctorId: appointment?.doctorId,
        doctorName: user?.name,
        date: new Date().toISOString().split("T")[0],
        ...form,
      };

      await createPrescription(payload);
      await updateAppointmentStatus(id as string, "Completed");

      // Redirect to Patient Medical History page
      router.push(`/doctor/patients/${appointment.patientId}`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!appointment) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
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
              className="w-full sm:w-auto flex justify-center items-center gap-2 text-slate-500 hover:text-[#1E3A5F] font-bold bg-slate-50 hover:bg-blue-50 px-5 py-2.5 rounded-xl transition-all border border-slate-100"
            >
              <ArrowLeft size={18} /> Go Back
            </button>

            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <button 
                onClick={handlePrint}
                className="w-full sm:w-auto flex justify-center items-center gap-2 text-[#1E3A5F] bg-blue-50 border border-blue-200 hover:bg-blue-100 hover:shadow-md font-bold px-6 py-2.5 rounded-xl transition-all"
              >
                <Printer size={18} /> Print Prescription
              </button>
              {!isReadOnly && (
                <button 
                  onClick={handleSubmit}
                  disabled={isSaving}
                  className="w-full sm:w-auto flex justify-center items-center gap-2 text-white bg-[#1E3A5F] hover:bg-[#162d4a] font-bold px-8 py-2.5 rounded-xl shadow-lg shadow-[#1E3A5F]/20 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Save size={18} /> {isSaving ? "Saving..." : "Save Prescription"}
                </button>
              )}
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
               <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center relative z-10 gap-6">
                 <div>
                   <h1 className="text-4xl font-black text-slate-800 tracking-tighter">GraceWell</h1>
                   <p className="text-sm font-bold text-blue-600 tracking-widest mt-1 uppercase">Hospital & Clinic</p>
                   <div className="w-12 h-1 bg-blue-600 mt-4 rounded-full"></div>
                 </div>
                 <div className="text-left sm:text-right text-slate-600 space-y-1">
                   <p className="font-black text-slate-800 text-lg">{user?.name || "Dr. Authorized"}</p>
                   <p className="text-sm font-semibold text-slate-500">{(user as any)?.specialization || "General Medicine, Chief Consultant"}</p>
                   <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full inline-block">Reg No: GW-{(user?.id || 101)}8992</p>
                 </div>
               </div>

               {/* Rx Watermark at the top right/center */}
               <div className="absolute -top-10 right-1/3 opacity-[0.04] pointer-events-none select-none">
                  <span className="font-serif text-[14rem] font-bold text-[#1E3A5F] leading-none">Rx</span>
               </div>
            </div>

          {/* PATIENT INFO BANNER */}
          <div className="bg-[#1E3A5F] border-b border-slate-200 p-5 sm:p-6 md:px-14 flex flex-col sm:flex-row flex-wrap gap-4 sm:gap-x-16 sm:gap-y-6 print:bg-slate-50 print:text-slate-800 text-white">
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
               <p className="font-bold text-white text-lg print:text-slate-800">{new Date().toLocaleDateString()}</p>
             </div>
             <div>
               <p className="text-[10px] font-black uppercase text-blue-200 tracking-widest mb-1.5 print:text-slate-400">Patient ID</p>
               <p className="font-bold text-white text-lg print:text-slate-800">#PAT-{appointment.patientId}</p>
             </div>
          </div>

          {/* PAD BODY */}
          <div className={`p-5 sm:p-8 md:p-14 flex flex-col md:flex-row gap-8 md:gap-12 ${isReadOnly ? "pointer-events-none" : ""}`}>
            
            {/* LEFT COLUMN: Vitals & Details */}
            <div className="w-full md:w-1/3 space-y-10 border-r-0 md:border-r border-slate-200 md:pr-10">
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-[#1E3A5F]">
                   <div className="p-2 bg-blue-50 rounded-xl print:bg-transparent print:p-0"><Activity size={20} /></div>
                   <h3 className="font-black text-sm tracking-widest uppercase">Symptoms</h3>
                </div>
                 <textarea
                  name="symptoms"
                  value={form.symptoms}
                  onChange={handleChange}
                  className="w-full text-sm p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-[#1E3A5F] focus:ring-4 focus:ring-[#1E3A5F]/10 outline-none transition-all resize-y min-h-[120px] shadow-inner font-medium text-slate-700 print:border-none print:shadow-none print:bg-transparent print:p-0 print:resize-none"
                  placeholder="Record patient symptoms here..."
                 />
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 text-[#1E3A5F]">
                   <div className="p-2 bg-blue-50 rounded-xl print:bg-transparent print:p-0"><Stethoscope size={20} /></div>
                   <h3 className="font-black text-sm tracking-widest uppercase">Diagnosis</h3>
                </div>
                 <textarea
                  name="diagnosis"
                  value={form.diagnosis}
                  onChange={handleChange}
                  className="w-full text-sm p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-[#1E3A5F] focus:ring-4 focus:ring-[#1E3A5F]/10 outline-none transition-all resize-y min-h-[120px] shadow-inner font-medium text-slate-700 print:border-none print:shadow-none print:bg-transparent print:p-0 print:resize-none"
                  placeholder="Primary diagnosis..."
                 />
              </div>
            </div>

            {/* RIGHT COLUMN: Medicines & Advice */}
            <div className="flex-1 space-y-10">
              
              {/* MEDICINES LIST */}
              <div className="space-y-4">
                {form.medicines.map((med, i) => (
                  <div key={i} className="group relative bg-white border border-slate-200 shadow-sm rounded-2xl p-5 hover:border-blue-200 hover:shadow-md transition-all print:border-none print:shadow-none print:p-2 print:border-b print:rounded-none">
                    <div className="grid grid-cols-12 gap-3 items-end print:gap-1">
                       
                       {/* Name Input */}
                       <div className="col-span-12 sm:col-span-4 print:col-span-4">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5 mb-1.5 print:hidden">
                             <Pill size={12} className="text-blue-500" /> Medicine
                          </label>
                          <input 
                            value={med.name}
                            onChange={(e) => handleMedicineChange(i, "name", e.target.value)}
                            className="w-full p-2.5 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#1E3A5F] outline-none transition-all shadow-inner print:border-none print:shadow-none print:bg-transparent print:p-0"
                            placeholder="Enter medicine..."
                          />
                       </div>

                       {/* Dosage Input/Datalist */}
                       <div className="col-span-12 sm:col-span-3 print:col-span-3">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block print:hidden">Dosage</label>
                          <input 
                            list={`dosage-opts-${i}`}
                            value={med.dosage}
                            onChange={(e) => handleMedicineChange(i, "dosage", e.target.value)}
                            className="w-full p-2.5 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#1E3A5F] outline-none transition-all shadow-inner print:border-none print:shadow-none print:bg-transparent print:p-0"
                            placeholder="Select or type..."
                          />
                          <datalist id={`dosage-opts-${i}`}>
                            {dosageOptions.map(opt => <option key={opt} value={opt} />)}
                          </datalist>
                       </div>

                       {/* Duration Input/Datalist */}
                       <div className="col-span-12 sm:col-span-2 print:col-span-2">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block print:hidden">Duration</label>
                          <input 
                            list={`duration-opts-${i}`}
                            value={med.duration}
                            onChange={(e) => handleMedicineChange(i, "duration", e.target.value)}
                            className="w-full p-2.5 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#1E3A5F] outline-none transition-all shadow-inner print:border-none print:shadow-none print:bg-transparent print:p-0"
                            placeholder="Select or type..."
                          />
                          <datalist id={`duration-opts-${i}`}>
                            {durationOptions.map(opt => <option key={opt} value={opt} />)}
                          </datalist>
                       </div>

                       {/* Instruction Input/Datalist */}
                       <div className="col-span-12 sm:col-span-3 print:col-span-3">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 block print:hidden">Instruction</label>
                          <input 
                            list={`instruction-opts-${i}`}
                            value={med.instruction}
                            onChange={(e) => handleMedicineChange(i, "instruction", e.target.value)}
                            className="w-full p-2.5 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#1E3A5F] outline-none transition-all shadow-inner print:border-none print:shadow-none print:bg-transparent print:p-0"
                            placeholder="Select or type..."
                          />
                          <datalist id={`instruction-opts-${i}`}>
                            {instructionOptions.map(opt => <option key={opt} value={opt} />)}
                          </datalist>
                       </div>

                    </div>

                    {!isReadOnly && form.medicines.length > 1 && (
                      <button 
                        onClick={() => removeMedicine(i)}
                        className="absolute -right-3 -top-3 w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-rose-500 hover:border-rose-500 shadow-sm transition-all opacity-0 group-hover:opacity-100 print:hidden"
                        title="Remove Medicine"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}

                {!isReadOnly && (
                  <button 
                    onClick={addMedicine} 
                    className="flex items-center justify-center w-full gap-2 text-sm font-bold text-[#1E3A5F] hover:text-white bg-blue-50 hover:bg-[#1E3A5F] border border-blue-100 py-4 rounded-2xl transition-all print:hidden border-dashed"
                  >
                    <Plus size={18} /> Add Another Medicine
                  </button>
                )}
              </div>
              
              <div className="pt-8 space-y-4">
                <div className="flex items-center gap-3 text-[#1E3A5F]">
                   <div className="p-2 bg-blue-50 rounded-xl print:bg-transparent print:p-0"><FileSignature size={20} /></div>
                   <h3 className="font-black text-sm tracking-widest uppercase">Advice / Instructions</h3>
                </div>
                 <textarea
                  name="advice"
                  value={form.advice}
                  onChange={handleChange}
                  className="w-full text-sm p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-[#1E3A5F] focus:ring-4 focus:ring-[#1E3A5F]/10 outline-none transition-all resize-y min-h-[120px] shadow-inner font-medium text-slate-700 print:border-none print:shadow-none print:bg-transparent print:p-0 print:resize-none"
                  placeholder="General lifestyle or diet advice..."
                 />
              </div>

            </div>
          </div>

          {/* PAD FOOTER */}
          <div className="p-5 sm:p-8 md:p-14 pt-0 mt-6 sm:mt-10 flex flex-col sm:flex-row gap-8 sm:gap-0 justify-between items-start sm:items-end border-t border-slate-100 print:border-none">
             <div className="w-full sm:w-72 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-inner print:border-none print:shadow-none print:bg-transparent print:p-0">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-3 block">Follow-up Review Date</label>
                <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200 focus-within:border-[#1E3A5F] transition-all print:border-none print:p-0">
                   <CalendarDays size={20} className="text-[#1E3A5F] print:hidden" />
                   <input
                     type="date"
                     name="followUp"
                     value={form.followUp}
                     onChange={handleChange}
                     className="w-full text-sm font-bold text-slate-800 bg-transparent outline-none cursor-pointer"
                   />
                </div>
             </div>

             <div className="text-center pt-8">
                <div className="w-56 border-b-2 border-slate-400 border-dashed pb-12 mb-3 relative">
                   {isReadOnly && (
                      <div className="absolute bottom-2 inset-x-0 font-serif text-3xl text-blue-900/40 -rotate-6 select-none pointer-events-none print:text-black/50">
                         Digitally Signed
                      </div>
                   )}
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