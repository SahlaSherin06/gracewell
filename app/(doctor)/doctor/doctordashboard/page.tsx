"use client";

import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/context/authContext";
import { useRouter } from "next/navigation";
import { getAppointmentsByDoctor, getDoctorById } from "@/lib/api";
import { Bell,  ArrowRight,  Calendar,  Users,  CheckCircle,  Clock,  LayoutDashboard,  FileText,  XCircle,  TrendingUp,} from "lucide-react";
import {  XAxis,  YAxis,  Tooltip,  ResponsiveContainer,  CartesianGrid,  Area,  AreaChart,} from "recharts";

export default function DoctorDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const [appointments, setAppointments] = useState<any[]>([]);
  const [processed, setProcessed] = useState<string[]>([]);
  const [filter, setFilter] = useState<"all" | "today" | "upcoming">("all");
  const [chartData, setChartData] = useState<any[]>([]);
  const [isChartDragging, setIsChartDragging] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (!user?.id) return;

    const fetchData = async () => {
      const data = await getAppointmentsByDoctor(user.id);
      const docData = await getDoctorById(user.id);
      setAppointments(data);
      generateChartData(data);

      // Stable "last 5" notifications (kept even if status changes later)
      setNotifications((prev) => {
        const existing = new Set(prev.map((n: any) => String(n.id)));
        const next = [...prev];

        for (const a of data) {
          if (a?.status !== "Pending" && a?.status !== "Cancelled") continue;
          const idStr = String(a.id);
          if (existing.has(idStr)) continue;

          next.unshift({
            id: a.id,
            type: "appointment",
            status: a.status,
            patientName: a.patientName,
            date: a.date,
            time: a.time,
            createdAt: Date.now(),
          });
          existing.add(idStr);
        }

        if (docData?.scheduleConfig?.holidays) {
          for (const hol of docData.scheduleConfig.holidays) {
            if (hol.status !== "approved" && hol.status !== "rejected") continue;
            const idStr = `leave_${hol.id}_${hol.status}`;
            if (existing.has(idStr)) continue;

            next.unshift({
              id: idStr,
              type: "leave",
              status: hol.status,
              patientName: "Leave Request",
              date: hol.date,
              time: hol.duration || "Full Day",
              createdAt: Date.now(),
            });
            existing.add(idStr);
          }
        }

        const trimmed = next.slice(0, 5);
        try {
          localStorage.setItem(
            `doctor_notifs_${user.id}`,
            JSON.stringify(trimmed)
          );
        } catch {}
        return trimmed;
      });
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);

    const stored = localStorage.getItem("processed_notifs");
    if (stored) setProcessed(JSON.parse(stored));

    const storedNotifs = localStorage.getItem(`doctor_notifs_${user.id}`);
    if (storedNotifs) {
      try {
        setNotifications(JSON.parse(storedNotifs));
      } catch {}
    }

    return () => clearInterval(interval);
  }, [user]);

  const generateChartData = (appointments: any[]) => {
    const last7Days: any[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const count = appointments.filter(a => a.date === dateStr).length;
      last7Days.push({ date: dateStr.slice(5), appointments: count });
    }
    setChartData(last7Days);
  };

  const filteredAppointments = appointments.filter((a) => {
    if (filter === "today") return a.date === today;
    if (filter === "upcoming") return a.date > today;
    return true;
  });

  const handleNotificationClick = (id: string) => {
    const updated = [...processed, id];
    setProcessed(updated);
    localStorage.setItem("processed_notifs", JSON.stringify(updated));
    const n = notifications.find((x: any) => String(x.id) === String(id));
    if (n?.type === "leave") {
      router.push(`/doctor/doctorschedule`);
    } else {
      const targetFilter = n?.status || "Pending";
      router.push(`/doctor/drappointment?filter=${targetFilter}&highlight=${id}`);
    }
  };

  const unreadCount = notifications.filter(n => !processed.includes(n.id)).length;

  const stats = [
    {
      title: "Total",
      value: appointments.length,
      icon: <Users size={18} />,
      color: "blue",
      sub: "All appointments",
    },
    {
      title: "Pending",
      value: appointments.filter(a => a.status === "Pending").length,
      icon: <Clock size={18} />,
      color: "amber",
      sub: "Awaiting confirmation",
    },
    {
      title: "Completed",
      value: appointments.filter(a => a.status === "Completed").length,
      icon: <CheckCircle size={18} />,
      color: "green",
      sub: "Successfully done",
    },
    {
      title: "Today",
      value: appointments.filter(a => a.date === today).length,
      icon: <Calendar size={18} />,
      color: "violet",
      sub: "Scheduled for today",
    },
  ];

  const handleNextClick = () => {
    router.push("/doctor/drappointment");
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#1E3A5F] text-white px-4 py-3 rounded-xl shadow-xl text-sm">
          <p className="font-semibold mb-1">{label}</p>
          <p className="text-blue-200">
            Total:{" "}
            <span className="text-white font-bold">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50/30 to-slate-100 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── HEADER ── */}
        <div className="header-box relative overflow-hidden bg-gradient-to-br from-[#1E3A5F] via-[#1a3358] to-[#0f1f3a] rounded-3xl p-6 md:p-10 shadow-2xl">
          {/* decorative blobs */}
          <div className="header-blob absolute -top-16 -right-16 w-72 h-72 bg-blue-400/10 rounded-full blur-2xl" />
          <div className="header-blob absolute -bottom-12 -left-12 w-56 h-56 bg-cyan-400/10 rounded-full blur-2xl" />
          <div className="header-blob absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-32 bg-blue-500/5 rounded-full blur-3xl" />

          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-3 py-1 mb-3">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-blue-200 font-medium">
                  {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                </span>
              </div>
              <h1 className="text-2xl md:text-4xl font-bold text-white leading-tight">
                Welcome back,{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-cyan-300">
                   {user?.name}
                </span>
              </h1>
              <p className="mt-2 text-blue-300/70 text-sm">
                Here's what's happening with your appointments today.
              </p>
            </div>

            <div className="flex flex-col sm:items-end gap-2">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-3">
                <Clock size={16} className="text-blue-300" />
                <div>
                  <p className="text-white text-lg font-bold leading-none">
                    {appointments.filter(a => a.status === "Pending").length}
                  </p>
                  <p className="text-blue-300 text-xs mt-0.5">Pending</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-5 py-3">
                <Calendar size={16} className="text-cyan-300" />
                <div>
                  <p className="text-white text-lg font-bold leading-none">
                    {appointments.filter(a => a.date === today).length}
                  </p>
                  <p className="text-cyan-300 text-xs mt-0.5">Today</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── STATS ── */}
        <div className="stat-cards-container grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
          {stats.map((s) => (
            <StatCard key={s.title} {...s} color={s.color as any} className="stat-card" />
          ))}
        </div>

        {/* ── CHART ── */}
        <div className="chart-box bg-white rounded-3xl shadow-sm border border-slate-100/80 p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Total Appointments — Last 7 Days
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Daily appointment volume over the past week
              </p>
            </div>
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 self-start">
              <TrendingUp size={14} className="text-blue-500" />
              <span className="text-xs font-semibold text-blue-600">
                {appointments.length} total
              </span>
            </div>
          </div>

          <div
            className="h-64"
            onMouseDown={() => setIsChartDragging(true)}
            onMouseUp={() => setIsChartDragging(false)}
            onMouseLeave={() => setIsChartDragging(false)}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="apptGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E3A5F" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#1E3A5F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                {!isChartDragging && (
                  <Tooltip
                    content={<CustomTooltip />}
                    isAnimationActive={false}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="appointments"
                  stroke="#1E3A5F"
                  strokeWidth={2.5}
                  fill="url(#apptGradient)"
                  isAnimationActive={false}
                  dot={{ r: 4, fill: "#fff", stroke: "#1E3A5F", strokeWidth: 2.5 }}
                  activeDot={{ r: 6, fill: "#1E3A5F", stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── MAIN GRID ── */}
        <div className="main-grid-container grid lg:grid-cols-3 gap-5">

          {/* APPOINTMENTS LIST */}
          <div className="appointments-box lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100/80 p-6 md:p-7">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-bold text-slate-800">Appointments</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {filteredAppointments.filter(a => a.status !== "Cancelled").length} result{filteredAppointments.filter(a => a.status !== "Cancelled").length !== 1 ? "s" : ""}
                </p>
              </div>
              <button
                onClick={() => router.push("/doctor/drappointment")}
                className="flex items-center gap-1.5 text-sm text-[#1E3A5F] font-semibold hover:gap-3 transition-all duration-200 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl"
              >
                View All <ArrowRight size={14} />
              </button>
            </div>

            {/* FILTER */}
            <div className="flex gap-2 mb-5 bg-slate-50 p-1 rounded-xl w-fit">
              {(["all", "today", "upcoming"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all duration-200 ${
                    filter === f
                      ? "bg-[#1E3A5F] text-white shadow-md"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* LIST */}
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-2">
              {filteredAppointments
                .filter(a => a.status !== "Cancelled")
                .reverse()
                .slice(0, 5)
                .map((app) => {
                const statusColors: Record<string, string> = {
                  Pending:   "bg-amber-100 text-amber-700",
                  Completed: "bg-emerald-100 text-emerald-700",
                  Rejected:  "bg-rose-100 text-rose-700",
                  Cancelled: "bg-slate-100 text-slate-500",
                };
                const statusDot: Record<string, string> = {
                  Pending:   "bg-amber-400",
                  Completed: "bg-emerald-500",
                  Rejected:  "bg-rose-600",
                  Cancelled: "bg-slate-300",
                };
                return (
                  <div
                    key={app.id}
                    onClick={() => {
                      const targetFilter = app.status || "Pending";
                      router.push(
                        `/doctor/drappointment?filter=${targetFilter}&highlight=${app.id}`
                      );
                    }}
                    className="appointment-item flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl border transition-all duration-200 group border-slate-100 bg-slate-50/60 hover:bg-white hover:border-slate-200 hover:shadow-sm cursor-pointer"
                  >
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <div className="relative flex-shrink-0">
                        <img
                          src={app.patientImage || "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
                          className="w-11 h-11 rounded-full object-cover border-2 border-white shadow"
                          alt="patient"
                        />
                        {app.status && (
                          <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white ${statusDot[app.status] || "bg-slate-300"}`} />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-800 text-sm truncate">
                          {app.patientName}
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {app.date} • {app.time}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2 flex-shrink-0 mt-2 sm:mt-0">
                      {app.status && (
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${statusColors[app.status] || "bg-slate-100 text-slate-500"}`}>
                          {app.status}
                        </span>
                      )}
                      {app.status === "Pending" && (
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            router.push(`/doctor/drappointment?filter=Pending&highlight=${app.id}`);
                          }}
                          className="text-xs bg-[#1E3A5F] hover:bg-[#162d4a] text-white font-bold px-2.5 py-1 rounded-lg transition-colors duration-200 cursor-pointer"
                        >
                          Next →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredAppointments.length === 0 && (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
                    <Calendar size={24} className="text-slate-300" />
                  </div>
                  <p className="text-sm text-slate-400 font-medium">No appointments found</p>
                </div>
              )}
            </div>
          </div>

          {/* NOTIFICATIONS */}
          <div className="notifications-box bg-white rounded-3xl shadow-sm border border-slate-100/80 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-800">
                <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center">
                  <Bell size={15} className="text-amber-500" />
                </div>
                Notifications
              </h2>
              {unreadCount > 0 && (
                <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>

              {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
                  <Bell size={22} className="text-slate-300" />
                </div>
                <p className="text-sm text-slate-400 font-medium">All caught up!</p>
                <p className="text-xs text-slate-300">No notifications yet</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {notifications.slice(0, 5).map((n) => {
                  const isUnread = !processed.includes(n.id);
                  return (
                  <div
                    key={n.id}
                    onClick={() => handleNotificationClick(n.id)}
                    className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all duration-200 group relative ${
                       isUnread 
                         ? "bg-amber-50/80 border-amber-200 shadow-sm hover:bg-amber-100" 
                         : "bg-slate-50/60 border-slate-100 hover:bg-slate-100"
                    }`}
                  >
                    {isUnread && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-amber-500 border-2 border-white rounded-full -mt-1 -mr-1"></span>}
                    <div className={`mt-1 w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      n.status === "Cancelled" || n.status === "rejected"
                        ? "bg-red-100"
                        : n.status === "approved"
                        ? "bg-emerald-100"
                        : "bg-amber-100"
                    }`}>
                      {n.status === "Cancelled" || n.status === "rejected"
                        ? <XCircle size={14} className="text-red-500" />
                        : n.status === "approved"
                        ? <CheckCircle size={14} className="text-emerald-500" />
                        : <Bell size={14} className="text-amber-500" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 leading-snug">
                        {n.type === "leave" ? (
                           <>
                             <span className="font-semibold">Leave Request</span>{" "}
                             <span className="text-slate-500">
                               was {n.status}
                             </span>
                           </>
                        ) : (
                           <>
                             <span className="font-semibold">{n.patientName}</span>{" "}
                             <span className="text-slate-500">
                               {n.status === "Cancelled"
                                 ? "cancelled their appointment"
                                 : "booked an appointment"}
                             </span>
                           </>
                        )}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{n.date} • {n.time}</p>
                    </div>
                  </div>
                )})}
              </div>
            )}
          </div>
        </div>

        {/* ── QUICK ACTIONS ── */}
        <div className="quick-actions-container grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {[
            { label: "Appointments", path: "/doctor/drappointment", icon: <Calendar size={22} />, desc: "Manage all" },
            { label: "Patients",     path: "/doctor/patients",           icon: <Users size={22} />,    desc: "View records" },
            { label: "Prescriptions",path: "/doctor/prescription",      icon: <FileText size={22} />, desc: "Write & view" },
            { label: "Schedule",     path: "/doctor/doctorschedule",     icon: <LayoutDashboard size={22} />, desc: "Set availability" },
          ].map((btn, i) => (
            <div key={i} className="quick-action-wrapper">
              <button
                onClick={() => router.push(btn.path)}
                className="w-full h-full group relative overflow-hidden bg-white border border-slate-100 rounded-3xl p-5 md:p-6 flex flex-col items-start gap-3 shadow-sm hover:shadow-lg hover:border-[#1E3A5F]/30 transition-all duration-300"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#1E3A5F] to-[#162d4a] opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-3xl" />
                <div className="relative w-11 h-11 rounded-2xl bg-blue-50 group-hover:bg-white/15 flex items-center justify-center transition-colors duration-300">
                  <span className="text-[#1E3A5F] group-hover:text-white transition-colors duration-300">
                    {btn.icon}
                  </span>
                </div>
                <div className="relative text-left">
                  <p className="text-sm font-bold text-slate-700 group-hover:text-white transition-colors duration-300">
                    {btn.label}
                  </p>
                  <p className="text-xs text-slate-400 group-hover:text-blue-200 transition-colors duration-300 mt-0.5">
                    {btn.desc}
                  </p>
                </div>
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

function StatCard({title,value,icon,color,sub,className
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: "blue" | "amber" | "green" | "violet" | "red" | "rose";
  sub: string;
  className?: string;
}) {
  const colorMap = {
    blue:   { bg: "bg-blue-50",    border: "border-blue-100",    icon: "bg-blue-100 text-blue-600",         value: "text-blue-700",    bar: "bg-blue-400"    },
    amber:  { bg: "bg-amber-50",   border: "border-amber-100",   icon: "bg-amber-100 text-amber-600",       value: "text-amber-700",   bar: "bg-amber-400"   },
    green:  { bg: "bg-emerald-50", border: "border-emerald-100", icon: "bg-emerald-100 text-emerald-600",   value: "text-emerald-700", bar: "bg-emerald-400" },
    violet: { bg: "bg-violet-50",  border: "border-violet-100",  icon: "bg-violet-100 text-violet-600",     value: "text-violet-700",  bar: "bg-violet-400"  },
    red:    { bg: "bg-red-50",     border: "border-red-100",     icon: "bg-red-100 text-red-500",           value: "text-red-600",     bar: "bg-red-400"     },
    rose:   { bg: "bg-rose-50",    border: "border-rose-100",    icon: "bg-rose-100 text-rose-600",         value: "text-rose-700",    bar: "bg-rose-500"    },
  };

  const c = colorMap[color];

  return (
    <div className={`${c.bg} border ${c.border} rounded-2xl p-4 md:p-5 shadow-sm flex flex-col gap-3 hover:shadow-md transition-shadow duration-200 ${className || ""}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{title}</p>
        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${c.icon}`}>
          {icon}
        </div>
      </div>
      <div>
        <h2 className={`text-3xl font-black ${c.value} leading-none`}>{value}</h2>
        <p className="text-xs text-slate-400 mt-1">{sub}</p>
      </div>
      <div className="h-1 w-full bg-white/60 rounded-full overflow-hidden">
        <div className={`h-full ${c.bar} rounded-full`} style={{ width: `${Math.min(100, value * 10)}%` }} />
      </div>
    </div>
  );
}