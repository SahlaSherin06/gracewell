"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Upload, Loader2, Save, Shield } from "lucide-react";
import { createDoctor, getDoctorById, replaceDoctor } from "@/lib/api";
import type { Doctor } from "@/types/doctor";

function DoctorFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");
  const isEditing = !!editId;

  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [previewImage, setPreviewImage] = useState<string>("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    specialty: "",
    qualification: "",
    exp: "",
    phone: "",
    hospital: "",
    bio: "",
    image: "",
  });

  useEffect(() => {
    if (isEditing && editId) {
      const fetchDoctor = async () => {
        try {
          const doc = (await getDoctorById(editId)) as any;
          if (doc) {
            setForm({
              name: doc.name || "",
              email: doc.email || "",
              password: doc.password || "",
              specialty: doc.specialty || "",
              qualification: doc.qualification || "",
              exp: doc.exp || "",
              phone: doc.phone || "",
              hospital: doc.hospital || "",
              bio: doc.bio || "",
              image: doc.image || "",
            });
            setPreviewImage(doc.image || "");
          }
        } catch (error) {
          console.error("Failed to load doctor", error);
        } finally {
          setLoading(false);
        }
      };
      fetchDoctor();
    }
  }, [editId, isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (e.target.name === "image") {
      setPreviewImage(e.target.value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isEditing && editId) {
        const existing = await getDoctorById(editId);
        await replaceDoctor(editId, {
          ...existing,
          ...form,
        });
      } else {
        await createDoctor({
          ...form,
          education: [],
          experience: [],
          availability: [],
          reviews: [],
        });
      }
      router.push("/admin/doctors");
      router.refresh();
    } catch (error) {
      console.error("Failed to save doctor", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12 sm:space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-700"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <div className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-blue-600">
            <Shield className="h-3.5 w-3.5" /> {isEditing ? "Edit Profile" : "New Profile"}
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#1E3A5F] sm:text-3xl">
            {isEditing ? "Update Doctor Profile" : "Add New Doctor"}
          </h1>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_2.5fr] lg:gap-8">
        {/* Left Column - Photo */}
        <div className="space-y-6">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-slate-400">
              Profile Photo
            </h3>
            <div className="relative group mx-auto flex h-48 w-48 flex-col items-center justify-center overflow-hidden rounded-[2rem] border-2 border-dashed border-slate-300 bg-slate-50 transition-all">
              {previewImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewImage}
                  alt="Preview"
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='24' fill='%23E2E8F0'/><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' font-family='Arial, sans-serif' font-size='14' font-weight='600' fill='%2364748b'>Invalid URL</text></svg>`;
                  }}
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-slate-400">
                  <Upload size={32} />
                  <span className="text-xs font-semibold">Image Preview</span>
                </div>
              )}
            </div>
            
            <div className="mt-6 space-y-1.5">
              <label className="text-xs font-semibold text-slate-600">Image URL</label>
              <input
                name="image"
                type="url"
                value={form.image}
                onChange={handleChange}
                placeholder="https://example.com/photo.jpg"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-colors focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
            <p className="mt-3 text-center text-[11px] font-medium text-slate-500">
              Provide a direct URL to a high-quality portrait image.
            </p>
          </div>
        </div>

        {/* Right Column - Form */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <form onSubmit={handleSubmit}>
            <div className="space-y-6 p-6 sm:p-8">
              
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">
                  Personal Information
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Full Name</label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="Dr. John Doe"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-colors focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Email Address</label>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder="john.doe@gracewell.com"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-colors focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Phone Number</label>
                    <input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      required
                      placeholder="+1 (555) 000-0000"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-colors focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Password</label>
                    <input
                      name="password"
                      type="password"
                      value={form.password}
                      onChange={handleChange}
                      required={!isEditing}
                      placeholder={isEditing ? "Leave blank to keep unchanged" : "Secure password"}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-colors focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>
              </div>

              <hr className="border-slate-100" />

              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">
                  Professional Details
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Specialty</label>
                    <input
                      name="specialty"
                      value={form.specialty}
                      onChange={handleChange}
                      required
                      placeholder="e.g. Cardiology"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-colors focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Qualification</label>
                    <input
                      name="qualification"
                      value={form.qualification}
                      onChange={handleChange}
                      required
                      placeholder="MD, MBBS"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-colors focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Experience</label>
                    <input
                      name="exp"
                      value={form.exp}
                      onChange={handleChange}
                      required
                      placeholder="e.g. 10 Years"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-colors focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Hospital/Clinic</label>
                    <input
                      name="hospital"
                      value={form.hospital}
                      onChange={handleChange}
                      required
                      placeholder="Gracewell Hospital"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-colors focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-semibold text-slate-600">Professional Bio</label>
                    <textarea
                      name="bio"
                      value={form.bio}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Brief overview of the doctor's career and expertise..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-colors focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/50 p-6 sm:px-8">
              <button
                type="button"
                onClick={() => router.back()}
                className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-bold text-slate-600 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-8 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#152842] hover:shadow disabled:opacity-70"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {isEditing ? "Save Changes" : "Create Profile"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function DoctorFormPage() {
  return (
    <Suspense fallback={<div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-blue-600" /></div>}>
      <div className="bg-slate-50 min-h-screen p-4 md:p-8">
        <DoctorFormContent />
      </div>
    </Suspense>
  );
}
