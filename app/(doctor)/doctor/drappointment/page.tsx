"use client";

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/context/authContext";
import { useRouter } from "next/navigation";
import { getAppointmentsByDoctor, updateAppointmentStatus, getUserById} from "@/lib/api";
import { Search, Calendar, Clock, Phone, CheckCircle, XCircle, Eye, FileText, X, Users} from "lucide-react";

type AppointmentStatus = "Pending" | "Completed" | "Cancelled" | "Accepted" | "Rejected";

export default function DoctorAppointmentsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // States for Features
  const [filter, setFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAppt, setSelectedAppt] = useState<any | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  
  // Reject form states
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectNote, setRejectNote] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState("");

  const itemsPerPage = 10;

  const todayStr = new Date().toISOString().split("T")[0];

  useEffect(() => {
    fetchData();
  }, [user]);

  const fetchData = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const data = await getAppointmentsByDoctor(user.id);
      setAppointments(data);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  // ── LOGIC: FILTER & SEARCH ──
  const filteredData = useMemo(() => {
    return appointments.filter((appt) => {
      const matchesSearch = 
        appt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        appt.phone?.includes(searchQuery);
      
      const matchesFilter = 
        filter === "all" ? true :
        filter === "today" ? appt.date === todayStr :
        filter === "upcoming" ? (appt.date > todayStr && !["Cancelled", "Rejected", "Completed"].includes(appt.status)) :
        appt.status?.toLowerCase() === filter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [appointments, searchQuery, filter, todayStr]);

  // ── LOGIC: PAGINATION ──
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // ── ACTIONS ──
  const handleStatusUpdate = async (id: string | number, status: AppointmentStatus, note?: string, reschedule?: string) => {
    await updateAppointmentStatus(id, status, note);
    fetchData(); // Refresh list
    
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status, rejectionNote: note, rescheduleDate: reschedule } : a));
    
    if (selectedAppt?.id === id) {
      setSelectedAppt((prev: any) => ({ ...prev, status, rejectionNote: note, rescheduleDate: reschedule }));
      setRejectMode(false);
      if (status !== 'Rejected') setIsDrawerOpen(false); 
    }
  };

  const openDrawer = async (appt: any) => {
    // Map original reason data to UI symptom string
    const mappedAppt = { ...appt, symptoms: appt.reason };
    setSelectedAppt(mappedAppt);
    setRejectMode(false);
    setRejectNote("");
    setRescheduleDate("");
    setIsDrawerOpen(true);

    if (appt.patientId) {
      try {
        const patient = await getUserById(appt.patientId);
        if (patient) {
          setSelectedAppt((prev: any) => ({
            ...prev,
            age: patient.age,
            gender: patient.gender,
            patientImage: patient.image || prev?.patientImage
          }));
        }
      } catch (err) {
        console.log("Could not fetch patient info", err);
      }
    }
  };

  const handleRejectSubmit = () => {
    if (selectedAppt) {
      handleStatusUpdate(selectedAppt.id, "Rejected", rejectNote, rescheduleDate);
    }
  };

  return (
    <div className="flex w-full h-screen bg-slate-50 overflow-hidden relative">
      {/* ── APPOINTMENT DETAILS SIDE PANEL (RIGHT) ── */}
      {isDrawerOpen && (
        <div className="w-[360px] lg:w-[400px] shrink-0 bg-white border-l border-slate-200 h-full overflow-hidden flex flex-col shadow-[-4px_0_24px_rgba(0,0,0,0.02)] animate-in slide-in-from-right duration-300 z-10 transition-all order-last">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
            <h2 className="text-lg font-black text-slate-800">Appointment Details</h2>
            <button onClick={() => setIsDrawerOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X size={20} className="text-slate-400" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {/* Patient Info */}
            <div className="text-center space-y-3">
              <img 
                src={selectedAppt?.patientImage || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                className="w-24 h-24 rounded-[2rem] object-cover mx-auto ring-4 ring-blue-50"
              />
              <div>
                <h3 className="text-xl font-bold text-slate-800">{selectedAppt?.patientName}</h3>
                <p className="text-sm text-slate-400 font-medium">Patient ID: #PAT-{selectedAppt?.id}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <DetailBox label="Age" value={selectedAppt?.age || "N/A"} />
              <DetailBox label="Gender" value={selectedAppt?.gender || "N/A"} />
              <DetailBox label="Date" value={selectedAppt?.date || "N/A"} />
              <DetailBox label="Time" value={selectedAppt?.time || "N/A"} />
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Symptoms / Notes</p>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 italic text-slate-600 text-sm leading-relaxed">
                {selectedAppt?.symptoms ? selectedAppt.symptoms : "N/A"}
              </div>
            </div>

            {/* Actions based on Status */}
            <div className="pt-4 space-y-3">
              {/* CANCELLED Note */}
              {selectedAppt?.status === "Cancelled" && (
                 <div className="p-4 bg-slate-100 border border-slate-200 rounded-2xl mb-4 text-center">
                    <p className="text-sm font-bold text-slate-500">Appointment was cancelled by patient.</p>
                 </div>
              )}

              {/* REJECTED Note */}
              {selectedAppt?.status === "Rejected" && (
                 <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl mb-4">
                    <h4 className="text-xs font-black uppercase text-rose-400 tracking-wider mb-1">Reason for Rejection</h4>
                    <p className="text-sm font-semibold text-rose-700">{selectedAppt?.rejectionNote || "Unable to accommodate appointment."}</p>
                 </div>
              )}

              {/* REJECT MODE FORM */}
              {rejectMode ? (
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4 shadow-sm animate-in slide-in-from-bottom-2">
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Reason / Note to Patient</label>
                    <textarea 
                      value={rejectNote}
                      onChange={(e) => setRejectNote(e.target.value)}
                      placeholder="I am sorry, I have an emergency at that time..."
                      className="mt-1 w-full p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-rose-500 outline-none resize-none"
                      rows={3}
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                     <button onClick={handleRejectSubmit} className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold text-sm">Confirm</button>
                     <button onClick={() => setRejectMode(false)} className="py-2 px-4 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl font-bold text-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  {selectedAppt?.status === "Pending" && (
                     <div className="grid grid-cols-2 gap-3">
                        <button onClick={() => handleStatusUpdate(selectedAppt.id, "Accepted")} className="flex items-center justify-center gap-2 py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-200 transition-transform active:scale-95"><CheckCircle size={18}/> Accept</button>
                        <button onClick={() => setRejectMode(true)} className="flex items-center justify-center gap-2 py-3 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl font-bold text-sm transition-transform active:scale-95"><XCircle size={18}/> Reject</button>
                     </div>
                  )}

                  {selectedAppt?.status === "Accepted" && (
                    <button onClick={() => router.push(`/doctor/prescription/${selectedAppt.id}`)} className="w-full flex items-center justify-center gap-2 py-3 bg-[#1E3A5F] hover:bg-[#162d4a] text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-blue-900/20 active:scale-95">
                      <FileText size={18}/> Add Prescription
                    </button>
                  )}
                  
                  {selectedAppt?.status === "Completed" && (
                    <div className="p-4 bg-emerald-50 rounded-2xl flex items-center gap-3 text-emerald-700 font-bold border border-emerald-100">
                       <CheckCircle size={20} className="text-emerald-500" /> Consult Completed
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── MAIN CONTENT ── */}
      <div className="flex-1 h-screen overflow-y-auto p-4 md:p-8 transition-all duration-300 relative bg-slate-50 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="max-w-7xl mx-auto space-y-6">
        
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tight">Appointment Manager</h1>
            <p className="text-slate-500 text-sm">Manage, filter and update patient schedules</p>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="relative flex-1 md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search patient or phone..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-[#1E3A5F] outline-none transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
             </div>
          </div>
        </div>

        {/* QUICK STATS CARDS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickStat title="Total" value={appointments.length} icon={<Users size={20}/>} color="blue" />
          <QuickStat title="Today" value={appointments.filter(a => a.date === todayStr).length} icon={<Calendar size={20}/>} color="violet" />
          <QuickStat title="Pending" value={appointments.filter(a => a.status === "Pending").length} icon={<Clock size={20}/>} color="amber" />
          <QuickStat title="Completed" value={appointments.filter(a => a.status === "Completed").length} icon={<CheckCircle size={20}/>} color="green" />
        </div>

        {/* FILTERS BAR */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {["all", "today", "upcoming", "Pending", "Accepted", "Completed", "Rejected", "Cancelled"].map((f) => (
            <button
              key={f}
              onClick={() => {setFilter(f); setCurrentPage(1);}}
              className={`px-5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                filter === f 
                ? "bg-[#1E3A5F] text-white shadow-lg shadow-blue-900/20" 
                : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* APPOINTMENT LIST TABLE-LIKE VIEW */}
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Patient</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Schedule</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest">Status</th>
                  <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {paginatedData.map((appt) => (
                  <tr key={appt.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img 
                          src={appt.patientImage || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100"
                        />
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{appt.patientName}</p>
                          <p className="text-[11px] text-slate-400 flex items-center gap-1"><Phone size={10}/> {appt.phone || "No phone"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-slate-700">{appt.date}</p>
                      <p className="text-xs text-slate-400">{appt.time}</p>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={appt.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {appt.status === "Pending" && (
                          <>
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleStatusUpdate(appt.id, "Accepted"); }}
                              className="px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all flex items-center gap-1.5 text-xs font-bold"
                            >
                              <CheckCircle size={14} /> Accept
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); openDrawer(appt); setRejectMode(true); }}
                              className="px-3 py-1.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-600 hover:text-white transition-all flex items-center gap-1.5 text-xs font-bold"
                            >
                              <XCircle size={14} /> Reject
                            </button>
                          </>
                        )}
                        {appt.status === "Accepted" && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); router.push(`/doctor/prescription/${appt.id}`); }}
                              className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all flex items-center gap-1.5 text-xs font-bold shadow-sm"
                            >
                              <FileText size={14} /> Prescribe
                            </button>
                        )}
                        <button 
                          onClick={(e) => { e.stopPropagation(); openDrawer(appt); }}
                          className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-[#1E3A5F] hover:text-white transition-all"
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* EMPTY STATE */}
          {paginatedData.length === 0 && (
            <div className="py-20 text-center">
              <div className="bg-slate-50 w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-4">
                <Search className="text-slate-300" />
              </div>
              <p className="text-slate-500 font-bold">No appointments found</p>
              <p className="text-slate-400 text-sm">Try adjusting your filters or search query</p>
            </div>
          )}

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
              <p className="text-xs text-slate-500 font-medium">Page {currentPage} of {totalPages}</p>
              <div className="flex gap-2">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                  className="px-4 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold disabled:opacity-50"
                >
                  Prev
                </button>
                <button 
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                  className="px-4 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-bold disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}

// ── COMPONENT: SUB-COMPONENTS ──

function QuickStat({ title, value, icon, color }: any) {
  const colors: any = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    violet: "bg-violet-50 text-violet-600 border-violet-100",
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    green: "bg-emerald-50 text-emerald-600 border-emerald-100",
  }
  return (
    <div className="bg-white p-5 rounded-3xl border border-slate-200 flex items-center gap-4 group hover:border-[#1E3A5F] transition-all">
      <div className={`p-3 rounded-2xl transition-colors ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{title}</p>
        <h3 className="text-xl font-black text-slate-800 leading-none mt-1">{value}</h3>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: any = {
    Pending: "bg-amber-50 text-amber-600 border border-amber-200",
    Accepted: "bg-blue-50 text-blue-600 border border-blue-200",
    Completed: "bg-emerald-50 text-emerald-600 border border-emerald-200",
    Cancelled: "bg-slate-100 text-slate-500 border border-slate-200",
    Rejected: "bg-rose-50 text-rose-600 border border-rose-200",
  };
  return (
    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${styles[status] || "bg-slate-100 text-slate-500"}`}>
      {status || "Unknown"}
    </span>
  );
}

function DetailBox({ label, value }: { label: string, value: string }) {
  return (
    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
      <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">{label}</p>
      <p className="text-sm font-bold text-slate-700">{value}</p>
    </div>
  )
}