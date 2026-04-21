"use client";

import { useEffect, useState } from "react";
import { Building2, GraduationCap, Award, Clock, Star, MapPin, Mail, AlertTriangle, ShieldCheck, Contact} from "lucide-react";
import { useAuth } from "@/context/authContext";
import { getDoctorById } from "@/lib/api"

export default function DoctorProfile() {
  const { user } = useAuth();
  const [doctor, setDoctor] = useState<any>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.id) return;
      const data = await getDoctorById(user.id);
      setDoctor(data);
    };
    fetchProfile();
  }, [user?.id]);

  if (!doctor) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#1E3A5F] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* ── HEADER BANNER ── */}
      <div className="h-64 md:h-80 w-full bg-gradient-to-r from-[#1E3A5F] via-[#2A4D7C] to-[#1E3A5F] relative">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 md:-mt-32 relative z-10">
        
        {/* ── PROFILE TOP CARD ── */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 md:p-10 mb-8 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden">
          {/* Top Edge Highlight */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-400 to-[#1E3A5F]" />

          {/* Avatar */}
          <div className="w-32 h-32 md:w-48 md:h-48 rounded-full border-4 border-white shadow-lg shrink-0 overflow-hidden bg-slate-100 flex items-center justify-center relative">
            {doctor.image ? (
              <img src={doctor.image} alt={doctor.name} className="object-cover w-full h-full" />
            ) : (
              <ShieldCheck size={64} className="text-slate-300" />
            )}
          </div>

          {/* Name & Title */}
          <div className="flex-1 space-y-4 pt-2">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight">{doctor.name}</h1>
                <p className="text-lg font-bold text-blue-600 mt-1">{doctor.specialty} Specialist</p>
                <div className="flex flex-wrap items-center gap-4 mt-3 text-sm font-bold text-slate-500">
                  <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-full"><Award size={16} />{doctor.qualification}</div>
                  <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-full"><Building2 size={16} />{doctor.hospital}</div>
                  <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-full"><Star size={16} className="text-amber-500 fill-amber-500"/>{doctor.exp}</div>
                </div>
              </div>
              
              {/* Emergency Badge */}
              {doctor.handlesEmergency && (
                <div className="flex items-center gap-2 bg-rose-50 text-rose-600 border border-rose-200 font-bold px-4 py-2.5 rounded-2xl shadow-sm shrink-0">
                  <AlertTriangle size={18} className="animate-pulse" /> Handles Emergencies
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100">
               <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-2">Professional Biography</h3>
               <p className="text-slate-600 leading-relaxed text-sm md:text-base font-medium max-w-4xl">{doctor.bio}</p>
            </div>
          </div>
        </div>

        {/* ── BOTTOM GRID ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN */}
          <div className="space-y-8">
             {/* Contact Info */}
             <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
               <h2 className="text-lg font-black text-slate-800 flex items-center gap-2 mb-6">
                 <Contact size={20} className="text-[#1E3A5F]" /> Contact Information
               </h2>
               <div className="space-y-4">
                  <div className="flex items-center gap-3 text-slate-600 font-bold text-sm bg-slate-50 p-4 rounded-2xl">
                     <Mail size={18} className="text-blue-500 shrink-0" />
                     <span className="truncate">{doctor.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600 font-bold text-sm bg-slate-50 p-4 rounded-2xl">
                     <MapPin size={18} className="text-emerald-500 shrink-0" />
                     <span className="truncate">{doctor.hospital}, City Center</span>
                  </div>
               </div>
             </div>

             {/* Availability */}
             <div className="bg-[#1E3A5F] rounded-3xl p-6 md:p-8 shadow-xl shadow-blue-900/20 text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 p-6 opacity-10"><Clock size={100}/></div>
               <h2 className="text-lg font-black flex items-center gap-2 mb-6 relative z-10">
                 <Clock size={20} className="text-blue-300" /> Availability Outline
               </h2>
               <div className="space-y-3 relative z-10">
                 {doctor.availability?.length > 0 ? (
                   doctor.availability.map((av: any, i: number) => (
                     <div key={i} className="flex justify-between items-center bg-white/10 p-3 rounded-xl backdrop-blur-sm">
                       <span className="font-bold text-sm text-blue-100">{av.day}</span>
                       <span className="text-xs font-black bg-white text-[#1E3A5F] px-2 py-1 rounded-lg">{av.time}</span>
                     </div>
                   ))
                 ) : (
                   <p className="text-sm font-medium text-blue-200">No specific hours posted.</p>
                 )}
               </div>
             </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-2 space-y-8">
             
             {/* Education & Experience Flex/Grid */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* EDUCATION */}
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
                  <h2 className="text-lg font-black text-slate-800 flex items-center gap-2 mb-6">
                    <GraduationCap size={20} className="text-[#1E3A5F]" /> Education & Training
                  </h2>
                  <div className="space-y-4 border-l-2 border-slate-100 ml-3">
                    {doctor.education?.length > 0 ? (
                      doctor.education.map((edu: string, i: number) => (
                        <div key={i} className="relative pl-6">
                          <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-blue-100 border-2 border-white shadow-sm flex items-center justify-center">
                             <div className="w-1.5 h-1.5 bg-[#1E3A5F] rounded-full" />
                          </div>
                          <p className="text-sm font-bold text-slate-700 leading-snug">{edu}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-400 pl-4">No records provided.</p>
                    )}
                  </div>
                </div>

                {/* EXPERIENCE */}
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
                  <h2 className="text-lg font-black text-slate-800 flex items-center gap-2 mb-6">
                    <ShieldCheck size={20} className="text-[#1E3A5F]" /> Clinical Experience
                  </h2>
                  <div className="space-y-4 border-l-2 border-slate-100 ml-3">
                    {doctor.experience?.length > 0 ? (
                      doctor.experience.map((exp: any, i: number) => (
                        <div key={i} className="relative pl-6">
                          <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-blue-100 border-2 border-white shadow-sm flex items-center justify-center">
                             <div className="w-1.5 h-1.5 bg-[#1E3A5F] rounded-full" />
                          </div>
                          <p className="text-sm font-bold text-slate-800 leading-snug">{exp.roles || exp.role}</p>
                          <p className="text-xs font-black text-slate-400 mt-1">{exp.period}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-400 pl-4">No records provided.</p>
                    )}
                  </div>
                </div>
             </div>

             {/* REVIEWS */}
             <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
               <h2 className="text-lg font-black text-slate-800 flex items-center gap-2 mb-6">
                 <Star size={20} className="text-[#1E3A5F]" /> Patient Reviews
               </h2>
               {doctor.reviews?.length > 0 ? (
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   {doctor.reviews.map((rev: string, i: number) => (
                     <div key={i} className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                        <div className="flex gap-1 mb-3">
                          {[1,2,3,4,5].map(s => <Star key={s} size={14} className="fill-amber-400 text-amber-400" />)}
                        </div>
                        <p className="text-sm font-medium text-slate-600 italic">"{rev}"</p>
                     </div>
                   ))}
                 </div>
               ) : (
                 <p className="text-sm text-slate-400">No reviews yet.</p>
               )}
             </div>

          </div>
        </div>
      </div>
    </div>
  );
}
