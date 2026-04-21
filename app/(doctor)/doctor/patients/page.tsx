"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/authContext";
import { getPatientsByDoctor } from "@/lib/api";
import { 
  Users, Search, Droplets, VenusAndMars, 
  Phone, Mail, ArrowRight, ShieldCheck, UserCircle2 
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function MyPatientsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
const router = useRouter();

  useEffect(() => {
    const fetchPatients = async () => {
      if (!user?.id) return;
      try {
        const data = await getPatientsByDoctor(user.id);
        setPatients(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPatients();
  }, [user?.id]);

  const filteredPatients = patients.filter((p) => 
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.email?.toLowerCase().includes(search.toLowerCase()) ||
    p.phone?.includes(search)
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#1E3A5F] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFF] pb-20">
      {/* ── HEADER BANNER ── */}
      <div className="h-64 md:h-72 w-full bg-gradient-to-r from-[#1E3A5F] via-[#2A4D7C] to-[#1E3A5F] relative flex flex-col justify-center px-4 sm:px-6 lg:px-8 overflow-hidden rounded-b-[3rem] shadow-xl">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
        
        <div className="max-w-7xl mx-auto w-full relative z-10 flex flex-col md:flex-row justify-between items-center gap-6 mt-6">
           <div className="text-white text-center md:text-left pt-6 md:pt-0">
              <h1 className="text-3xl md:text-5xl font-black tracking-tight flex items-center gap-4 justify-center md:justify-start">
                <Users className="w-10 h-10 md:w-12 md:h-12 opacity-80" /> My Patients
              </h1>
              <p className="text-blue-100 mt-3 font-medium text-lg">Secure Directory of Consulted Individuals</p>
           </div>
           
           {/* Stat Box */}
           <div className="bg-white/10 backdrop-blur-md rounded-[2rem] p-6 border border-white/20 text-white min-w-[200px] text-center shadow-2xl">
              <span className="block font-black text-5xl tracking-tighter mb-1">{patients.length}</span>
              <span className="text-xs uppercase tracking-widest font-bold text-blue-200">Total Unique</span>
           </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        
        {/* ── SEARCH BAR ── */}
        <div className="bg-white rounded-[2rem] shadow-xl shadow-blue-900/10 p-4 flex items-center gap-4 mb-10 w-full max-w-3xl mx-auto border border-blue-50 transition-all focus-within:ring-4 focus-within:ring-blue-500/10 focus-within:border-blue-400">
           <Search size={22} className="text-blue-400 ml-4 shrink-0" />
           <input 
             value={search}
             onChange={(e) => setSearch(e.target.value)}
             placeholder="Search patients by name, email, or exact phone number..."
             className="flex-1 bg-transparent border-none outline-none text-slate-700 font-bold placeholder:text-slate-400 placeholder:font-medium text-lg py-2"
           />
        </div>

        {/* ── PATIENT GRID ── */}
        {filteredPatients.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPatients.map((patient, idx) => (
              <div key={idx} className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-md shadow-slate-100/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group pb-24">
                
                {/* Decorative background circle */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-50 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />

                <div className="flex items-start gap-4 mb-6 relative">
                  <div className="w-16 h-16 rounded-[1.25rem] shadow-inner shrink-0 overflow-hidden bg-slate-50 border border-slate-200 flex items-center justify-center">
                    {patient.image ? (
                      <img src={patient.image} alt={patient.name} className="w-full h-full object-cover" />
                    ) : (
                      <UserCircle2 size={40} className="text-slate-300" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-800 tracking-tight leading-snug">{patient.name}</h2>
                    <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md uppercase tracking-widest mt-1.5 inline-block">PID: #{patient.id?.slice(-6) || 'N/A'}</span>
                  </div>
                </div>

                {/* Vitals & Specs Grid */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-slate-50 rounded-2xl p-4 text-center border border-slate-100 shadow-sm">
                     <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Age</span>
                     <span className="block text-sm font-black text-slate-700">{patient.age || '--'}</span>
                  </div>
                  <div className="bg-rose-50 rounded-2xl p-4 text-center border border-rose-100 shadow-sm">
                     <span className="block text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1.5">Blood</span>
                     <span className="block text-sm font-black text-rose-700 flex items-center justify-center gap-1">
                        <Droplets size={12} className="shrink-0" /> {patient.bloodGroup || '--'}
                     </span>
                  </div>
                  <div className="bg-indigo-50 rounded-2xl p-4 text-center border border-indigo-100 shadow-sm">
                     <span className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1.5">Sex</span>
                     <span className="block text-sm font-black text-indigo-700 flex items-center justify-center gap-1">
                        <VenusAndMars size={12} className="shrink-0" /> {patient.gender?.[0] || '--'}
                     </span>
                  </div>
                </div>

                {/* Contact Logic */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-sm font-bold text-slate-600 bg-slate-50 px-5 py-3.5 rounded-[1.25rem] border border-slate-100">
                     <Phone size={18} className="text-emerald-500 shrink-0" /> {patient.phone || 'No phone recorded'}
                  </div>
                  <div className="flex items-center gap-3 text-sm font-bold text-slate-600 bg-slate-50 px-5 py-3.5 rounded-[1.25rem] border border-slate-100">
                     <Mail size={18} className="text-blue-500 shrink-0" /> <span className="truncate">{patient.email || 'No email recorded'}</span>
                  </div>
                </div>

                {/* Fixed bottom button block */}
                <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-white via-white to-transparent pt-8">
                <button
  onClick={() => router.push(`/doctor/patients/${patient.id}`)}
  className="w-full flex items-center justify-center gap-2 bg-[#1E3A5F] text-white py-4 rounded-2xl font-bold font-sm hover:shadow-xl hover:shadow-blue-900/30 active:scale-[0.98] transition-all"
>
  Medical Overview <ArrowRight size={18} />
</button>
                </div>
                
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center bg-white border border-slate-100 shadow-xl shadow-blue-900/5 rounded-[3rem] p-16 max-w-2xl mx-auto mt-10">
             <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
               <ShieldCheck className="w-12 h-12 text-blue-500" />
             </div>
             <h3 className="text-3xl font-black text-slate-800 mb-3 tracking-tight">No Patients Found</h3>
             <p className="text-slate-500 font-medium text-lg max-w-md mx-auto leading-relaxed">
               There are currently no patients securely mapped to your consultation history matching this criteria.
             </p>
          </div>
        )}
      </div>
    </div>
  );
}
