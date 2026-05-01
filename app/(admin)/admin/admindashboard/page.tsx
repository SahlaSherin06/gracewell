"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  UserRound,
  ClipboardList,
  FileText,
  Clock,
  CheckCircle2,
  TrendingUp,
  Activity,
  Calendar,
  ChevronRight,
  ArrowUpRight,
  Stethoscope,
  Loader2,
  Shield
} from "lucide-react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ReTooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { getAllDoctors, getAllPatients, getAllAppointments, getAllPrescriptions } from "@/lib/api";
import { Appointment, AppointmentStatus } from "@/types/appointment";
import { Prescription } from "@/types/prescription";
import { Doctor } from "@/types/doctor";
// Assume patient.ts exports Patient interface with id, name, email, etc.
import { Patient } from "@/types/patient";

type DashboardData = {
  doctors: Doctor[];
  patients: Patient[];
  appointments: Appointment[];
  prescriptions: Prescription[];
};

type ActivityItem = {
  type: "Appointment" | "Prescription" | "Leave";
  msg: string;
  status?: string;
  time: string;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData>({
    doctors: [],
    patients: [],
    appointments: [],
    prescriptions: [],
  });
  const [adminPrefs, setAdminPrefs] = useState({
    appointments: true,
    leaves: true,
    updates: true,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        const [docs, pts, appts, pres] = await Promise.all([
          getAllDoctors(),
          getAllPatients(),
          getAllAppointments(),
          getAllPrescriptions(),
        ]);
        setData({
          doctors: docs || [],
          patients: pts || [],
          appointments: appts || [],
          prescriptions: pres || [],
        });
        
        // Load preferences
        const savedPrefs = localStorage.getItem('admin_prefs');
        if (savedPrefs) {
          try {
            setAdminPrefs(JSON.parse(savedPrefs));
          } catch (e) {}
        }
      } catch (err) {
        console.error("Failed to fetch admin data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  const stats = useMemo(() => {
    const appts = data.appointments;
    return [
      {
        title: "Total Doctors",
        value: data.doctors.length,
        icon: <UserRound className="w-6 h-6" />,
        color: "blue",
      },
      {
        title: "Total Patients",
        value: data.patients.length,
        icon: <Users className="w-6 h-6" />,
        color: "emerald",
      },
      {
        title: "Total Appointments",
        value: appts.length,
        icon: <Calendar className="w-6 h-6" />,
        color: "violet",
      },
      {
        title: "Total Prescriptions",
        value: data.prescriptions.length,
        icon: <FileText className="w-6 h-6" />,
        color: "rose",
      },
      {
        title: "Pending Consults",
        value: appts.filter((a) => a.status === "Pending").length,
        icon: <Clock className="w-6 h-6" />,
        color: "amber",
      },
      {
        title: "Completed Consults",
        value: appts.filter((a) => a.status === "Completed").length,
        icon: <CheckCircle2 className="w-6 h-6" />,
        color: "cyan",
      },
    ];
  }, [data]);

  const deptData = useMemo(() => {
    const counts: Record<string, number> = {};
    data.doctors.forEach((d) => {
      const specialty = d.specialty ?? "General";
      counts[specialty] = (counts[specialty] || 0) + 1;
    });
    return Object.keys(counts).map((key) => ({
      name: key,
      value: counts[key],
    }));
  }, [data.doctors]);

  const COLORS = [
    "#8B5CF6", // Violet
    "#EC4899", // Pink
    "#3B82F6", // Blue
    "#10B981", // Emerald
    "#F59E0B", // Amber
    "#06B6D4", // Cyan
  ];

  const monthlyData = useMemo(() => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentYear = new Date().getFullYear();
    const counts = months.map((m) => ({ name: m, appointments: 0, patients: 0 }));

    data.appointments.forEach((a) => {
      const d = new Date(a.date);
      if (d.getFullYear() === currentYear) {
        counts[d.getMonth()].appointments++;
      }
    });

    counts.forEach((item, idx) => {
      item.patients = Math.floor(data.patients.length * ((idx + 1) / 12));
    });

    return counts;
  }, [data]);

  const recentActivity = useMemo(() => {
    const allActivities: (ActivityItem & { timestamp: number })[] = [];

    if (adminPrefs.appointments !== false) {
      data.appointments.forEach((a: any) => {
        let ts = a.createdAt ? new Date(a.createdAt).getTime() : Date.parse(a.date || "");
        allActivities.push({
          type: "Appointment",
          msg: `Appointment for ${a.patientName} with ${a.doctorName}`,
          status: a.status,
          time: "Recently",
          timestamp: ts || 0,
        });
      });

      data.prescriptions.forEach((p: any) => {
        let ts = p.createdAt ? new Date(p.createdAt).getTime() : Date.parse(p.date || "");
        allActivities.push({
          type: "Prescription",
          msg: `New prescription added by ${p.doctorName}`,
          time: "Today",
          timestamp: ts ? ts + 10000 : 0, // Add slight offset to appear after appointment on same day if no exact time
        });
      });
    }

    if (adminPrefs.leaves !== false) {
      data.doctors.forEach((doc: any) => {
        if (doc.scheduleConfig && doc.scheduleConfig.holidays) {
          doc.scheduleConfig.holidays.forEach((hol: any) => {
            let ts = Number(hol.id); // hol.id is a timestamp
            if (isNaN(ts)) ts = Date.parse(hol.date || "");
            
            allActivities.push({
              type: "Leave",
              msg: `${doc.name} requested leave for ${hol.date}`,
              status: hol.status === "pending" ? "Pending" : hol.status === "approved" ? "Completed" : "Cancelled",
              time: "Recent",
              timestamp: ts || 0,
            });
          });
        }
      });
    }

    return allActivities.sort((a, b) => b.timestamp - a.timestamp).slice(0, 5);
  }, [data, adminPrefs]);

  const recentAppointments = useMemo(
    () => [...data.appointments].reverse().slice(0, 5),
    [data.appointments]
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed": return "bg-emerald-50 text-emerald-600 border-emerald-200";
      case "Pending": return "bg-amber-50 text-amber-600 border-amber-200";
      case "Accepted": return "bg-blue-50 text-blue-600 border-blue-200";
      case "Cancelled": return "bg-rose-50 text-rose-600 border-rose-200";
      default: return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-purple-600 animate-spin" />
          <p className="text-slate-500 font-medium animate-pulse">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 w-full font-sans">
      <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
        
        {/* Header - Premium Solid Blue UI */}
        <div className="relative overflow-hidden bg-[#1E3A5F] shadow-lg rounded-3xl p-6 md:p-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-sky-400/20 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/3"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/20 border border-blue-400/30 text-blue-100 text-xs font-bold uppercase tracking-widest mb-4">
                <Shield className="w-4 h-4" /> Admin Portal
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">Administrative Dashboard</h1>
              <p className="text-blue-100 font-medium">Welcome back! Here's an overview of your hospital's operations today.</p>
            </div>
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-6 py-4 rounded-2xl border border-white/20 shadow-sm">
              <Calendar className="w-5 h-5 text-blue-200" />
              <span className="text-sm font-bold text-white">
                {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </span>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
          {stats.map((s, idx) => {
            const colorClasses = 
              s.color === "blue" ? "bg-blue-50 text-blue-600 group-hover:bg-blue-100" :
              s.color === "emerald" ? "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100" :
              s.color === "violet" ? "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100" :
              s.color === "rose" ? "bg-rose-50 text-rose-600 group-hover:bg-rose-100" :
              s.color === "amber" ? "bg-amber-50 text-amber-600 group-hover:bg-amber-100" :
              "bg-cyan-50 text-cyan-600 group-hover:bg-cyan-100";
              
            return (
              <div key={idx} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group">
                <div className={`w-12 h-12 rounded-2xl ${colorClasses} flex items-center justify-center shadow-inner mb-4 transition-colors`}>
                  {s.icon}
                </div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-1">{s.title}</p>
                <h3 className="text-3xl font-extrabold text-[#1E3A5F]">{s.value}</h3>
              </div>
            );
          })}
        </div>

        {/* Main Content Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column (Charts & Appointments) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Charts Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 relative overflow-hidden group hover:shadow-md transition-shadow">
                <h3 className="text-base font-extrabold text-[#1E3A5F] flex items-center gap-2 mb-6">
                  <TrendingUp className="w-5 h-5 text-blue-500" /> Monthly Growth
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData}>
                      <defs>
                        <linearGradient id="colorAppts" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                      <ReTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      <Area type="monotone" dataKey="appointments" stroke="#3B82F6" fillOpacity={1} fill="url(#colorAppts)" strokeWidth={3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 relative overflow-hidden group hover:shadow-md transition-shadow">
                <h3 className="text-base font-extrabold text-[#1E3A5F] flex items-center gap-2 mb-6">
                  <Stethoscope className="w-5 h-5 text-blue-500" /> Doctors by Department
                </h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={deptData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                        {deptData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ReTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {deptData.slice(0, 4).map((d, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full shadow-sm" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-[11px] font-bold text-slate-600 truncate">{d.name} ({d.value})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Appointments Table */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#1E3A5F] flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-blue-500" /> Recent Appointments
                </h2>
                <button 
                  onClick={() => router.push('/admin/appointments')}
                  className="flex items-center gap-1 text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-4 py-2 rounded-xl transition-colors"
                >
                  View All <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50">
                    <tr>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Patient</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Doctor</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Schedule</th>
                      <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Status</th>
                      <th className="px-6 py-4 text-right text-[10px] font-bold uppercase tracking-widest text-slate-400">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {recentAppointments.map((a) => (
                      <tr key={a.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-slate-900">{a.patientName}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-slate-600 flex items-center gap-2">
                            <UserRound className="w-3.5 h-3.5 text-slate-400" /> {a.doctorName}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-slate-700">{a.date}</p>
                          <p className="text-[11px] font-semibold text-slate-400 flex items-center gap-1 mt-0.5"><Clock className="w-3 h-3" /> {a.time}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(a.status)}`}>
                            {a.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button 
                            onClick={() => router.push(`/admin/appointments?id=${a.id}`)}
                            className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors inline-flex items-center justify-center"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column (Patients & Activity) */}
          <div className="space-y-8">
            
            {/* New Patients List */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#1E3A5F] flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-500" /> New Patients
                </h2>
                <button 
                  onClick={() => router.push('/admin/patients')}
                  className="flex items-center gap-1 text-sm font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                  View All <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-3">
                {[...data.patients].reverse().slice(0, 4).map((p) => (
                  <div key={p.id} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center text-emerald-700 font-extrabold shadow-sm border border-emerald-200/50">
                      {(p.name || "U").substring(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{p.name}</p>
                      <p className="text-xs font-semibold text-slate-500 truncate mt-0.5">{p.email || "No email provided"}</p>
                    </div>
                    <button 
                      onClick={() => router.push(`/admin/patients?id=${p.id}`)}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Feed */}
            <div className="bg-slate-900 rounded-3xl p-6 shadow-xl relative overflow-hidden border border-slate-800">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl"></div>
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2 mb-6 relative z-10">
                <Activity className="w-5 h-5 text-blue-400" /> Live Activity Feed
              </h2>
              <div className="space-y-6 relative z-10">
                {recentActivity.length === 0 ? (
                  <p className="text-slate-400 text-sm font-medium">No recent activity.</p>
                ) : (
                  recentActivity.map((act, i) => (
                    <div key={i} className="relative pl-6 border-l border-slate-700/50 last:border-transparent pb-6 last:pb-0">
                      <div className={`absolute -left-[5px] top-0.5 w-2.5 h-2.5 rounded-full ${act.type === 'Appointment' ? 'bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.6)]' : 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]'}`}></div>
                      <p className={`text-[10px] font-extrabold uppercase tracking-widest mb-1.5 ${act.type === 'Appointment' ? 'text-blue-400' : 'text-emerald-400'}`}>
                        {act.type}
                      </p>
                      <p className="text-sm font-medium text-slate-200 leading-snug">{act.msg}</p>
                      <p className="text-xs font-semibold text-slate-500 mt-2 flex items-center gap-1.5">
                        <Clock className="w-3 h-3" /> {act.time}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Physician Network Summary */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
               <h2 className="text-lg font-extrabold text-[#1E3A5F] flex items-center gap-2 mb-6">
                <UserRound className="w-5 h-5 text-blue-500" /> Physician Network
              </h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-blue-50/50 border border-blue-100 group hover:bg-blue-50 transition-colors">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-blue-500 mb-1">Active Doctors</p>
                    <p className="text-2xl font-black text-blue-900">{data.doctors.length}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                    <Activity className="w-6 h-6" />
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 group hover:bg-emerald-50 transition-colors">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-500 mb-1">Total Specialties</p>
                    <p className="text-2xl font-black text-emerald-900">{deptData.length}</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
