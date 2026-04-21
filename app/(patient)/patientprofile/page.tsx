"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/authContext";
import { updatePatient } from "@/lib/api";
import {  Phone,  MapPin,  Loader2,  Droplets,  VenusAndMars,  Camera,} from "lucide-react";
import gsap from "gsap";
import { toast } from "react-toastify";

export default function ProfilePage() {
  const { user, setUser } = useAuth() as any;

  const containerRef = useRef<any>(null);
  const leftRef = useRef<any>(null);
  const rightRef = useRef<any>(null);

  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    phone: "",
    address: "",
    bloodGroup: "",
    gender: "",
    password: "",
  });

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || "",
        email: user.email || "",
        age: user.age || "",
        phone: user.phone || "",
        address: user.address || "",
        bloodGroup: user.bloodGroup || "",
        gender: user.gender || "",
      }));

      setImagePreview(user.image || null);
    }
  }, [user]);

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(containerRef.current, { opacity: 0, y: 20, duration: 0.5 });

      if (leftRef.current) {
        gsap.from(leftRef.current, { opacity: 0, y: 20, duration: 0.6, delay: 0.1 });
      }

      if (rightRef.current) {
        gsap.from(rightRef.current, { opacity: 0, y: 20, duration: 0.6, delay: 0.2 });
      }
    });

    return () => ctx.revert();
  }, []);

  const isFormValid =
    formData.phone.length >= 10 &&
    formData.address.trim() !== "" &&
    formData.bloodGroup !== "" &&
    formData.gender !== "" &&
    formData.age !== "";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid || !user?.id) {
      toast.error("Please fill all required fields");
      return;
    }

    setLoading(true);

    try {
      const updatedData: any = {
        name: formData.name,
        email: formData.email,
        age: formData.age,
        phone: formData.phone,
        address: formData.address,
        bloodGroup: formData.bloodGroup,
        gender: formData.gender,
      };

      if (imagePreview) {
        updatedData.image = imagePreview;
      }

      if (formData.password.trim()) {
        updatedData.password = formData.password;
      }

      const res = await updatePatient(user.id, updatedData);

      setUser(res);
      localStorage.setItem("gracewell_user", JSON.stringify(res));

      toast.success("Profile updated.");
    } catch (err) {
      console.error(err);
      toast.error("Update failed ");
    } finally {
      setLoading(false);
    }
  };
const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];

  if (!file) return;

  const reader = new FileReader();
  reader.onloadend = () => {
    setImagePreview(reader.result as string);
  };

  reader.readAsDataURL(file);
};

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFDFF] py-12 px-4 sm:px-6">
      <div ref={containerRef} className="max-w-5xl mx-auto">
        
        {/* TOP HEADER SECTION */}
        <div ref={leftRef} className="bg-[#1E3A5F] rounded-[2rem] p-8 md:p-12 mb-8 text-white relative overflow-hidden shadow-2xl shadow-blue-900/20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
            <div className="relative flex flex-col md:flex-row items-center gap-8">
                <div className="relative group">
                    <img
                        src={imagePreview || user.image || "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
                        className="w-32 h-32 md:w-40 md:h-40 rounded-3xl object-cover border-4 border-white/20 shadow-2xl"
                        alt="Profile"
                    />
                    <label className="absolute -bottom-2 -right-2 bg-white text-[#1E3A5F] p-3 rounded-2xl cursor-pointer hover:bg-blue-50 transition-colors shadow-lg">
                        <Camera size={20} />
                        <input type="file" hidden onChange={handleImageUpload} />
                    </label>
                </div>
                <div className="text-center md:text-left">
                    <h1 className="text-3xl md:text-4xl font-bold mb-2 tracking-tight">{formData.name || "Set Name"}</h1>
                    <p className="text-blue-100/80 font-medium mb-6">{formData.email}</p>
                    <div className="flex flex-wrap justify-center md:justify-start gap-3">
                        <span className="px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider border border-white/10">Patient ID: {user.id?.slice(-6) || 'N/A'}</span>
                        <span className="px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider border border-white/10">{formData.bloodGroup || 'Blood Type'}</span>
                    </div>
                </div>
            </div>
        </div>

        <div ref={rightRef} className="grid lg:grid-cols-3 gap-8">
          {/* QUICK INFO SIDEBAR */}
          <div className="space-y-4">
            <div className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm">
                <h3 className="text-[#1E3A5F] font-bold mb-6 flex items-center gap-2 text-sm uppercase tracking-widest">Contact Details</h3>
                <div className="space-y-5">
                    <InfoItem icon={<Phone size={18} className="text-blue-500" />} label="Phone Number" text={formData.phone || "Not set"} />
                    <InfoItem icon={<MapPin size={18} className="text-blue-500" />} label="Location" text={formData.address || "Not set"} />
                    <InfoItem icon={<Droplets size={18} className="text-blue-500" />} label="Blood Group" text={formData.bloodGroup || "Not set"} />
                    <InfoItem icon={<VenusAndMars size={18} className="text-blue-500" />} label="Gender Identity" text={formData.gender || "Not set"} />
                </div>
            </div>
          </div>

          {/* EDIT FORM */}
          <div className="lg:col-span-2 bg-white border border-slate-100 p-8 md:p-10 rounded-[2rem] shadow-sm">
            <h2 className="text-2xl font-bold text-[#1E3A5F] mb-8">Personal Information</h2>
            
            <form onSubmit={handleSave} className="grid md:grid-cols-2 gap-6">
              <CustomInput label="Name" value={formData.name} onChange={(v: string) => setFormData((p) => ({ ...p, name: v }))} />
              <CustomInput label="Email" value={formData.email} onChange={(v: string) => setFormData((p) => ({ ...p, email: v }))} />
              <CustomInput label="Age" value={formData.age} onChange={(v: string) => setFormData((p) => ({ ...p, age: v }))} />
              <CustomInput label="Phone" value={formData.phone} onChange={(v: string) => setFormData((p) => ({ ...p, phone: v }))} />
              
              <SelectField 
                label="Blood Group" 
                value={formData.bloodGroup} 
                onChange={(v: string) => setFormData((p) => ({ ...p, bloodGroup: v }))} 
                options={["A+", "B+", "O+", "AB+"]} 
              />
              
              <SelectField 
                label="Gender" 
                value={formData.gender} 
                onChange={(v: string) => setFormData((p) => ({ ...p, gender: v }))} 
                options={["Male", "Female", "Other"]} 
              />

              <div className="col-span-2">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Full Address</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-500/5 outline-none transition-all min-h-[100px]"
                  placeholder="Street, City, Zip Code"
                />
              </div>

              <CustomInput label="New Password" type="password" value={formData.password} onChange={(v: string) => setFormData((p) => ({ ...p, password: v }))} />

              <div className="col-span-2 pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#1E3A5F] text-white py-4 rounded-2xl font-bold hover:shadow-xl hover:shadow-blue-900/20 active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="animate-spin" size={20} /> : "Update Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= REFINED COMPONENTS ================= */

function InfoItem({ icon, label, text }: any) {
  return (
    <div className="flex items-start gap-4">
      <div className="mt-1 p-2 bg-blue-50 rounded-xl text-blue-600">{icon}</div>
      <div className="flex flex-col">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter leading-none mb-1">{label}</span>
        <span className="text-slate-700 font-semibold text-sm">{text}</span>
      </div>
    </div>
  );
}

function SelectField({ label, value, onChange, options }: any) {
  return (
    <div>
      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 block">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-500/5 outline-none transition-all font-medium text-slate-700"
      >
        <option value="">Choose...</option>
        {options.map((o: string) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

function CustomInput({ label, value, onChange, type = "text" }: any) {
  return (
    <div>
      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 block">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-transparent focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-500/5 outline-none transition-all font-medium text-slate-700"
      />
    </div>
  );
}