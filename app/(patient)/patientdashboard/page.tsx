"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/authContext";
import { useRouter } from "next/navigation";
import { Calendar, Bell, ClipboardList, User, ArrowRight, Clock, ShieldCheck, Activity } from "lucide-react";
import { getAppointmentsByPatient, getAllDoctors } from "@/lib/api";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [filter, setFilter] = useState<"upcoming" | "today">("upcoming");
  const pageRef = useRef(null);
  
  const todayDate = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (!user?.id) return;

    const fetchData = async () => {
      try {
        const [appointmentsData, doctorsData] = await Promise.all([
          getAppointmentsByPatient(user.id.toString()),
          getAllDoctors(),
        ]);

        setAppointments(appointmentsData);
        setDoctors(doctorsData);

        //  GSAP Animations
        const ctx = gsap.context(() => {
          const tl = gsap.timeline({ defaults: { ease: "power4.out", duration: 1 } });

          tl.fromTo(".header-card", { opacity: 0, y: -50 }, { opacity: 1, y: 0 })
            .fromTo(".stat-card", { opacity: 0, scale: 0.9, y: 20 }, { opacity: 1, scale: 1, y: 0, stagger: 0.1 }, "-=0.6")
            .fromTo(".main-content", { opacity: 0, y: 30 }, { opacity: 1, y: 0 }, "-=0.5")
            .fromTo(".action-btn", { opacity: 0, x: -20 }, { opacity: 1, x: 0, stagger: 0.1 }, "-=0.7");

          gsap.utils.toArray(".appointment-row").forEach((row: any) => {
            gsap.from(row, {
              scrollTrigger: { trigger: row, start: "top 95%" },
              opacity: 0, x: -20, duration: 0.6, ease: "power2.out"
            });
          });
        }, pageRef);

        return () => ctx.revert();
      } catch (error) {
        console.error("Error loading dashboard:", error);
      }
    };

    fetchData();
  }, [user]);

  // Appointment Filtering
  const pendingOrConfirmed = appointments
    .filter((a) => a.status === "Pending" || a.status === "Confirmed" || a.status === "Accepted")
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const displayAppointments = pendingOrConfirmed.filter((a) => {
    if (filter === "today") return a.date === todayDate;
    if (filter === "upcoming") return a.date >= todayDate;
    return true;
  });

  // Notification Logic (Only show status updates/notes from doctor, latest first natively by reversing array)
  const sortedNotifications = [...appointments]
    .filter((a) => a.status === "Cancelled" || a.status === "Accepted" || a.status === "Confirmed" || a.doctorMessage)
    .reverse();

  return (
    <div ref={pageRef} className="min-h-screen bg-[#FDFDFF] pb-20">
      
      {/* HEADER OVERLAY */}
      <div className="header-card h-64 md:h-72 w-full bg-gradient-to-r from-[#1E3A5F] via-[#2A4D7C] to-[#1E3A5F] relative flex flex-col justify-center px-4 sm:px-6 lg:px-8 overflow-hidden rounded-b-[3rem] shadow-xl">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
        
        <div className="max-w-7xl mx-auto w-full relative z-10 flex flex-col md:flex-row justify-between items-center gap-6 mt-6">
           <div className="text-white text-center md:text-left">
              <h1 className="text-3xl md:text-5xl font-black tracking-tight flex items-center gap-4 justify-center md:justify-start">
                Welcome back, {user?.name?.split(' ')[0]}
              </h1>
              <p className="text-blue-100 mt-2 font-medium text-lg">Manage your appointments & health records</p>
           </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-20 space-y-8">
          
        {/*  QUICK STATS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <QuickStat title="Upcoming" value={pendingOrConfirmed.length} icon={<Calendar size={20}/>} color="blue" />
          <QuickStat title="Total Visits" value={appointments.length} icon={<ClipboardList size={20}/>} color="emerald" />
          <QuickStat title="Alerts" value={sortedNotifications.length} icon={<Bell size={20}/>} color="rose" notify={sortedNotifications.length > 0} />
          <QuickStat title="Account" value="Active" icon={<User size={20}/>} color="indigo" />
        </div>

        {/* ⚡ QUICK ACTIONS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Book Appointment", icon: "➕", path: "/bookappointments", primary: true },
            { label: "My Schedule", icon: "📅", path: "/myappointments" },
            { label: "Medical History", icon: "📄", path: "/medicalhistory" },
            { label: "Profile", icon: "👤", path: "/patientprofile" }
          ].map((btn, i) => (
            <button
              key={i}
              onClick={() => router.push(btn.path)}
              className={`action-btn p-4 rounded-2xl font-bold transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 text-sm ${
                btn.primary ? "bg-[#1E3A5F] text-white hover:bg-blue-900 hover:shadow-xl hover:shadow-blue-900/20 border border-transparent" : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-100"
              }`}
            >
              <span className="text-lg">{btn.icon}</span> {btn.label}
            </button>
          ))}
        </div>

        {/* MAIN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 main-content">

          {/*  APPOINTMENTS VIEWER */}
          <div className="lg:col-span-2 bg-white border border-slate-100 shadow-xl shadow-slate-200/20 rounded-[2rem] p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
              <div>
                 <h2 className="text-xl font-black text-slate-800">Your Appointments</h2>
                 <p className="text-sm font-medium text-slate-500">Track your verified bookings</p>
              </div>
              
              {/* FILTER BUTTONS */}
              <div className="flex gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-100">
                {(["upcoming", "today"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-5 py-2 rounded-lg text-xs font-bold capitalize transition-all duration-300 ${
                      filter === f
                        ? "bg-[#1E3A5F] text-white shadow-md shadow-blue-900/20"
                        : "text-slate-500 hover:text-slate-700 hover:bg-slate-100/50"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {displayAppointments.length > 0 ? (
              <div className="space-y-4">
                {displayAppointments.map((app, i) => {
                  const doctor = doctors.find((d) => String(d.id) === String(app.doctorId));
                  return (
                    <div 
                       key={i} 
                       onClick={() => router.push(`/myappointments/${app.id}`)}
                       className="cursor-pointer appointment-row flex flex-col sm:flex-row gap-5 items-start sm:items-center p-5 rounded-[1.5rem] border border-slate-100 bg-white hover:border-blue-200 hover:shadow-lg hover:-translate-y-0.5 transition-all group"
                    >
                      <div className="relative">
                         <img src={doctor?.image || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} alt="Doctor" className="w-16 h-16 rounded-[1rem] object-cover bg-slate-50 ring-4 ring-slate-50" />
                         <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5">
                            <Activity size={14} className="text-emerald-500" />
                         </div>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-black text-slate-800 tracking-tight">{doctor?.name || app.doctorName}</h3>
                        <p className="text-blue-600 text-sm font-bold uppercase tracking-wider text-[10px]">{doctor?.specialty || "Medical Specialist"}</p>
                        <div className="flex items-center gap-3 mt-2 text-sm font-bold text-slate-500">
                           <span className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md border border-slate-100"><Calendar size={14}/> {app.date}</span>
                           <span className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md border border-slate-100"><Clock size={14}/> {app.time}</span>
                        </div>
                      </div>
                      <div className="shrink-0 mt-2 sm:mt-0">
                         <div className="flex items-center gap-2">
                           <StatusBadge status={app.status === 'Accepted' ? 'Confirmed' : app.status} />
                           {app.status === "Pending" && (
                             <button
                               type="button"
                               onClick={(e) => {
                                 e.stopPropagation();
                                 router.push("/myappointments");
                               }}
                               className="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest bg-[#1E3A5F] text-white hover:bg-[#162d4a] transition-colors"
                             >
                               Next →
                             </button>
                           )}
                         </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
               <div className="text-center py-16 px-4">
                  <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 border-8 border-white shadow-sm">
                    <Calendar className="w-8 h-8 text-blue-300" />
                  </div>
                  <p className="text-xl font-black text-slate-700 mb-1">No {filter} appointments.</p>
                  <p className="text-slate-400 font-medium text-sm">You have no matching schedules. Feel free to book a new appointment.</p>
               </div>
            )}
          </div>

          {/*  NOTIFICATIONS PANEL */}
          <div className="bg-white border border-slate-100 shadow-xl shadow-slate-200/20 rounded-[2rem] p-6 lg:p-8">
            <h2 className="text-xl font-black text-slate-800 flex items-center justify-between mb-8">
              <span>Notifications</span>
              {sortedNotifications.length > 0 && <span className="text-xs font-bold bg-rose-50 text-rose-500 px-2.5 py-1 rounded-full">{sortedNotifications.length} New</span>}
            </h2>
            
            <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {sortedNotifications.length > 0 ? (
                sortedNotifications.slice(0, 5).map((a, i) => {
                  const doctor = doctors.find((d) => String(d.id) === String(a.doctorId));
                  // Highlight the newest 1 or 2 items
                  const isNew = i === 0;

                  return (
                    <div
                      key={i}
                      onClick={() => router.push("/myappointments")}
                      className={`cursor-pointer appointment-row p-4 rounded-[1.25rem] transition-all relative border hover:scale-[1.02] ${
                         isNew 
                         ? "border-blue-200 bg-blue-50/50 shadow-sm" 
                         : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      {isNew && <span className="absolute -top-2.5 -right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-[9px] font-black text-white ring-4 ring-white shadow-sm">NEW</span>}

                      <p className="text-sm font-black text-slate-800 mb-0.5">
                         {doctor?.name || a.doctorName}
                      </p>
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                        {a.status} • {a.date}
                      </p>

                      {/* Doctor Notes */}
                      {a.doctorMessage && (
                        <div className="mt-3 p-3 bg-white border border-slate-100 rounded-xl shadow-sm">
                          <p className="text-[10px] font-black uppercase text-slate-400 mb-1 tracking-widest">Provider Note</p>
                          <p className="text-xs text-slate-600 font-semibold italic">
                            "{a.doctorMessage}"
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-10">
                   <Bell className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                   <p className="text-slate-500 text-sm font-medium">All caught up! No notifications.</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// ── UI COMPONENTS ──

function QuickStat({ title, value, icon, color, notify }: any) {
  const colors: any = {
    blue: "bg-blue-50 text-[#1E3A5F] border-blue-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    rose: "bg-rose-50 text-rose-600 border-rose-100",
    indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
  }
  return (
    <div className="stat-card bg-white p-5 rounded-[1.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
      {notify && <span className="absolute top-4 right-4 w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]"></span>}
      <div className={`w-12 h-12 flex items-center justify-center rounded-xl transition-colors mb-3 group-hover:scale-110 duration-300 ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <h3 className="text-2xl font-black text-slate-800 leading-none">{value}</h3>
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1.5">{title}</p>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    Pending: "bg-amber-50 text-amber-600 border-amber-200",
    Confirmed: "bg-blue-50 text-blue-600 border-blue-200",
    Completed: "bg-emerald-50 text-emerald-600 border-emerald-200",
    Cancelled: "bg-slate-100 text-slate-500 border-slate-200",
  };
  return (
    <span className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest border ${styles[status] || "bg-slate-100 text-slate-500"}`}>
      {status || "Unknown"}
    </span>
  );
}