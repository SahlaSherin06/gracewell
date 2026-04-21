"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { 
  ArrowLeft, Pill, Stethoscope, Save, Printer, Plus, Trash2, 
  User, Activity, FileSignature, Syringe, Clock, CalendarDays
} from "lucide-react";
import { getAppointmentById, getPatientById, getPrescriptionByAppointmentId, createPrescription, updateAppointmentStatus } from "@/lib/api";

export default function PrescriptionPage() {
  const { id } = useParams(); // appointment id
  const router = useRouter();
  const { user } = useAuth(); // getting the doctor logged in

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

  // 🔄 Fetch appointment details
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

  // ✏️ Handle input
  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // 💊 Handle medicines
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

  // 💾 SAVE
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

      router.push("/doctor/prescription");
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
      <div className="w-10 h-10 border-4 border-[#1E3A5F] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100/50 p-4 sm:p-6 md:p-10 pb-20 overflow-y-auto">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* ── TOP ACTION BAR (Hidden on Print) ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-bold bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm transition-all"
          >
            <ArrowLeft size={18} /> Back to Dashboard
          </button>

          <div className="flex items-center gap-3">
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 text-[#1E3A5F] bg-blue-50 border border-blue-200 hover:bg-blue-100 font-bold px-5 py-2.5 rounded-xl transition-all"
            >
              <Printer size={18} /> Print Rx
            </button>
            {!isReadOnly && (
              <button 
                onClick={handleSubmit}
                disabled={isSaving}
                className="flex items-center gap-2 text-white bg-[#1E3A5F] hover:bg-[#162d4a] font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-blue-900/20 transition-all disabled:opacity-50"
              >
                <Save size={18} /> {isSaving ? "Saving..." : "Save & Complete"}
              </button>
            )}
          </div>
        </div>

        {/* ── RX PAD ── */}
        <div className="relative bg-white shadow-2xl print:shadow-none min-h-[900px] border-t-[20px] border-[#1E3A5F] mx-auto overflow-hidden">
          
          {/* Subtle watermark background */}
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
            <Stethoscope size={600} />
          </div>

          {/* PAD HEADER */}
          <div className="p-8 md:p-12 border-b-2 border-slate-100 relative">
             <div className="flex justify-between items-start">
               <div>
                 <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight">GraceWell</h1>
                 <p className="text-sm font-bold text-slate-500 tracking-widest mt-1">HOSPITAL & CLINIC</p>
               </div>
               <div className="text-right text-slate-600 space-y-1">
                 <p className="font-bold text-slate-800">{user?.name || "Dr. Authorized"}</p>
                 <p className="text-sm">{user?.specialization || "General Medicine, Chief Consultant"}</p>
                 <p className="text-xs text-slate-500 mt-2">Registration No: GW-{(user?.id || 101)}8992</p>
               </div>
             </div>
             
             {/* Rx Symbol */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-10">
                <span className="font-serif text-[10rem] leading-none select-none text-[#1E3A5F]">Rx</span>
             </div>
          </div>

          {/* PATIENT INFO BANNER */}
          <div className="bg-slate-50 border-b border-slate-100 p-6 md:px-12 flex flex-wrap gap-x-12 gap-y-4 shadow-inner">
             <div>
               <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Patient Name</p>
               <p className="font-bold text-slate-800">{appointment.patientName}</p>
             </div>
             <div>
               <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Age / Gender</p>
               <p className="font-bold text-slate-800">{appointment.patientData?.age || "N/A"} / {appointment.patientData?.gender || "N/A"}</p>
             </div>
             <div>
               <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Date</p>
               <p className="font-bold text-slate-800">{new Date().toLocaleDateString()}</p>
             </div>
             <div>
               <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Patient ID</p>
               <p className="font-bold text-slate-800">#PAT-{appointment.patientId}</p>
             </div>
          </div>

          {/* PAD BODY */}
          <div className={`p-8 md:p-12 flex flex-col md:flex-row gap-12 min-h-[500px] ${isReadOnly ? "pointer-events-none" : ""}`}>
            
            {/* LEFT COLUMN: Vitals & Details */}
            <div className="w-full md:w-1/3 space-y-8 border-r-0 md:border-r-2 border-slate-100 md:pr-8">
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#1E3A5F]">
                   <Activity size={18} />
                   <h3 className="font-bold text-sm tracking-widest uppercase">Symptoms</h3>
                </div>
                 <textarea
                  name="symptoms"
                  value={form.symptoms}
                  onChange={handleChange}
                  className="w-full text-sm p-3 bg-white border-b-2 border-slate-100 focus:border-[#1E3A5F] outline-none transition-colors resize-y min-h-[100px]"
                  placeholder="Record patient symptoms here..."
                 />
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#1E3A5F]">
                   <Stethoscope size={18} />
                   <h3 className="font-bold text-sm tracking-widest uppercase">Diagnosis</h3>
                </div>
                 <textarea
                  name="diagnosis"
                  value={form.diagnosis}
                  onChange={handleChange}
                  className="w-full text-sm p-3 bg-white border-b-2 border-slate-100 focus:border-[#1E3A5F] outline-none transition-colors resize-y min-h-[100px]"
                  placeholder="Primary diagnosis..."
                 />
              </div>
            </div>

            {/* RIGHT COLUMN: Medicines & Advice */}
            <div className="flex-1 space-y-8">
              <div className="flex items-center justify-between">
                <span className="font-serif text-5xl leading-none text-[#1E3A5F] select-none italic pr-4">Rx</span>
              </div>

              {/* MEDICINES LIST */}
              <div className="space-y-4">
                {form.medicines.map((med, i) => (
                  <div key={i} className="group relative bg-white border-b-2 border-dashed border-slate-200 pb-4">
                    <div className="grid grid-cols-12 gap-3 items-end">
                       <div className="col-span-12 sm:col-span-5">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Medicine & Formulation</label>
                          <input 
                            value={med.name}
                            onChange={(e) => handleMedicineChange(i, "name", e.target.value)}
                            className="w-full mt-1 p-2 text-sm font-bold text-slate-800 bg-slate-50 border border-slate-100 rounded focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                            placeholder="e.g. Tab. Paracetamol 500mg"
                          />
                       </div>
                       <div className="col-span-4 sm:col-span-2">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Dosage</label>
                          <input 
                            value={med.dosage}
                            onChange={(e) => handleMedicineChange(i, "dosage", e.target.value)}
                            className="w-full mt-1 p-2 text-sm text-slate-800 bg-slate-50 border border-slate-100 rounded focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                            placeholder="e.g. 1-0-1"
                          />
                       </div>
                       <div className="col-span-4 sm:col-span-2">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Duration</label>
                          <input 
                            value={med.duration}
                            onChange={(e) => handleMedicineChange(i, "duration", e.target.value)}
                            className="w-full mt-1 p-2 text-sm text-slate-800 bg-slate-50 border border-slate-100 rounded focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                            placeholder="5 Days"
                          />
                       </div>
                       <div className="col-span-4 sm:col-span-3">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Instruction</label>
                          <input 
                            value={med.instruction}
                            onChange={(e) => handleMedicineChange(i, "instruction", e.target.value)}
                            className="w-full mt-1 p-2 text-sm text-slate-800 bg-slate-50 border border-slate-100 rounded focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                            placeholder="After food"
                          />
                       </div>
                    </div>
                    {!isReadOnly && form.medicines.length > 1 && (
                      <button 
                        onClick={() => removeMedicine(i)}
                        className="absolute right-0 top-1 text-slate-300 hover:text-rose-500 transition-colors p-1 opacity-0 group-hover:opacity-100 print:hidden"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}

                {!isReadOnly && (
                  <button 
                    onClick={addMedicine} 
                    className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-4 py-2 rounded-lg transition-all print:hidden"
                  >
                    <Plus size={16} /> Add Another Medicine
                  </button>
                )}
              </div>
              
              <div className="pt-6 space-y-3">
                <div className="flex items-center gap-2 text-[#1E3A5F]">
                   <FileSignature size={18} />
                   <h3 className="font-bold text-sm tracking-widest uppercase">Advice / Instructions</h3>
                </div>
                 <textarea
                  name="advice"
                  value={form.advice}
                  onChange={handleChange}
                  className="w-full text-sm p-3 bg-slate-50 border border-slate-100 rounded focus:bg-white focus:ring-2 focus:ring-blue-100 outline-none transition-colors resize-y min-h-[100px]"
                  placeholder="General lifestyle or diet advice..."
                 />
              </div>

            </div>
          </div>

          {/* PAD FOOTER */}
          <div className="p-8 md:p-12 pt-0 mt-8 flex justify-between items-end">
             <div className="w-64">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 block">Follow-up Review</label>
                <div className="flex items-center gap-3 border-b-2 border-slate-200 pb-2">
                   <CalendarDays size={18} className="text-slate-400" />
                   <input
                     type="date"
                     name="followUp"
                     value={form.followUp}
                     onChange={handleChange}
                     className="w-full text-sm font-bold text-slate-700 bg-transparent outline-none cursor-pointer"
                   />
                </div>
             </div>

             <div className="text-center pt-8">
                <div className="w-48 border-b-2 border-slate-800 border-dashed pb-8 mb-2">
                   {/* Signature space */}
                </div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Doctor's Signature</p>
             </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}