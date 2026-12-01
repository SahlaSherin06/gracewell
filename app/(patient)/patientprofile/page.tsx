"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/authContext";
import { updatePatient } from "@/lib/api";
import {  Phone,  MapPin,  Loader2,  Droplets,  VenusAndMars,  Eye,  EyeOff,Shield,} from "lucide-react";
import gsap from "gsap";
import { toast } from "react-toastify";

export default function ProfilePage() {
  const { user, setUser } = useAuth() as any;

  const containerRef = useRef<any>(null);
  const leftRef = useRef<any>(null);
  const rightRef = useRef<any>(null);

  const [loading, setLoading] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    phone: "",
    address: "",
    bloodGroup: "",
    gender: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handlePhoneChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
    setFormData((p) => ({ ...p, phone: digitsOnly }));
  };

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
    }
  }, [user]);

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(containerRef.current, { y: 12 }, { y: 0, duration: 0.4, clearProps: "transform" });

      if (leftRef.current) {
        gsap.fromTo(leftRef.current, { y: 12 }, { y: 0, duration: 0.5, delay: 0.05, clearProps: "transform" });
      }

      if (rightRef.current) {
        gsap.fromTo(rightRef.current, { y: 12 }, { y: 0, duration: 0.5, delay: 0.1, clearProps: "transform" });
      }
    });

    return () => ctx.revert();
  }, []);

  const isFormValid =
    formData.phone.length === 10 &&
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

      const res = await updatePatient(user.id, updatedData);

      const merged = { ...res, role: user.role };
      setUser(merged);
      localStorage.setItem("gracewell_user", JSON.stringify(merged));

      toast.success("Profile updated.");
    } catch (err) {
      console.error(err);
      toast.error("Update failed ");
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name: string) => {
    const parts = (name || "").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "P";
    const first = parts[0]?.[0] || "";
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0] || "" : "";
    return (first + last).toUpperCase();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.id) return;

    const current = passwordForm.currentPassword.trim();
    const next = passwordForm.newPassword.trim();
    const confirm = passwordForm.confirmPassword.trim();

    if (!current || !next || !confirm) {
      toast.error("Please fill all password fields.");
      return;
    }

    if (String(user?.password ?? "") !== current) {
      toast.error("Current password is incorrect.");
      return;
    }

    if (next.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    if (next !== confirm) {
      toast.error("New passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await updatePatient(user.id, { password: next });
      const merged = { ...res, role: user.role };
      setUser(merged);
      localStorage.setItem("gracewell_user", JSON.stringify(merged));
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast.success("Password updated.");
      setShowChangePassword(false);
    } catch (err) {
      console.error(err);
      toast.error("Password update failed.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-4 sm:py-8 md:py-12 px-1 sm:px-6 overflow-x-hidden bg-[radial-gradient(1200px_700px_at_20%_5%,rgba(59,130,246,0.16),transparent_55%),radial-gradient(900px_500px_at_85%_30%,rgba(99,102,241,0.14),transparent_60%),linear-gradient(to_bottom,#ffffff,#f7f9ff)]">
      <div ref={containerRef} className="max-w-6xl mx-auto">
        
        {/* TOP HEADER SECTION */}
        <div
          ref={leftRef}
          className="rounded-2xl sm:rounded-[2.25rem] p-5 sm:p-8 md:p-12 mb-6 sm:mb-8 text-white relative overflow-hidden shadow-[0_30px_80px_-40px_rgba(30,58,95,0.85)]"
        >
            <div className="absolute inset-0 bg-[linear-gradient(135deg,#0f2d4d_0%,#1e3a5f_30%,#1d4ed8_100%)]"></div>
            <div className="absolute -top-28 -right-24 w-[420px] h-[420px] bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-28 -left-24 w-[420px] h-[420px] bg-sky-400/20 rounded-full blur-3xl"></div>
            <div className="absolute inset-0 opacity-[0.08] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:18px_18px]"></div>

            <div className="relative flex flex-col md:flex-row items-center gap-5 sm:gap-8">
                <div className="relative shrink-0">
                  <div className="w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40 rounded-full bg-white/10 flex items-center justify-center border-4 border-white/20 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.65)] ring-1 ring-white/15">
                    <span className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
                      {getInitials(formData.name)}
                    </span>
                  </div>
                </div>
                <div className="text-center md:text-left min-w-0 w-full">
                    <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold mb-2 tracking-tight leading-tight break-words">
                      {formData.name || "Set Name"}
                    </h1>
                    <p className="text-blue-100/80 font-medium mb-4 sm:mb-6 text-sm sm:text-base break-all">{formData.email}</p>
                    <div className="flex flex-wrap justify-center md:justify-start gap-2 sm:gap-3">
                        <span className="px-3 sm:px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider border border-white/15 ring-1 ring-white/10">
                          Patient ID: {String(user.id || "").slice(-6) || "N/A"}
                        </span>
                        <span className="px-3 sm:px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold uppercase tracking-wider border border-white/15 ring-1 ring-white/10">
                          {formData.bloodGroup || "Blood Type"}
                        </span>
                    </div>
                    <div className="mt-5 sm:mt-6 flex flex-wrap justify-center md:justify-start gap-3">
                      <button
                        type="button"
                        onClick={() => setShowChangePassword((s) => !s)}
                        className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white/95 text-[#0f2d4d] font-extrabold text-sm hover:bg-white transition-colors shadow-[0_18px_40px_-22px_rgba(0,0,0,0.75)] ring-1 ring-white/40 active:scale-[0.99]"
                      >
                        <Shield size={18} />
                        {showChangePassword ? "Close Change Password" : "Change Password"}
                      </button>
                    </div>
                </div>
            </div>
        </div>

        {/* CHANGE PASSWORD (TOP) */}
        {showChangePassword && (
          <div className="mb-6 sm:mb-8">
            <div className="rounded-2xl sm:rounded-[2rem] p-5 sm:p-6 md:p-7 bg-white border border-slate-200 shadow-[0_18px_60px_-52px_rgba(15,45,77,0.55)] ring-1 ring-slate-900/5">
              <h3 className="text-lg font-extrabold text-[#0f2d4d] mb-6 flex items-center gap-2">
                <Shield size={18} className="text-blue-600" />
                Change Password
              </h3>

              <form onSubmit={handleChangePassword} className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <PasswordInput
                  label="Current Password"
                  value={passwordForm.currentPassword}
                  onChange={(v: string) =>
                    setPasswordForm((p) => ({ ...p, currentPassword: v }))
                  }
                  show={showPasswords.current}
                  onToggleShow={() =>
                    setShowPasswords((p) => ({ ...p, current: !p.current }))
                  }
                />

                <div className="hidden md:block" />

                <PasswordInput
                  label="New Password"
                  value={passwordForm.newPassword}
                  onChange={(v: string) =>
                    setPasswordForm((p) => ({ ...p, newPassword: v }))
                  }
                  show={showPasswords.next}
                  onToggleShow={() =>
                    setShowPasswords((p) => ({ ...p, next: !p.next }))
                  }
                />

                <PasswordInput
                  label="Rewrite New Password"
                  value={passwordForm.confirmPassword}
                  onChange={(v: string) =>
                    setPasswordForm((p) => ({ ...p, confirmPassword: v }))
                  }
                  show={showPasswords.confirm}
                  onToggleShow={() =>
                    setShowPasswords((p) => ({ ...p, confirm: !p.confirm }))
                  }
                />

                <div className="md:col-span-2 pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="sm:flex-1 bg-[linear-gradient(135deg,#0f2d4d_0%,#1e3a5f_35%,#1d4ed8_100%)] text-white py-3.5 sm:py-4 rounded-2xl font-extrabold hover:shadow-xl hover:shadow-blue-900/20 active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-2 ring-1 ring-white/10"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      "Update Password"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowChangePassword(false);
                      setPasswordForm({
                        currentPassword: "",
                        newPassword: "",
                        confirmPassword: "",
                      });
                    }}
                    className="sm:w-[220px] bg-white text-slate-700 py-3.5 sm:py-4 rounded-2xl font-extrabold hover:bg-slate-50 transition-colors border border-slate-200 ring-1 ring-slate-900/5"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div ref={rightRef} className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* QUICK INFO SIDEBAR */}
          <div className="space-y-4 min-w-0">
            <div className="bg-white border border-slate-200 p-5 sm:p-6 rounded-2xl sm:rounded-[2rem] shadow-[0_18px_55px_-52px_rgba(15,45,77,0.50)] ring-1 ring-slate-900/5">
                <h3 className="text-[#0f2d4d] font-extrabold mb-5 sm:mb-6 flex items-center gap-2 text-sm uppercase tracking-[0.18em]">Contact Details</h3>
                <div className="space-y-4 sm:space-y-5">
                    <InfoItem icon={<Phone size={18} className="text-blue-500" />} label="Phone Number" text={formData.phone || "Not set"} />
                    <InfoItem icon={<MapPin size={18} className="text-blue-500" />} label="Location" text={formData.address || "Not set"} />
                    <InfoItem icon={<Droplets size={18} className="text-blue-500" />} label="Blood Group" text={formData.bloodGroup || "Not set"} />
                    <InfoItem icon={<VenusAndMars size={18} className="text-blue-500" />} label="Gender Identity" text={formData.gender || "Not set"} />
                </div>
            </div>
          </div>

          {/* EDIT FORM */}
          <div className="lg:col-span-2 min-w-0 bg-white border border-slate-200 p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-[2rem] shadow-[0_18px_60px_-52px_rgba(15,45,77,0.55)] ring-1 ring-slate-900/5">
            <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
              <div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#0f2d4d] tracking-tight">Personal Information</h2>
                <p className="text-slate-500 mt-1 text-sm font-medium">Keep your details up to date for appointments and reports.</p>
              </div>
            </div>
            
            <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {[
                {
                  label: "Name",
                  value: formData.name,
                  onChange: (v: string) =>
                    setFormData((p) => ({ ...p, name: v })),
                },
                {
                  label: "Email",
                  value: formData.email,
                  onChange: (v: string) =>
                    setFormData((p) => ({ ...p, email: v })),
                },
                {
                  label: "Age",
                  value: formData.age,
                  onChange: (v: string) =>
                    setFormData((p) => ({ ...p, age: v.replace(/\D/g, "").slice(0, 3) })),
                  inputProps: {
                    inputMode: "numeric",
                    
                    maxLength: 3,
      
                  },
                },
                {
                  label: "Phone",
                  value: formData.phone,
                  onChange: handlePhoneChange,
                  inputProps: {
                    inputMode: "numeric",
                    pattern: "\\d*",
                    maxLength: 10,
                    placeholder: "10-digit number",
                  },
                },
              ].map((f) => (
                <CustomInput
                  key={f.label}
                  label={f.label}
                  value={f.value}
                  onChange={f.onChange}
                  inputProps={f.inputProps}
                />
              ))}
              
              <SelectField 
                label="Blood Group" 
                value={formData.bloodGroup} 
                onChange={(v: string) => setFormData((p) => ({ ...p, bloodGroup: v }))} 
                options={["A+", "B+", "O+", "AB+","A-","B-","O-","AB-"]} 
              />
              
              <SelectField 
                label="Gender" 
                value={formData.gender} 
                onChange={(v: string) => setFormData((p) => ({ ...p, gender: v }))} 
                options={["Male", "Female", "Other"]} 
              />

              <div className="md:col-span-2">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 block">Full Address</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
                  className="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-2xl bg-white/70 border border-slate-200/70 focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all min-h-[100px] font-semibold text-slate-800 shadow-[0_10px_30px_-28px_rgba(15,45,77,0.55)] placeholder:text-slate-400"
                  placeholder="Street, City, Zip Code"
                />
              </div>

              <div className="md:col-span-2 pt-2 sm:pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[linear-gradient(135deg,#0f2d4d_0%,#1e3a5f_35%,#1d4ed8_100%)] text-white py-3.5 sm:py-4 rounded-2xl font-extrabold hover:shadow-xl hover:shadow-blue-900/20 active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center gap-2 ring-1 ring-white/10"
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
    <div className="flex items-start gap-4 min-w-0">
      <div className="mt-1 p-2 bg-blue-50 rounded-xl text-blue-600 shrink-0">{icon}</div>
      <div className="flex flex-col min-w-0">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter leading-none mb-1">{label}</span>
        <span className="text-slate-700 font-semibold text-sm break-words">{text}</span>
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
        className="w-full px-5 py-4 rounded-2xl bg-white/70 border border-slate-200/70 focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-semibold text-slate-800 shadow-[0_10px_30px_-28px_rgba(15,45,77,0.55)]"
      >
        <option value="">Choose...</option>
        {options.map((o: string) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

function CustomInput({
  label,
  value,
  onChange,
  type = "text",
  inputProps,
}: any) {
  return (
    <div>
      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 block">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        {...(inputProps || {})}
        className="w-full px-5 py-4 rounded-2xl bg-white/70 border border-slate-200/70 focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-semibold text-slate-800 shadow-[0_10px_30px_-28px_rgba(15,45,77,0.55)] placeholder:text-slate-400"
      />
    </div>
  );
}

function PasswordInput({
  label,
  value,
  onChange,
  show,
  onToggleShow,
}: any) {
  return (
    <div>
      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1 mb-2 block">
        {label}
      </label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="w-full px-5 py-4 pr-14 rounded-2xl bg-white/70 border border-slate-200/70 focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-semibold text-slate-800 shadow-[0_10px_30px_-28px_rgba(15,45,77,0.55)]"
        />
        <button
          type="button"
          onClick={onToggleShow}
          className="absolute inset-y-0 right-2 my-2 px-3 rounded-xl hover:bg-white transition-colors text-slate-600 border border-transparent hover:border-slate-200"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}