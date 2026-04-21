"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/authContext";
import { getDoctorById, updateDoctor } from "@/lib/api";
import { 
  Building2, GraduationCap, Award, Clock, Star, 
  MapPin, Mail, AlertTriangle, ShieldCheck, Contact,
  Edit3, Save, X, Plus, Trash2, Camera, Lock
} from "lucide-react";

export default function DoctorProfile() {
  const { user } = useAuth();
  const [doctor, setDoctor] = useState<any>(null);
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.id) return;
      const data = await getDoctorById(user.id);
      setDoctor(data);
      setFormData(data);
    };
    fetchProfile();
  }, [user?.id]);

  const handleEditToggle = () => {
    if (!isEditing) setFormData(doctor);
    setIsEditing(!isEditing);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = await updateDoctor(doctor.id, formData);
      setDoctor(updated);
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // Generic text input handler
  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Array Handlers
  const handleStringArray = (field: string, index: number, value: string) => {
     const arr = [...(formData[field] || [])];
     arr[index] = value;
     setFormData({ ...formData, [field]: arr });
  };
  const addStringArray = (field: string) => {
     setFormData({ ...formData, [field]: [...(formData[field] || []), ""] });
  };
  const removeStringArray = (field: string, index: number) => {
     const arr = [...(formData[field] || [])];
     arr.splice(index, 1);
     setFormData({ ...formData, [field]: arr });
  };

  const handleObjArray = (field: string, index: number, key: string, value: string) => {
     const arr = [...(formData[field] || [])];
     arr[index] = { ...arr[index], [key]: value };
     setFormData({ ...formData, [field]: arr });
  };
  const addObjArray = (field: string, defaultObj: any) => {
     setFormData({ ...formData, [field]: [...(formData[field] || []), defaultObj] });
  };
  const removeObjArray = (field: string, index: number) => {
     const arr = [...(formData[field] || [])];
     arr.splice(index, 1);
     setFormData({ ...formData, [field]: arr });
  };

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
        
        {/* Floating Action Buttons */}
        <div className="absolute top-6 right-6 z-20 flex gap-3">
           {!isEditing ? (
             <button onClick={handleEditToggle} className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur text-white px-5 py-2.5 rounded-full font-bold transition-all shadow-lg border border-white/20">
               <Edit3 size={18} /> Edit Profile
             </button>
           ) : (
             <>
               <button onClick={handleEditToggle} className="flex items-center gap-2 bg-rose-500/90 hover:bg-rose-500 backdrop-blur text-white px-5 py-2.5 rounded-full font-bold transition-all shadow-lg">
                 <X size={18} /> Cancel
               </button>
               <button onClick={handleSave} disabled={isSaving} className="flex items-center gap-2 bg-emerald-500/90 hover:bg-emerald-500 backdrop-blur text-white px-6 py-2.5 rounded-full font-bold transition-all shadow-lg disabled:opacity-50">
                 <Save size={18} /> {isSaving ? "Saving..." : "Save Changes"}
               </button>
             </>
           )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 md:-mt-32 relative z-10">
        
        {/* ── PROFILE TOP CARD ── */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-6 md:p-10 mb-8 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden transition-all">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-400 to-[#1E3A5F]" />

          {/* Avatar */}
          <div className="w-32 h-32 md:w-48 md:h-48 rounded-full border-4 border-white shadow-lg shrink-0 overflow-hidden bg-slate-100 flex items-center justify-center relative group">
            {(isEditing ? formData.image : doctor.image) ? (
              <img src={isEditing ? formData.image : doctor.image} alt="Avatar" className="object-cover w-full h-full" />
            ) : (
              <ShieldCheck size={64} className="text-slate-300" />
            )}
            
            {isEditing && (
              <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm p-4">
                 <Camera size={24} className="mb-2" />
                 <input 
                   placeholder="Image URL" 
                   name="image"
                   value={formData.image || ""} 
                   onChange={handleChange}
                   className="w-full text-[10px] text-center bg-black/50 border border-white/30 rounded p-1 outline-none"
                 />
              </div>
            )}
          </div>

          {/* Name & Title */}
          <div className="flex-1 space-y-4 pt-2 w-full">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="w-full">
                {isEditing ? (
                  <input name="name" value={formData.name} onChange={handleChange} className="w-full text-3xl md:text-5xl font-black text-slate-800 tracking-tight bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-blue-100 mb-2" placeholder="Full Name" />
                ) : (
                  <h1 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight">{doctor.name}</h1>
                )}

                {isEditing ? (
                  <input name="specialty" value={formData.specialty} onChange={handleChange} className="w-64 text-lg font-bold text-blue-600 bg-blue-50 border border-blue-200 rounded-lg px-3 py-1 outline-none mt-1" placeholder="Specialty" />
                ) : (
                  <p className="text-lg font-bold text-blue-600 mt-1">{doctor.specialty} Specialist</p>
                )}

                <div className="flex flex-wrap items-center gap-4 mt-3 text-sm font-bold text-slate-500">
                  <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-full">
                    <Award size={16} />
                    {isEditing ? <input name="qualification" value={formData.qualification} onChange={handleChange} className="bg-transparent border-b border-slate-300 w-32 outline-none placeholder:text-slate-400" placeholder="MBBS, MD..." /> : doctor.qualification}
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-full">
                    <Building2 size={16} />
                    {isEditing ? <input name="hospital" value={formData.hospital} onChange={handleChange} className="bg-transparent border-b border-slate-300 w-40 outline-none" placeholder="Hospital Name" /> : doctor.hospital}
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-full">
                    <Star size={16} className="text-amber-500 fill-amber-500"/>
                    {isEditing ? <input name="exp" value={formData.exp} onChange={handleChange} className="bg-transparent border-b border-slate-300 w-20 outline-none" placeholder="Years" /> : doctor.exp}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
               <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center justify-between">
                  Professional Biography {isEditing && <span className="text-blue-500 text-xs normal-case">(Editable)</span>}
               </h3>
               {isEditing ? (
                 <textarea name="bio" value={formData.bio} onChange={handleChange} className="w-full h-32 text-slate-600 leading-relaxed font-medium bg-slate-50 border border-slate-200 rounded-xl p-4 outline-none focus:ring-2 focus:ring-blue-100 resize-none" placeholder="Write a short biography..." />
               ) : (
                 <p className="text-slate-600 leading-relaxed text-sm md:text-base font-medium max-w-4xl">{doctor.bio}</p>
               )}
            </div>
          </div>
        </div>

        {/* ── BOTTOM GRID ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT COLUMN */}
          <div className="space-y-8">
             {/* Account Info Split */}
             <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 relative">
               <div className="absolute top-0 left-0 w-full h-1 bg-slate-200" />
               <h2 className="text-lg font-black text-slate-800 flex items-center justify-between mb-6">
                 <div className="flex items-center gap-2"><Lock size={20} className="text-slate-500" /> Account Identity</div>
                 {isEditing && <span className="text-[10px] font-black uppercase text-rose-500 bg-rose-50 px-2 py-1 rounded">Read-Only</span>}
               </h2>
               <div className="space-y-3">
                  <div className="flex items-center justify-between text-slate-600 font-bold text-sm bg-slate-50 p-4 rounded-xl">
                     <div className="flex items-center gap-3">
                       <Mail size={18} className="text-blue-500 shrink-0" />
                       <span className="truncate">{doctor.email}</span>
                     </div>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 font-bold text-sm bg-slate-50 p-4 rounded-xl">
                     <div className="flex items-center gap-3">
                       <ShieldCheck size={18} className="text-indigo-500 shrink-0" />
                       <span className="truncate capitalize">{doctor.role || "Doctor"} Access Role</span>
                     </div>
                  </div>
                  <div className="flex items-center justify-between text-slate-600 font-bold text-sm bg-slate-50 p-4 rounded-xl">
                     <div className="flex items-center gap-3">
                       <Contact size={18} className="text-emerald-500 shrink-0" />
                       <span className="truncate">Global ID: #{doctor.id}</span>
                     </div>
                  </div>
                  {isEditing && (
                    <div className="mt-4 p-3 bg-slate-100 rounded-lg text-center border border-slate-200 text-xs font-bold text-slate-500">
                       To change core identity fields, please submit a request to System Administrators.
                    </div>
                  )}
               </div>
             </div>

             {/* Editable Extra Details */}
             {isEditing && (
                <div className="bg-blue-50 rounded-3xl p-6 shadow-sm border border-blue-100">
                   <h3 className="text-sm font-black text-blue-800 flex items-center gap-2 mb-4">
                     <MapPin size={16} /> Contact Details
                   </h3>
                   <label className="text-[10px] font-black uppercase text-blue-400 tracking-widest block mb-1">Public Phone</label>
                   <input name="phone" value={formData.phone || ""} onChange={handleChange} className="w-full bg-white border border-blue-200 rounded p-2 text-sm font-bold outline-none mb-3 focus:ring-2 focus:ring-blue-300" placeholder="+1..." />
                   
                   <label className="text-[10px] font-black uppercase text-blue-400 tracking-widest block mb-1">State/Region</label>
                   <input name="region" value={formData.region || ""} onChange={handleChange} className="w-full bg-white border border-blue-200 rounded p-2 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-300" placeholder="New York, USA" />
                </div>
             )}

             {/* Availability */}
             <div className="bg-[#1E3A5F] rounded-3xl p-6 md:p-8 shadow-xl shadow-blue-900/20 text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 p-6 opacity-10"><Clock size={100}/></div>
               <h2 className="text-lg font-black flex items-center gap-2 mb-6 relative z-10 text-white">
                 <Clock size={20} className="text-blue-300" /> Availability Outline
               </h2>
               <div className="space-y-3 relative z-10 text-slate-800">
                 {(isEditing ? formData.availability || [] : doctor.availability || []).map((av: any, i: number) => (
                   <div key={i} className={`flex justify-between items-center bg-white p-3 rounded-xl ${isEditing ? 'border-2 border-blue-400' : 'bg-opacity-10 backdrop-blur-sm border-none'}`}>
                     {isEditing ? (
                       <div className="flex items-center gap-2 w-full">
                           <input value={av.day} onChange={(e) => handleObjArray("availability", i, "day", e.target.value)} className="w-1/2 bg-transparent border-b border-slate-300 font-bold text-sm outline-none placeholder:text-slate-400" placeholder="Day (e.g. Monday)" />
                           <input value={av.time} onChange={(e) => handleObjArray("availability", i, "time", e.target.value)} className="w-1/2 bg-transparent border-b border-slate-300 text-sm font-black outline-none placeholder:text-slate-400" placeholder="Time Range" />
                           <button onClick={() => removeObjArray("availability", i)} className="text-rose-400 hover:text-rose-600 p-1"><X size={16}/></button>
                       </div>
                     ) : (
                       <>
                         <span className="font-bold text-sm text-blue-100">{av.day}</span>
                         <span className="text-xs font-black bg-white text-[#1E3A5F] px-2 py-1 rounded-lg">{av.time}</span>
                       </>
                     )}
                   </div>
                 ))}
                 
                 {isEditing && (
                   <button onClick={() => addObjArray("availability", { day: "", time: "" })} className="w-full flex items-center justify-center gap-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-100 py-2 rounded-xl text-sm font-bold transition-colors mt-4">
                     <Plus size={16} /> Add Slot
                   </button>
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
                    {(isEditing ? formData.education || [] : doctor.education || []).map((edu: string, i: number) => (
                      <div key={i} className="relative pl-6">
                        <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-blue-100 border-2 border-white shadow-sm flex items-center justify-center">
                           <div className="w-1.5 h-1.5 bg-[#1E3A5F] rounded-full" />
                        </div>
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                             <input value={edu} onChange={(e) => handleStringArray("education", i, e.target.value)} className="w-full text-sm font-bold text-slate-700 leading-snug border-b border-slate-300 outline-none pb-1" placeholder="Degree / Institution" />
                             <button onClick={() => removeStringArray("education", i)} className="text-rose-400 hover:text-rose-600"><X size={16}/></button>
                          </div>
                        ) : (
                          <p className="text-sm font-bold text-slate-700 leading-snug">{edu}</p>
                        )}
                      </div>
                    ))}
                    
                    {isEditing && (
                      <button onClick={() => addStringArray("education")} className="ml-6 flex items-center gap-2 text-blue-600 text-sm font-bold hover:text-blue-800 mt-4">
                         <Plus size={16} /> Add Education
                      </button>
                    )}
                  </div>
                </div>

                {/* EXPERIENCE */}
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
                  <h2 className="text-lg font-black text-slate-800 flex items-center gap-2 mb-6">
                    <ShieldCheck size={20} className="text-[#1E3A5F]" /> Clinical Experience
                  </h2>
                  <div className="space-y-4 border-l-2 border-slate-100 ml-3">
                    {(isEditing ? formData.experience || [] : doctor.experience || []).map((exp: any, i: number) => (
                      <div key={i} className="relative pl-6">
                        <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-blue-100 border-2 border-white shadow-sm flex items-center justify-center">
                           <div className="w-1.5 h-1.5 bg-[#1E3A5F] rounded-full" />
                        </div>
                        {isEditing ? (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                               <input value={exp.roles || exp.role || ""} onChange={(e) => handleObjArray("experience", i, exp.roles !== undefined ? "roles" : "role", e.target.value)} className="w-full text-sm font-bold text-slate-800 leading-snug border-b border-slate-300 outline-none placeholder:text-slate-400" placeholder="Role & Hospital" />
                               <button onClick={() => removeObjArray("experience", i)} className="text-rose-400 hover:text-rose-600"><X size={16}/></button>
                            </div>
                            <input value={exp.period || ""} onChange={(e) => handleObjArray("experience", i, "period", e.target.value)} className="w-full text-xs font-black text-slate-400 border-b border-slate-200 outline-none placeholder:text-slate-300" placeholder="Period (e.g. 2019-Present)" />
                          </div>
                        ) : (
                          <>
                            <p className="text-sm font-bold text-slate-800 leading-snug">{exp.roles || exp.role}</p>
                            <p className="text-xs font-black text-slate-400 mt-1">{exp.period}</p>
                          </>
                        )}
                      </div>
                    ))}
                    
                    {isEditing && (
                      <button onClick={() => addObjArray("experience", { roles: "", period: "" })} className="ml-6 flex items-center gap-2 text-blue-600 text-sm font-bold hover:text-blue-800 mt-4">
                         <Plus size={16} /> Add Experience
                      </button>
                    )}
                  </div>
                </div>
             </div>

             {/* REVIEWS */}
             <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 relative">
               <h2 className="text-lg font-black text-slate-800 flex items-center justify-between mb-6">
                 <div className="flex items-center gap-2"><Star size={20} className="text-[#1E3A5F]" /> Patient Reviews</div>
                 {isEditing && <span className="text-[10px] font-black uppercase text-rose-500 bg-rose-50 px-2 py-1 rounded"><Lock size={10} className="inline mr-1" /> System Locked</span>}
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
               {isEditing && <p className="text-xs text-slate-400 mt-4 bg-slate-100 p-2 border border-slate-200 rounded text-center">Reviews cannot be edited manually. They are exclusively sourced via post-appointment systems.</p>}
             </div>

          </div>
        </div>
      </div>
    </div>
  );
}
