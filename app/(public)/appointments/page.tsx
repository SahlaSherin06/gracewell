"use client";

import { useState, useEffect, Suspense, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { 
  Search, Calendar, Clock, User as UserIcon, Phone, 
  ChevronLeft, ChevronRight, Stethoscope, Loader2, Edit3 
} from "lucide-react"; 
import { toast } from "react-toastify";
import { API_URL, getAllDoctors, createAppointment, checkAvailability, updateAppointment } from "@/lib/api";
import { Doctor } from "@/types/doctor";
import { useAuth } from "@/context/authContext";

// GSAP Imports
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface AuthUser {
  id: string | number;
  name: string;
  email: string;
}

function AppointmentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const doctorIdFromUrl = searchParams.get("doctorId");
  const editId = searchParams.get("editId");

  // ✅ FIX: get loading also
  const { user, loading: userLoading } = useAuth() as { user: AuthUser | null, loading: boolean };

  // State
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false); 
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [appointmentType, setAppointmentType] = useState("Normal");
  const doctorsPerPage = 4;

  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [isCustomTime, setIsCustomTime] = useState(false);
  const [formData, setFormData] = useState({
    date: "",
    time: "",
    reason: "",
    phone: "",
  });

  const [timeSlots, setTimeSlots] = useState<string[]>(["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"]);
  const [dayOffMessage, setDayOffMessage] = useState<string | null>(null);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);

  // Refs for GSAP
  const headerRef = useRef(null);
  const cardsContainerRef = useRef(null);
  const sidebarRef = useRef(null);
  const patientInfoRef = useRef(null);

  // Helpers
  const timeToMins = (timeStr: string) => {
    if (!timeStr) return 0;
    let h = 0, m = 0;
    if (timeStr.includes(' ')) {
      const parts = timeStr.split(' ');
      const timeParts = parts[0].split(':');
      h = Number(timeParts[0]);
      m = Number(timeParts[1]);
      if (parts[1].toUpperCase() === 'PM' && h !== 12) h += 12;
      if (parts[1].toUpperCase() === 'AM' && h === 12) h = 0;
    } else {
      const timeParts = timeStr.split(':');
      h = Number(timeParts[0]);
      m = Number(timeParts[1]);
    }
    return h * 60 + m;
  };

  const formatTime = (timeStr: string) => {
    if (!timeStr) return "";
    if (timeStr.includes("AM") || timeStr.includes("PM")) return timeStr;
    const [h, m] = timeStr.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
  };

  // 1. Load Data
  useEffect(() => {
    setMounted(true);
    const loadData = async () => {
      try {
        const data = await getAllDoctors();
        setDoctors(data);
        if (doctorIdFromUrl) {
          const doc = data.find((d) => d.id.toString() === doctorIdFromUrl);
          if (doc) setSelectedDoctor(doc);
        }
      } catch (error) {
        toast.error("Failed to load doctors");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [doctorIdFromUrl]);

  // Fetch Booked Slots
  useEffect(() => {
    const fetchBookedSlots = async () => {
      if (selectedDoctor && formData.date) {
        try {
          // You need to import getAppointmentsByDoctor
          const res = await fetch(`${API_URL}/appointments`);
          const allApps = await res.json();
          const taken = allApps
            .filter((a: any) => String(a.doctorId) === String(selectedDoctor.id) && a.date === formData.date && a.status !== "Cancelled" && a.status !== "Rejected")
            .map((a: any) => a.time);
          setBookedSlots(taken);
        } catch (err) {
          console.error("Error fetching available slots");
        }
      } else {
        setBookedSlots([]);
      }
    };
    fetchBookedSlots();
  }, [selectedDoctor, formData.date]);

  // Generate dynamic slots based on Doctor's schedule configuration
  useEffect(() => {
    if (!selectedDoctor || !formData.date) {
      setTimeSlots(["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"]);
      setDayOffMessage(null);
      return;
    }

    const config = selectedDoctor.scheduleConfig || {
      workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      startTime: "09:00",
      endTime: "17:00",
      slotDuration: 30,
      breaks: [{ id: 1, start: "13:00", end: "14:00", title: "Lunch Break" }],
      holidays: [],
      blockedSlots: []
    };

    const d = new Date(formData.date);
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayName = dayNames[d.getDay()];

    const holiday = config.holidays?.find((h: any) => h.date === formData.date);
    if (holiday) {
      setTimeSlots([]);
      setDayOffMessage(`Holiday: ${holiday.reason}`);
      return;
    }

    if (!config.workingDays?.includes(dayName)) {
      setTimeSlots([]);
      setDayOffMessage(`Doctor unavailable on ${dayName}s`);
      return;
    }

    setDayOffMessage(null);

    let slots = [];
    let currMins = timeToMins(config.startTime);
    const endMins = timeToMins(config.endTime);
    const duration = config.slotDuration || 30;
    const breaks = config.breaks || [];
    
    while (currMins + duration <= endMins) {
      const h = Math.floor(currMins / 60).toString().padStart(2, '0');
      const m = (currMins % 60).toString().padStart(2, '0');
      const timeStr24 = `${h}:${m}`;
      
      const slotEndMins = currMins + duration;
      let isBreak = false;
      for (const brk of breaks) {
        const brkStart = timeToMins(brk.start);
        const brkEnd = timeToMins(brk.end);
        if ((currMins >= brkStart && currMins < brkEnd) || (slotEndMins > brkStart && slotEndMins <= brkEnd)) {
          isBreak = true;
          break;
        }
      }
      
      const slotId = `${formData.date}_${timeStr24}`;
      const isBlocked = config.blockedSlots?.includes(slotId);
      
      if (!isBreak && !isBlocked) {
        slots.push(timeStr24); 
      }
      currMins += duration;
    }
    
    setTimeSlots(slots);
  }, [selectedDoctor, formData.date]);

  // 2. Variables
  const filteredDoctors = doctors.filter(doc => 
    (doc.name || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
    (doc.specialty || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const uniqueSpecialties = ["All Specialties", ...Array.from(new Set(doctors.map(doc => doc.specialty || "")))].filter(Boolean);
  const totalPages = Math.ceil(filteredDoctors.length / doctorsPerPage);
  const currentDoctors = filteredDoctors.slice(
    (currentPage - 1) * doctorsPerPage, 
    currentPage * doctorsPerPage
  );

  // ✅ FIX: correct today format
  const today = new Date().toISOString().split("T")[0];

  // 3. GSAP Animation Effect
  useEffect(() => {
    if (!loading && !userLoading && mounted) {
      const ctx = gsap.context(() => {
        if (headerRef.current) {
          gsap.fromTo(headerRef.current,
            { y: -16 },
            { y: 0, duration: 0.5, ease: "power3.out", clearProps: "transform" }
          );
        }

        if (sidebarRef.current) {
          gsap.fromTo(sidebarRef.current,
            { y: 16 },
            { y: 0, duration: 0.5, ease: "power2.out", clearProps: "transform" }
          );
        }

        if (patientInfoRef.current) {
          gsap.fromTo(patientInfoRef.current,
            { y: 16 },
            { y: 0, duration: 0.5, ease: "power3.out", clearProps: "transform" }
          );
        }

        if (!selectedDoctor && cardsContainerRef.current) {
          gsap.fromTo(".doctor-card",
            { y: 16 },
            { y: 0, stagger: 0.08, duration: 0.4, ease: "power2.out", clearProps: "transform" }
          );
        }
      });
      return () => ctx.revert();
    }
  }, [loading, userLoading, mounted]);

  useEffect(() => {
  const saved = localStorage.getItem("appointment_temp");

  if (saved) {
    const parsed = JSON.parse(saved);

    setFormData(parsed.formData);
    setAppointmentType(parsed.appointmentType);

    if (parsed.selectedDoctor) {
      setSelectedDoctor(parsed.selectedDoctor);
    }

    localStorage.removeItem("appointment_temp");
  }
}, []);
const handleBooking = async (e: React.FormEvent) => {
  e.preventDefault();

  // ✅ NOT LOGGED IN → SAVE + REDIRECT
  if (!user) {
    localStorage.setItem(
      "appointment_temp",
      JSON.stringify({
        formData,
        appointmentType,
        selectedDoctor,
      })
    );

    router.push("/login?redirect=/appointments");
    return;
  }

  if (!selectedDoctor) return toast.error("Select doctor");

  setSubmitting(true);

  try {
    const existing = await checkAvailability(
      selectedDoctor.id,
      formData.date,
      formData.time
    );

const isSlotTaken =
  Array.isArray(existing) &&
  existing.some((item: any) => String(item.id) !== String(editId));

if (isSlotTaken) {
  toast.error("Slot already booked");
  setSubmitting(false);
  return;
}

const payload = {
  patientId: user.id.toString(),
  patientName: user.name,
  patientEmail: user.email,
  doctorId: selectedDoctor.id,
  doctorName: selectedDoctor.name,
  doctorSpecialty: selectedDoctor.specialty,
  ...formData,
  appointmentType,
  status: "Pending",
  updatedAt: new Date().toISOString(),
};

if (editId) {
  await updateAppointment(editId as string, payload);
} else {
  await createAppointment({
    ...payload,
    createdAt: new Date().toISOString(),
    
  });
}

    toast.success("Appointment booked!");

    // ✅ GO TO DASHBOARD
    router.push("/patientdashboard");

  } catch {
    toast.error("Something went wrong");
  } finally {
    setSubmitting(false);
  }
};

  if (!mounted || userLoading) return null;

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-white">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  return (
    // <ProtectedRoute>
      <div className="min-h-screen bg-[#F8FAFC] overflow-x-hidden">
        {/* ALL YOUR UI SAME BELOW — NO CHANGES */}
        <div ref={headerRef} className="bg-[#1E3A5F] text-white py-14 px-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
              <Stethoscope size={200} />
          </div>
          <div className="max-w-6xl mx-auto relative z-10">
              <h1 className="text-4xl font-extrabold tracking-tight">Book Appointment</h1>
              <p className="text-blue-200 mt-2 text-lg">Schedule your visit easily</p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 pt-6 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
              <div ref={patientInfoRef}  className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                <UserIcon size={16} /> Patient Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                  <p className="text-xs text-blue-600 font-bold uppercase mb-1">Full Name</p>
                  <p className="font-bold text-[#1E3A5F] text-lg">{user?.name || "N/A"}</p>
                </div>
                <div className="p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                  <p className="text-xs text-blue-600 font-bold uppercase mb-1">Email</p>
                  <p className="font-bold text-[#1E3A5F] text-lg">{user?.email || "N/A"}</p>
                </div>
              </div>
            </div>

            {!selectedDoctor && (
              <div ref={cardsContainerRef} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                  <h3 className="text-lg font-bold text-[#1E3A5F]">Select a Doctor</h3>
                  <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      placeholder="Search doctor..."
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                      value={searchTerm}
                      onChange={(e) => {setSearchTerm(e.target.value); setCurrentPage(1);}}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentDoctors.map((doc) => (
  <div key={doc.id} className="doctor-card border border-slate-100 p-4 rounded-2xl flex gap-4 hover:shadow-md transition-all group bg-white">
    <img src={doc.image} alt={doc.name} className="w-24 h-24 rounded-xl object-cover" />
    
    <div className="flex flex-col justify-between w-full">
      <div>
        <h4 className="font-bold text-[#1E3A5F] text-md group-hover:text-blue-600 transition-colors">
          {doc.name}
        </h4>
        <p className="text-xs font-bold text-blue-500 mb-2">
          {doc.specialty}
        </p>
      </div>

      {/* ✅ BUTTONS */}
      <div className="flex flex-wrap gap-2 mt-2">
        
        {/* SELECT DOCTOR */}
        <button 
          onClick={() => setSelectedDoctor(doc)}
          className="text-xs bg-[#1E3A5F] text-white px-3 py-1.5 rounded-lg font-bold hover:bg-blue-600 transition-all flex-1 text-center min-w-[70px]"
        >
          Select
        </button>

        {/* ✅ NEW: VIEW PROFILE */}
        <button
          onClick={() => router.push(`/doctors/${doc.id}`)}
          className="text-xs border border-blue-200 text-blue-600 px-3 py-1.5 rounded-lg font-bold hover:bg-blue-50 transition-all flex-1 text-center min-w-[90px]"
        >
          View Profile
        </button>

        {/* ADD REVIEW */}
        <button
          onClick={() => router.push(`/doctors/${doc.id}#reviews`)}
          className="text-xs border border-emerald-200 text-emerald-600 px-3 py-1.5 rounded-lg font-bold hover:bg-emerald-50 transition-all flex-1 text-center min-w-[90px]"
        >
          Add Review
        </button>

      </div>
    </div>
  </div>
))}
                </div>

                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-4 mt-8">
                      <button 
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                        className="p-2 rounded-xl border border-slate-200 disabled:opacity-30"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <span className="text-sm font-bold text-[#1E3A5F]">Page {currentPage} of {totalPages}</span>
                      <button 
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                        className="p-2 rounded-xl border border-slate-200 disabled:opacity-30"
                      >
                        <ChevronRight size={20} />
                      </button>
                  </div>
                )}
              </div>
            )}

            {selectedDoctor && (
              <div className="bg-blue-600 p-6 rounded-2xl shadow-lg shadow-blue-200 flex items-center justify-between text-white">
                <div className="flex items-center gap-5">
                  <img src={selectedDoctor.image} alt="" className="w-20 h-20 rounded-2xl object-cover border-4 border-white/20" />
                  <div>
                    <p className="text-blue-100 text-xs font-bold uppercase tracking-tighter">Your Selected Specialist</p>
                    <h3 className="text-2xl font-bold">{selectedDoctor.name}</h3>
                    <p className="text-blue-100 font-medium">{selectedDoctor.specialty}</p>
                  </div>
                </div>
                {!doctorIdFromUrl && (
                  <button 
                    onClick={() => {setSelectedDoctor(null); setFormData({...formData, time: ""})}} 
                    className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-xl text-sm font-bold backdrop-blur-md transition-all"
                  >
                    Change
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <div ref={sidebarRef} className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 sticky top-24">
              <form onSubmit={handleBooking} className="space-y-6">
                <div>
                  <label className="text-sm font-bold text-[#1E3A5F] mb-2 block flex items-center gap-2">
                    <Calendar size={16} className="text-blue-500" /> Select Date
                  </label>
                  <input 
                    type="date" 
                    min={today}
                    required
                    value={formData.date}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-semibold outline-none focus:border-blue-500 transition-all"
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                </div>


                <div>
  <label className="text-sm font-bold text-[#1E3A5F] mb-3 block">
    Appointment Type
  </label>

  <div className="flex gap-3">
    
    {/* NORMAL */}
    <button
      type="button"
      onClick={() => setAppointmentType("Normal")}
      className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all border
      ${
        appointmentType === "Normal"
          ? "bg-blue-600 text-white border-blue-600 shadow-md"
          : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
      }`}
    >
      Normal
    </button>

    {/* EMERGENCY */}
    <button
      type="button"
      onClick={() => setAppointmentType("Emergency")}
      className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all border
      ${
        appointmentType === "Emergency"
          ? "bg-red-500 text-white border-red-500 shadow-md"
          : "bg-white text-slate-600 border-slate-200 hover:border-red-300"
      }`}
    >
      Emergency
    </button>

  </div>
</div>

                <div>
                  <label className="text-sm font-bold text-[#1E3A5F] mb-3 block flex items-center gap-2">
                    <Clock size={16} className="text-blue-500" /> Available Slots
                  </label>
                  
                  {dayOffMessage ? (
                     <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl text-center">
                        <p className="text-sm font-bold text-orange-600">{dayOffMessage}</p>
                     </div>
                  ) : timeSlots.length === 0 ? (
                     <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-center">
                        <p className="text-sm font-bold text-slate-500">No slots available for this date.</p>
                     </div>
                  ) : (
                     <div className="grid grid-cols-2 gap-2">
                     {timeSlots.map(slot => {
                        const isBooked = bookedSlots.includes(slot) && (!editId || formData.time !== slot);
                        return (
                        <button
                           key={slot}
                           type="button"
                           disabled={isBooked}
                           onClick={() => {
                              setFormData({...formData, time: slot});
                           }}
                           className={`py-3 rounded-xl text-[13px] font-bold transition-all border ${
                              isBooked
                              ? "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed"
                              : formData.time === slot
                              ? "bg-[#1E3A5F] text-white border-[#1E3A5F] shadow-md shadow-blue-900/20 scale-[1.02]" 
                              : "bg-white text-slate-600 border-slate-100 hover:border-blue-300"
                           }`}
                        >
                           {formatTime(slot)} {isBooked && <span className="text-[9px] uppercase tracking-widest block font-black text-rose-400 mt-0.5">Booked</span>}
                        </button>
                     )})}
                     </div>
                  )}
                </div>

                <div>
                  <label className="text-sm font-bold text-[#1E3A5F] mb-2 block flex items-center gap-2">
                    <Phone size={16} className="text-blue-500" /> Mobile Number
                  </label>
                  <input 
                    type="tel" required
                    placeholder="+91 00000 00000"
                    value={formData.phone}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-semibold outline-none focus:border-blue-500"
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-[#1E3A5F] mb-2 block flex items-center gap-2">
                    <Edit3 size={16} className="text-blue-500" /> Describe Symptoms
                  </label>
                  <textarea 
                    rows={3} required
                    value={formData.reason}
                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-900 font-medium outline-none resize-none focus:border-blue-500"
                    placeholder="Tell us about your health concern..."
                    onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#1E3A5F] text-white py-5 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all shadow-lg flex items-center justify-center gap-3 disabled:opacity-70"
                >
                  {submitting ? <><Loader2 className="animate-spin" /> Processing...</> : "Confirm Appointment"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    // {/* </ProtectedRoute> */}
  ); 
}

export default function AppointmentPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" size={40} /></div>}>
      <AppointmentContent />
    </Suspense>
  );
}