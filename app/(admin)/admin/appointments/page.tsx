"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Filter,
  Calendar,
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Edit,
  Trash2,
  ChevronRight,
  Loader2,
  CalendarDays,
  UserCircle,
  FileText,
  X,
  Stethoscope,
  Phone,
  Mail,
  User,
  MoreVertical
} from "lucide-react";
import { getAllAppointments, updateAppointmentStatus, deleteAppointment } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function AppointmentsAdminPage() {
  const router = useRouter();
  
  // Data State
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [doctorFilter, setDoctorFilter] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("");

  // Modal State
  const [selectedAppointment, setSelectedAppointment] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  
  // Calendar Helpers
  const [currentMonth, setCurrentMonth] = useState(new Date());
  
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };
  
  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const data = await getAllAppointments();
      // Sort by newest first
      const sorted = (data || []).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setAppointments(sorted);
    } catch (error) {
      console.error("Failed to fetch appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewAppointment = (appointment: any) => {
    setSelectedAppointment(appointment);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedAppointment(null), 300);
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      setIsUpdating(true);
      await updateAppointmentStatus(id, newStatus);
      await fetchAppointments();
      if (selectedAppointment && selectedAppointment.id === id) {
        setSelectedAppointment({ ...selectedAppointment, status: newStatus });
      }
    } catch (error) {
      console.error("Failed to update status", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this appointment?")) {
      try {
        await deleteAppointment(id);
        await fetchAppointments();
      } catch (error) {
        console.error("Failed to delete", error);
      }
    }
  };

  const handleViewPrescription = (appointmentId: string) => {
    router.push(`/admin/prescriptions?appointmentId=${appointmentId}`);
  };

  // Process data for the table
  const filteredAppointments = useMemo(() => {
    return appointments.filter(apt => {
      const matchesSearch = 
        apt.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
        apt.doctorName?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter ? apt.status === statusFilter : true;
      const matchesDate = dateFilter ? apt.date === dateFilter : true;
      const matchesDoctor = doctorFilter ? apt.doctorName === doctorFilter : true;
      const matchesSpecialty = specialtyFilter ? apt.doctorSpecialty === specialtyFilter : true;
      
      return matchesSearch && matchesStatus && matchesDate && matchesDoctor && matchesSpecialty;
    });
  }, [appointments, searchTerm, statusFilter, dateFilter, doctorFilter, specialtyFilter]);

  // Extract unique doctors and specialties for dropdowns
  const uniqueDoctors = [...new Set(appointments.map(a => a.doctorName).filter(Boolean))];
  const uniqueSpecialties = [...new Set(appointments.map(a => a.doctorSpecialty).filter(Boolean))];

  // Stats calculation
  const stats = useMemo(() => {
    return {
      total: appointments.length,
      pending: appointments.filter(a => a.status === 'Pending').length,
      accepted: appointments.filter(a => a.status === 'Accepted').length,
      completed: appointments.filter(a => a.status === 'Completed').length,
      cancelled: appointments.filter(a => a.status === 'Cancelled').length,
    };
  }, [appointments]);

  // Recent Activity Data
  const recentActivity = useMemo(() => {
    return [...appointments]
      .sort((a, b) => {
        const timeA = new Date(a.updatedAt || a.createdAt || a.date).getTime();
        const timeB = new Date(b.updatedAt || b.createdAt || b.date).getTime();
        return timeB - timeA;
      })
      .slice(0, 4);
  }, [appointments]);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
          <p className="text-slate-500 font-medium animate-pulse">Loading appointments...</p>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Completed': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Accepted': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Pending': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getStatusIconColor = (status: string) => {
    switch(status) {
      case 'Completed': return 'bg-emerald-500';
      case 'Accepted': return 'bg-blue-500';
      case 'Pending': return 'bg-amber-500';
      case 'Cancelled': return 'bg-red-500';
      default: return 'bg-slate-500';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 w-full font-sans">
      <div className="max-w-[1600px] mx-auto space-y-8">
        
        {/* 1. Page Header - Premium Glass UI */}
        <div className="relative overflow-hidden bg-[#1E3A5F] shadow-lg shadow-blue-900/20 rounded-3xl p-6 md:p-8">
          <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">Appointments</h1>
              <p className="text-blue-100 font-medium">Schedule, manage, and track patient consultations and follow-ups.</p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setViewMode(viewMode === "list" ? "calendar" : "list")}
                className="group inline-flex items-center justify-center rounded-xl bg-white/10 backdrop-blur-md px-5 py-3 text-sm font-bold text-white shadow-sm border border-white/20 hover:bg-white hover:text-[#1E3A5F] transition-all focus:outline-none"
              >
                {viewMode === "list" ? (
                  <>
                    <CalendarDays className="w-4 h-4 mr-2" />
                    Calendar View
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 mr-2" />
                    List View
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 2. Appointment Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
          {[
            { label: "Total", value: stats.total, icon: Calendar, gradient: "from-slate-500 to-slate-600", light: "bg-slate-50" },
            { label: "Pending", value: stats.pending, icon: Clock, gradient: "from-amber-400 to-orange-500", light: "bg-amber-50" },
            { label: "Accepted", value: stats.accepted, icon: Activity, gradient: "from-blue-500 to-indigo-500", light: "bg-blue-50" },
            { label: "Completed", value: stats.completed, icon: CheckCircle2, gradient: "from-emerald-500 to-teal-500", light: "bg-emerald-50" },
            { label: "Cancelled", value: stats.cancelled, icon: XCircle, gradient: "from-red-500 to-rose-500", light: "bg-red-50" },
          ].map((stat, idx) => (
            <div key={idx} className="bg-white rounded-3xl border border-slate-100 p-5 shadow-[0_2px_20px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 group">
              <div className="flex flex-col items-center text-center justify-center space-y-3">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white bg-gradient-to-br ${stat.gradient} shadow-md group-hover:scale-110 transition-transform`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-3xl font-extrabold text-slate-900">{stat.value}</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          
          {/* Left Column: Table */}
          <div className="xl:col-span-3 space-y-6">
            
            <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_20px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col relative">
              
              {/* 5. Search & Filters */}
              <div className="p-6 border-b border-slate-100 bg-white z-10 space-y-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1 group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Search className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search patient or doctor name..."
                      className="block w-full pl-11 pr-4 py-3 border border-slate-200 rounded-2xl leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white text-sm font-medium transition-all shadow-sm"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-4">
                    <input 
                      type="date" 
                      className="block w-full px-4 py-3 text-sm font-medium border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 rounded-2xl border bg-slate-50 focus:bg-white text-slate-700 shadow-sm transition-all"
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                    />
                    <select 
                      className="block w-full pl-4 pr-10 py-3 text-sm font-medium border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 rounded-2xl border bg-slate-50 focus:bg-white text-slate-700 shadow-sm appearance-none cursor-pointer min-w-[140px]"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="">All Status</option>
                      <option value="Pending">Pending</option>
                      <option value="Accepted">Accepted</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
                
                {/* Secondary Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex items-center gap-2 flex-1">
                    <Filter className="w-4 h-4 text-slate-400 shrink-0" />
                    <select 
                      className="block w-full pl-4 pr-8 py-2.5 text-xs font-medium border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl border bg-transparent text-slate-600 appearance-none cursor-pointer"
                      value={doctorFilter}
                      onChange={(e) => setDoctorFilter(e.target.value)}
                    >
                      <option value="">All Doctors</option>
                      {uniqueDoctors.map(doc => <option key={doc} value={doc}>{doc}</option>)}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 flex-1">
                    <Stethoscope className="w-4 h-4 text-slate-400 shrink-0" />
                    <select 
                      className="block w-full pl-4 pr-8 py-2.5 text-xs font-medium border-slate-200 focus:outline-none focus:border-indigo-500 rounded-xl border bg-transparent text-slate-600 appearance-none cursor-pointer"
                      value={specialtyFilter}
                      onChange={(e) => setSpecialtyFilter(e.target.value)}
                    >
                      <option value="">All Specialties</option>
                      {uniqueSpecialties.map(spec => <option key={spec} value={spec}>{spec}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {viewMode === "list" ? (
                <>
                  {/* 3. Appointment Table */}
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                      <thead className="bg-slate-50/50">
                        <tr>
                          <th scope="col" className="px-6 py-5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Patient</th>
                          <th scope="col" className="px-6 py-5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Doctor & Dept</th>
                          <th scope="col" className="px-6 py-5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Schedule</th>
                          <th scope="col" className="px-6 py-5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                          <th scope="col" className="px-6 py-5 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                          <th scope="col" className="px-6 py-5 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-50">
                        {filteredAppointments.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                              <div className="flex flex-col items-center justify-center">
                                <CalendarDays className="w-12 h-12 text-slate-300 mb-3" />
                                <p className="text-lg font-medium text-slate-900">No appointments found</p>
                                <p className="text-sm">Try adjusting your filters or search term.</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          filteredAppointments.map((apt) => (
                            <tr key={apt.id} className="hover:bg-indigo-50/30 transition-colors group">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex flex-col">
                                  <span className="text-sm font-bold text-slate-900">{apt.patientName}</span>
                                  <span className="text-xs font-medium text-slate-500 mt-0.5">ID: {apt.id}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex flex-col">
                                  <span className="text-sm font-bold text-slate-900">{apt.doctorName}</span>
                                  <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md inline-flex w-fit mt-1 border border-indigo-100">{apt.doctorSpecialty || "General"}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex flex-col">
                                  <span className="text-sm font-bold text-slate-700 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-slate-400" /> {apt.date}</span>
                                  <span className="text-xs font-medium text-slate-500 flex items-center gap-1.5 mt-1"><Clock className="w-3.5 h-3.5 text-slate-400" /> {apt.time}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className="text-sm font-medium text-slate-700">{apt.appointmentType || "Normal"}</span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(apt.status)}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${getStatusIconColor(apt.status)} mr-2 ${apt.status === 'Pending' ? 'animate-pulse' : ''}`}></span>
                                  {apt.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                {/* 4. Actions Column */}
                                <div className="flex items-center justify-end gap-1 opacity-100 transition-opacity">
                                  <button 
                                    onClick={() => handleViewAppointment(apt)}
                                    className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-xl transition-all shadow-sm border border-transparent hover:border-indigo-200"
                                    title="View Details"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  {(apt.status === 'Pending' || apt.status === 'Accepted') && (
                                    <button 
                                      onClick={() => handleStatusUpdate(apt.id, 'Cancelled')}
                                      className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 hover:border-amber-200 rounded-xl transition-all shadow-sm border border-transparent"
                                      title="Cancel Appointment"
                                    >
                                      <XCircle className="w-4 h-4" />
                                    </button>
                                  )}
                                  <button 
                                    onClick={() => handleDelete(apt.id)}
                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 hover:border-red-200 rounded-xl transition-all shadow-sm border border-transparent"
                                    title="Delete Appointment"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  
                  <div className="p-5 border-t border-slate-100 bg-white flex flex-col sm:flex-row items-center justify-between text-sm text-slate-500 font-medium">
                    <span>Showing <span className="font-bold text-slate-900">{filteredAppointments.length}</span> appointments</span>
                    <div className="flex gap-2 mt-4 sm:mt-0">
                      <button className="px-4 py-2 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50 transition-all font-semibold text-slate-700 shadow-sm">Prev</button>
                      <button className="px-4 py-2 border border-indigo-200 rounded-xl bg-indigo-50 text-indigo-700 font-bold shadow-sm">1</button>
                      <button className="px-4 py-2 border border-slate-200 rounded-xl bg-white hover:bg-slate-50 hover:border-slate-300 transition-all font-semibold text-slate-700 shadow-sm">Next</button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-6 bg-white animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-extrabold text-[#1E3A5F]">
                      {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </h2>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
                        className="px-4 py-2 font-bold text-sm bg-white text-[#1E3A5F] border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm hidden sm:block"
                      >
                        Prev
                      </button>
                      <button 
                        onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
                        className="p-2 font-bold text-sm bg-white text-[#1E3A5F] border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm sm:hidden"
                      >
                        &lt;
                      </button>
                      <button 
                        onClick={() => setCurrentMonth(new Date())}
                        className="px-4 py-2 font-bold text-sm bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all shadow-sm"
                      >
                        Today
                      </button>
                      <button 
                        onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
                        className="px-4 py-2 font-bold text-sm bg-white text-[#1E3A5F] border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm hidden sm:block"
                      >
                        Next
                      </button>
                      <button 
                        onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
                        className="p-2 font-bold text-sm bg-white text-[#1E3A5F] border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm sm:hidden"
                      >
                        &gt;
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="bg-slate-50 py-3 text-center text-xs font-bold text-slate-500 uppercase tracking-widest">
                        {day.substring(0, 3)}
                      </div>
                    ))}
                    {Array.from({ length: getFirstDayOfMonth(currentMonth) }).map((_, idx) => (
                      <div key={`empty-${idx}`} className="bg-white min-h-[80px] sm:min-h-[120px] p-1 sm:p-2 opacity-50"></div>
                    ))}
                    {Array.from({ length: getDaysInMonth(currentMonth) }).map((_, idx) => {
                      const day = idx + 1;
                      const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                      const dayAppointments = filteredAppointments.filter(a => a.date === dateStr);
                      const isToday = new Date().toISOString().split('T')[0] === dateStr;
                      
                      return (
                        <div key={day} className={`bg-white min-h-[80px] sm:min-h-[120px] p-1 sm:p-2 transition-colors hover:bg-slate-50 ${isToday ? 'bg-blue-50/30' : ''}`}>
                          <div className="flex justify-between items-start mb-2">
                            <span className={`w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full text-xs sm:text-sm font-bold ${isToday ? 'bg-[#1E3A5F] text-white' : 'text-slate-700'}`}>
                              {day}
                            </span>
                            {dayAppointments.length > 0 && (
                              <span className="text-[9px] sm:text-[10px] font-bold text-blue-600 bg-blue-100 px-1 sm:px-1.5 py-0.5 rounded-md">
                                {dayAppointments.length}
                              </span>
                            )}
                          </div>
                          <div className="space-y-1 overflow-y-auto max-h-[60px] sm:max-h-[80px] no-scrollbar">
                            {dayAppointments.map(apt => (
                              <div 
                                key={apt.id} 
                                onClick={() => handleViewAppointment(apt)}
                                className={`text-[9px] sm:text-[10px] font-bold p-1 sm:p-1.5 rounded-lg truncate cursor-pointer transition-transform hover:scale-105 shadow-sm border ${
                                  apt.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                  apt.status === 'Accepted' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                  apt.status === 'Cancelled' ? 'bg-red-50 text-red-700 border-red-200' :
                                  'bg-amber-50 text-amber-700 border-amber-200'
                                }`}
                              >
                                {apt.time} - {apt.patientName}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Sidebar */}
          <div className="xl:col-span-1 space-y-6">

            {/* 8. Recent Activity Stream */}
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 print:hidden">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-[#1E3A5F]">Recent Activity</h3>
              </div>
              
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-blue-200 before:via-slate-200 before:to-transparent">
                {recentActivity.map((apt, idx) => (
                  <div key={idx} className="relative flex items-start gap-4 group">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-blue-100 text-blue-600 shadow-sm shrink-0 z-10 group-hover:scale-110 transition-transform">
                      {apt.status === 'Completed' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : 
                       apt.status === 'Cancelled' ? <XCircle className="w-4 h-4 text-red-600" /> : 
                       <CalendarDays className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 group-hover:border-blue-100 group-hover:bg-blue-50/30 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-blue-600">{apt.date}</span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${getStatusColor(apt.status)}`}>{apt.status}</span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900">{apt.patientName}</div>
                      <div className="text-xs font-medium text-slate-500 mt-1">with {apt.doctorName}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* 6. Appointment Details Modal */}
      {isModalOpen && selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300" 
            onClick={closeModal}
          ></div>
          
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 slide-in-from-bottom-10 duration-300 border border-white/20">
            
            {/* Modal Header */}
            <div className="relative overflow-hidden bg-white border-b border-slate-100 p-6 md:p-8">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-5">
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-blue-100 flex items-center justify-center border border-indigo-200 shadow-sm text-indigo-600">
                    <CalendarDays className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h2 className="text-2xl font-extrabold text-slate-900">Appointment Details</h2>
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border ${getStatusColor(selectedAppointment.status)}`}>
                        {selectedAppointment.status}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-500">ID: {selectedAppointment.id} • Last Updated: {new Date(selectedAppointment.updatedAt || Date.now()).toLocaleDateString()}</p>
                  </div>
                </div>
                <button 
                  onClick={closeModal}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 md:p-8 overflow-y-auto bg-slate-50/50 flex-1 relative">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Patient & Doctor Info */}
                <div className="space-y-6">
                  {/* Patient Info */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <User className="w-4 h-4" /> Patient Information
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-semibold text-slate-500 mb-1">Full Name</p>
                        <p className="font-bold text-slate-900 text-lg">{selectedAppointment.patientName}</p>
                      </div>
                      <div className="flex items-center gap-6">
                        <div>
                          <p className="text-xs font-semibold text-slate-500 mb-1">Email</p>
                          <p className="font-semibold text-slate-700 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> {selectedAppointment.patientEmail || "N/A"}</p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-500 mb-1">Phone</p>
                          <p className="font-semibold text-slate-700 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-400" /> {selectedAppointment.phone || "N/A"}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Doctor Info */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Stethoscope className="w-4 h-4" /> Doctor Information
                    </h3>
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
                        <UserCircle className="w-6 h-6 text-slate-400" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-lg">{selectedAppointment.doctorName}</p>
                        <p className="text-sm font-semibold text-indigo-600">{selectedAppointment.doctorSpecialty}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Appointment Info & Actions */}
                <div className="space-y-6">
                  {/* Timing & Reason */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Clock className="w-4 h-4" /> Appointment Details
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <p className="text-xs font-semibold text-slate-500 mb-1">Date</p>
                        <p className="font-bold text-slate-900">{selectedAppointment.date}</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <p className="text-xs font-semibold text-slate-500 mb-1">Time</p>
                        <p className="font-bold text-slate-900">{selectedAppointment.time}</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 col-span-2">
                        <p className="text-xs font-semibold text-slate-500 mb-1">Appointment Type</p>
                        <p className="font-bold text-slate-900">{selectedAppointment.appointmentType || "Normal Consultation"}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-2">Reason for Visit</p>
                      <div className="bg-orange-50/50 p-4 rounded-2xl border border-orange-100">
                        <p className="text-sm text-slate-800 font-medium leading-relaxed">{selectedAppointment.reason || "No reason specified."}</p>
                      </div>
                    </div>
                  </div>

                  {/* 7. Status Management */}
                  <div className="bg-indigo-50/50 p-6 rounded-3xl border border-indigo-100 shadow-sm">
                    <h3 className="text-sm font-bold text-indigo-800 uppercase tracking-widest mb-4">Manage Status</h3>
                    
                    <div className="flex flex-wrap gap-3">
                      {selectedAppointment.status === 'Pending' && (
                        <button 
                          onClick={() => handleStatusUpdate(selectedAppointment.id, 'Accepted')}
                          disabled={isUpdating}
                          className="flex-1 min-w-[140px] px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                          Accept Appointment
                        </button>
                      )}
                      
                      {selectedAppointment.status === 'Accepted' && (
                        <button 
                          onClick={() => handleStatusUpdate(selectedAppointment.id, 'Completed')}
                          disabled={isUpdating}
                          className="flex-1 min-w-[140px] px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                          Mark Completed
                        </button>
                      )}
                      
                      {(selectedAppointment.status === 'Pending' || selectedAppointment.status === 'Accepted') && (
                        <button 
                          onClick={() => handleStatusUpdate(selectedAppointment.id, 'Cancelled')}
                          disabled={isUpdating}
                          className="flex-1 min-w-[140px] px-4 py-3 bg-white border border-red-200 text-red-600 hover:bg-red-50 text-sm font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          Cancel Appointment
                        </button>
                      )}

                      {/* 9. View Prescription Button */}
                      {(selectedAppointment.status === 'Completed') && (
                        <button 
                          onClick={() => handleViewPrescription(selectedAppointment.id)}
                          className="w-full px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                        >
                          <FileText className="w-4 h-4" />
                          View Prescription
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
