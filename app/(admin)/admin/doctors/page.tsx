"use client";

import {
  deleteDoctor,
  getAllDoctors,
} from "@/lib/api";
import type { Doctor } from "@/types/doctor";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CalendarClock,
  Eye,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  X,
  Clock,
  Calendar as CalendarIcon,
  Coffee,
  AlertTriangle,
  Loader2,
  UserRound
} from "lucide-react";

const todayLabel = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
}).format(new Date());

function getDoctorImageSrc(doctor: any) {
  if (doctor.image?.trim()) return doctor.image;

  const initials = encodeURIComponent(
    (doctor.name || "Dr")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part: string) => part[0]?.toUpperCase() || "")
      .join("")
  );

  return `data:image/svg+xml;utf8,
    <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'>
      <rect width='120' height='120' rx='24' fill='%23E2E8F0'/>
      <text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle'
        font-family='Arial, sans-serif' font-size='36' font-weight='700' fill='%231E293B'>
        ${initials || "DR"}
      </text>
    </svg>`;
}

function availabilitySummary(doctor: any) {
  if (doctor.availability?.length) {
    return doctor.availability
      .slice(0, 2)
      .map((slot: any) => `${slot.day}: ${slot.time}`)
      .join(" • ");
  }

  if (doctor.scheduleConfig?.workingDays?.length) {
    return `${doctor.scheduleConfig.workingDays.join(", ")} • Scheduled`;
  }

  return "Not set";
}

function isAvailableToday(doctor: any) {
  const availability =
    doctor.availability?.some(
      (slot: any) => slot.day === todayLabel || slot.day === "Everyday"
    ) ?? false;

  const schedule =
    doctor.scheduleConfig?.workingDays?.includes(todayLabel) ?? false;

  return availability || schedule;
}

function getStatus(doctor: any) {
  const hasCoreFields =
    Boolean(doctor.name) &&
    Boolean(doctor.specialty) &&
    Boolean(doctor.qualification);

  return hasCoreFields ? "Active" : "Incomplete";
}

function getExperience(doctor: any) {
  if (doctor.exp?.trim()) return doctor.exp;
  if (doctor.experience?.length) {
    return doctor.experience[0]?.period || "Not added";
  }
  return "Not added";
}

function getPrimaryRole(doctor: any) {
  if (doctor.experience?.length) {
    return doctor.experience[0]?.role || doctor.experience[0]?.roles || "Doctor";
  }
  return "Doctor";
}

export default function AdminDoctorsPage() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("All");
  const [availabilityFilter, setAvailabilityFilter] = useState("All");
  
  const [viewingDetails, setViewingDetails] = useState<any | null>(null);
  const [viewingSchedule, setViewingSchedule] = useState<any | null>(null);
  const [doctorToDelete, setDoctorToDelete] = useState<any | null>(null);

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const data = (await getAllDoctors()) as any[];
        setDoctors(data || []);
      } catch (error) {
        console.error("Failed to load doctors", error);
      } finally {
        setLoading(false);
      }
    };

    loadDoctors();
  }, []);

  const specialties = useMemo(
    () => ["All", ...new Set(doctors.map((doctor) => doctor.specialty || "General"))],
    [doctors]
  );

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const matchesSearch = (doctor.name || "")
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesSpecialty =
        specialtyFilter === "All" ||
        (doctor.specialty || "General") === specialtyFilter;

      const availableToday = isAvailableToday(doctor);
      const matchesAvailability =
        availabilityFilter === "All" ||
        (availabilityFilter === "Available Today" && availableToday) ||
        (availabilityFilter === "Not Available Today" && !availableToday);

      return matchesSearch && matchesSpecialty && matchesAvailability;
    });
  }, [availabilityFilter, doctors, search, specialtyFilter]);

  const stats = useMemo(() => {
    const totalDoctors = doctors.length;
    const activeDoctors = doctors.filter((doctor) => getStatus(doctor) === "Active").length;
    const availableToday = doctors.filter((doctor) => isAvailableToday(doctor)).length;
    const departmentsCount = new Set(
      doctors.map((doctor) => doctor.specialty || "General")
    ).size;

    return [
      {
        label: "Total Doctors",
        value: totalDoctors,
        icon: <Users size={20} />,
        styles: "bg-blue-50 text-blue-600 border-blue-100",
      },
      {
        label: "Active Profiles",
        value: activeDoctors,
        icon: <ShieldCheck size={20} />,
        styles: "bg-emerald-50 text-emerald-600 border-emerald-100",
      },
      {
        label: "Available Today",
        value: availableToday,
        icon: <CalendarClock size={20} />,
        styles: "bg-amber-50 text-amber-600 border-amber-100",
      },
      {
        label: "Departments",
        value: departmentsCount,
        icon: <Building2 size={20} />,
        styles: "bg-violet-50 text-violet-600 border-violet-100",
      },
    ];
  }, [doctors]);

  const handleDeleteDoctor = async () => {
    if (!doctorToDelete) return;

    setSubmitting(true);
    try {
      await deleteDoctor(doctorToDelete.id);
      setDoctors((current) =>
        current.filter((doctor) => doctor.id !== doctorToDelete.id)
      );
      if (viewingDetails?.id === doctorToDelete.id) setViewingDetails(null);
      if (viewingSchedule?.id === doctorToDelete.id) setViewingSchedule(null);
      setDoctorToDelete(null);
    } catch (error) {
      console.error("Failed to delete doctor", error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-500 animate-pulse">Loading directory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans flex-1">
      <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
        
        {/* Header - Premium Solid Blue UI */}
        <div className="relative overflow-hidden bg-[#1E3A5F] shadow-lg rounded-3xl p-6 md:p-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-sky-400/20 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/3"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/20 border border-blue-400/30 text-blue-100 text-xs font-bold uppercase tracking-widest mb-4">
                <ShieldCheck className="w-4 h-4" /> Doctor Management
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">Doctor Directory</h1>
              <p className="text-blue-100 font-medium">Manage doctor profiles, specialties, schedules, and availability.</p>
            </div>
            
            <div className="flex shrink-0">
              <button
                onClick={() => router.push('/admin/doctors/form')}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-extrabold text-[#1E3A5F] shadow-sm transition hover:bg-blue-50 hover:shadow-md"
              >
                <Plus size={18} strokeWidth={2.5} />
                Add Doctor
              </button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] transition-transform hover:-translate-y-1"
            >
              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border ${stat.styles}`}
              >
                {stat.icon}
              </div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                {stat.label}
              </p>
              <p className="mt-1 text-3xl font-extrabold text-[#1E3A5F]">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filters and Search */}
        <div className="rounded-[2rem] border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex-1 w-full relative">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by Doctor Name..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto shrink-0">
                <select
                  value={specialtyFilter}
                  onChange={(event) => setSpecialtyFilter(event.target.value)}
                  className="w-full sm:w-[200px] rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 appearance-none"
                >
                  {specialties.map((specialty) => (
                    <option key={specialty} value={specialty}>
                      {specialty === "All" ? "All Specialties" : specialty}
                    </option>
                  ))}
                </select>

                <select
                  value={availabilityFilter}
                  onChange={(event) => setAvailabilityFilter(event.target.value)}
                  className="w-full sm:w-[200px] rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 appearance-none"
                >
                  <option value="All">All Availability</option>
                  <option value="Available Today">Available Today</option>
                  <option value="Not Available Today">Not Available Today</option>
                </select>
              </div>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="grid gap-4 p-4 xl:hidden">
            {filteredDoctors.map((doctor) => (
              <div key={doctor.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start gap-4 mb-4">
                  <Image
                    src={getDoctorImageSrc(doctor)}
                    alt={doctor.name}
                    width={56}
                    height={56}
                    className="h-14 w-14 rounded-2xl object-cover border border-slate-200"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[#1E3A5F] truncate">{doctor.name}</h3>
                    <p className="text-xs font-semibold text-slate-500 mt-0.5 truncate">{doctor.specialty || "General Medicine"}</p>
                    <span className={`inline-flex mt-2 rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border ${
                        getStatus(doctor) === "Active"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                          : "border-amber-200 bg-amber-50 text-amber-600"
                      }`}
                    >
                      {getStatus(doctor)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-5 border-y border-slate-100 py-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Experience</p>
                    <p className="text-sm font-semibold text-slate-700 mt-1">{getExperience(doctor)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Availability</p>
                    <p className="text-sm font-semibold text-slate-700 mt-1 truncate">{availabilitySummary(doctor)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <button
                    onClick={() => setViewingDetails(doctor)}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-blue-50 border border-blue-100 py-3 text-blue-600 hover:bg-blue-100 transition-colors"
                  >
                    <Eye size={18} />
                    <span className="text-[10px] font-bold">Details</span>
                  </button>
                  <button
                    onClick={() => setViewingSchedule(doctor)}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-violet-50 border border-violet-100 py-3 text-violet-600 hover:bg-violet-100 transition-colors"
                  >
                    <CalendarIcon size={18} />
                    <span className="text-[10px] font-bold">Schedule</span>
                  </button>
                  <button
                    onClick={() => router.push(`/admin/doctors/form?id=${doctor.id}`)}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-emerald-50 border border-emerald-100 py-3 text-emerald-600 hover:bg-emerald-100 transition-colors"
                  >
                    <Pencil size={18} />
                    <span className="text-[10px] font-bold">Edit</span>
                  </button>
                  <button
                    onClick={() => setDoctorToDelete(doctor)}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-rose-50 border border-rose-100 py-3 text-rose-600 hover:bg-rose-100 transition-colors"
                  >
                    <Trash2 size={18} />
                    <span className="text-[10px] font-bold">Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden xl:block overflow-x-auto">
            <table className="w-full min-w-[1200px] text-left">
              <thead className="bg-slate-50/50">
                <tr>
                  {[
                    "Doctor",
                    "Specialty",
                    "Experience",
                    "Status",
                    "Availability",
                    "Actions",
                  ].map((heading, i) => (
                    <th
                      key={heading}
                      className={`px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-slate-400 ${i === 5 ? 'text-right' : ''}`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDoctors.map((doctor) => (
                  <tr key={doctor.id} className="group hover:bg-blue-50/30 transition-colors">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <Image
                          src={getDoctorImageSrc(doctor)}
                          alt={doctor.name}
                          width={48}
                          height={48}
                          className="h-12 w-12 rounded-2xl object-cover border border-slate-200"
                        />
                        <div>
                          <p className="font-bold text-[#1E3A5F]">{doctor.name}</p>
                          <p className="text-xs font-semibold text-slate-500 mt-0.5">{doctor.email || "No email"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {doctor.specialty || "General"}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-semibold text-slate-700">{getExperience(doctor)}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{doctor.qualification || "No degree added"}</p>
                    </td>
                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border ${
                          getStatus(doctor) === "Active"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-600"
                            : "border-amber-200 bg-amber-50 text-amber-600"
                        }`}
                      >
                        {getStatus(doctor)}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-medium text-slate-600 max-w-[200px] truncate">
                        {availabilitySummary(doctor)}
                      </p>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setViewingDetails(doctor)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 border border-blue-100 text-blue-600 hover:bg-blue-100 transition-all"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => setViewingSchedule(doctor)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 border border-violet-100 text-violet-600 hover:bg-violet-100 transition-all"
                          title="View Schedule"
                        >
                          <CalendarIcon size={16} />
                        </button>
                        <button
                          onClick={() => router.push(`/admin/doctors/form?id=${doctor.id}`)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 hover:bg-emerald-100 transition-all"
                          title="Edit Doctor"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => setDoctorToDelete(doctor)}
                          className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 border border-rose-100 text-rose-600 hover:bg-rose-100 transition-all"
                          title="Delete Doctor"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredDoctors.length === 0 && (
              <div className="py-16 text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 mb-4">
                  <Search size={24} className="text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">No doctors found</h3>
                <p className="text-sm text-slate-500">Try adjusting your search or filters to find what you're looking for.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Doctor Details Modal */}
      {viewingDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setViewingDetails(null)} />
          <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 p-6 bg-slate-50/50">
              <h2 className="text-xl font-extrabold text-[#1E3A5F] flex items-center gap-2">
                <UserRound size={20} className="text-blue-500" /> Doctor Profile Details
              </h2>
              <button
                onClick={() => setViewingDetails(null)}
                className="h-8 w-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6 space-y-8">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <Image
                  src={getDoctorImageSrc(viewingDetails)}
                  alt={viewingDetails.name}
                  width={120}
                  height={120}
                  className="h-28 w-28 rounded-[2rem] object-cover border-2 border-slate-100 shadow-sm"
                />
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-blue-600 mb-3">
                    {viewingDetails.specialty || "General Medicine"}
                  </div>
                  <h1 className="text-2xl font-black text-[#1E3A5F] mb-1">{viewingDetails.name}</h1>
                  <p className="text-slate-500 font-medium">{viewingDetails.qualification || "No qualification listed"}</p>
                  
                  <div className="mt-4 flex flex-wrap gap-3">
                    <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                      <Clock size={14} className="text-slate-400" /> {getExperience(viewingDetails)}
                    </div>
                    <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                      <Building2 size={14} className="text-slate-400" /> {viewingDetails.hospital || "Gracewell Hospital"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-3 rounded-2xl border border-slate-100 bg-slate-50 p-5">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Contact Info</h3>
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-slate-700"><span className="text-slate-400 font-normal mr-2">Email:</span> {viewingDetails.email || "N/A"}</p>
                    <p className="text-sm font-semibold text-slate-700"><span className="text-slate-400 font-normal mr-2">Phone:</span> {viewingDetails.phone || "N/A"}</p>
                  </div>
                </div>
                
                <div className="space-y-3 rounded-2xl border border-slate-100 bg-slate-50 p-5">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Education</h3>
                  <div className="space-y-2">
                    {(viewingDetails.education?.length ? viewingDetails.education : ["No education details listed"]).map((ed: string, idx: number) => (
                       <p key={idx} className="text-sm font-semibold text-slate-700 flex items-start gap-2">
                         <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" /> {ed}
                       </p>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 px-1">Professional Bio</h3>
                <p className="text-sm leading-relaxed text-slate-600 bg-white border border-slate-100 rounded-2xl p-5 shadow-sm">
                  {viewingDetails.bio || "This doctor has not provided a professional biography yet."}
                </p>
              </div>
            </div>
            
            <div className="border-t border-slate-100 p-6 bg-slate-50/50 flex justify-end">
              <button 
                onClick={() => {
                  setViewingDetails(null);
                  router.push(`/admin/doctors/form?id=${viewingDetails.id}`);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#152842]"
              >
                <Pencil size={16} /> Edit Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {viewingSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setViewingSchedule(null)} />
          <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-white rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 p-6 bg-slate-50/50">
              <div>
                <h2 className="text-xl font-extrabold text-[#1E3A5F] flex items-center gap-2">
                  <CalendarClock size={20} className="text-violet-500" /> Real-time Schedule
                </h2>
                <p className="text-sm font-medium text-slate-500 mt-1">Viewing configuration for {viewingSchedule.name}</p>
              </div>
              <button
                onClick={() => setViewingSchedule(null)}
                className="h-8 w-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6 space-y-8">
              {viewingSchedule.scheduleConfig ? (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center">
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Shift Time</p>
                      <p className="text-xl font-black text-[#1E3A5F]">
                        {viewingSchedule.scheduleConfig.startTime} - {viewingSchedule.scheduleConfig.endTime}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center">
                      <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Slot Duration</p>
                      <p className="text-xl font-black text-[#1E3A5F]">
                        {viewingSchedule.scheduleConfig.slotDuration} <span className="text-base font-semibold text-slate-500">mins</span>
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                      <CalendarIcon size={16} className="text-blue-500" /> Working Days
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => {
                        const isWorking = viewingSchedule.scheduleConfig.workingDays?.includes(day);
                        return (
                          <div 
                            key={day}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${isWorking ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'}`}
                          >
                            {day.slice(0, 3)}
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {viewingSchedule.scheduleConfig.breaks?.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <Coffee size={16} className="text-amber-500" /> Scheduled Breaks
                      </h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {viewingSchedule.scheduleConfig.breaks.map((brk: any, idx: number) => (
                          <div key={idx} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
                            <span className="text-xs font-bold text-slate-700">{brk.title}</span>
                            <span className="text-xs font-semibold text-slate-500 bg-slate-50 px-2 py-1 rounded-md">{brk.start} - {brk.end}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {viewingSchedule.scheduleConfig.holidays?.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                        <AlertTriangle size={16} className="text-rose-500" /> Upcoming Leaves
                      </h3>
                      <div className="space-y-2">
                        {viewingSchedule.scheduleConfig.holidays.map((hol: any, idx: number) => (
                          <div key={idx} className="flex items-center gap-4 rounded-xl border border-rose-100 bg-rose-50/50 p-3">
                            <div className="bg-white rounded-lg border border-rose-100 px-3 py-1.5 text-center shadow-sm">
                              <p className="text-[10px] font-bold text-rose-400 uppercase">{new Date(hol.date).toLocaleDateString('en-US', { month: 'short' })}</p>
                              <p className="text-sm font-black text-rose-600 leading-none">{new Date(hol.date).getDate()}</p>
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-800">{hol.reason || "Leave"}</p>
                              <p className="text-xs font-semibold text-slate-500">Status: {hol.status || "Pending"}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <CalendarClock size={48} className="mx-auto text-slate-300 mb-4" />
                  <h3 className="text-lg font-bold text-slate-900 mb-2">No Schedule Configured</h3>
                  <p className="text-sm text-slate-500 max-w-sm mx-auto">This doctor hasn't set up their detailed working schedule, breaks, or holidays yet.</p>
                </div>
              )}
            </div>
            
            <div className="border-t border-slate-100 p-6 bg-slate-50/50 flex justify-end">
              <button 
                onClick={() => setViewingSchedule(null)}
                className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-bold text-slate-600 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {doctorToDelete && (
        <div className="fixed inset-0 z-[230] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setDoctorToDelete(null)} />
          <div className="relative w-full max-w-md rounded-3xl border border-slate-100 bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 mb-4">
              <Trash2 className="h-6 w-6 text-rose-600" />
            </div>
            <h2 className="text-center text-xl font-black text-slate-900">Delete Doctor Profile?</h2>
            <p className="mt-2 text-center text-sm font-medium text-slate-500">
              You are about to delete <span className="font-bold text-slate-700">{doctorToDelete.name}</span>. This action is permanent and cannot be undone.
            </p>

            <div className="mt-8 flex gap-3">
              <button
                onClick={() => setDoctorToDelete(null)}
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteDoctor}
                disabled={submitting}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-70"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete Doctor"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
