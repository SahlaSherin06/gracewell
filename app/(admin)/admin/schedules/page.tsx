"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  CalendarDays,
  Clock,
  User,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Loader2,
  Calendar,
  Filter,
  Search,
  ChevronRight,
  ChevronLeft,
  UserCircle,
  X
} from "lucide-react";
import { getAllDoctors, updateDoctor } from "@/lib/api";
import { toast } from "react-toastify";

export default function AdminSchedulePage() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateLeaves, setSelectedDateLeaves] = useState<any[] | null>(null);

  // Calendar Helpers
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();
  
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const formatDateStr = (d: Date) => {
    return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const data = await getAllDoctors();
      setDoctors(data || []);
    } catch (error) {
      console.error("Failed to fetch doctors:", error);
    } finally {
      setLoading(false);
    }
  };

  // Extract all leave requests from all doctors
  const leaveRequests = useMemo(() => {
    let requests: any[] = [];
    doctors.forEach(doc => {
      if (doc.scheduleConfig && doc.scheduleConfig.holidays) {
        doc.scheduleConfig.holidays.forEach((hol: any) => {
          requests.push({
            doctorId: doc.id,
            doctorName: doc.name,
            doctorSpecialty: doc.specialty,
            image: doc.image,
            holidayId: hol.id,
            date: hol.date,
            reason: hol.reason,
            duration: hol.duration || 'Full Day',
            status: hol.status || 'approved' // default to approved for old records
          });
        });
      }
    });
    
    // Sort so pending ones are at the top, then by date newest first
    return requests.sort((a, b) => {
      if (a.status === 'pending' && b.status !== 'pending') return -1;
      if (a.status !== 'pending' && b.status === 'pending') return 1;
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [doctors]);

  const filteredRequests = useMemo(() => {
    return leaveRequests.filter(req => {
      const matchesSearch = req.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            req.reason.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [leaveRequests, searchTerm, statusFilter]);

  const handleUpdateStatus = async (doctorId: string, holidayId: number, newStatus: string) => {
    try {
      // Find the doctor
      const doctor = doctors.find(d => String(d.id) === String(doctorId));
      if (!doctor || !doctor.scheduleConfig) return;

      // Update the specific holiday
      const updatedHolidays = doctor.scheduleConfig.holidays.map((hol: any) => {
        if (String(hol.id) === String(holidayId)) {
          return { ...hol, status: newStatus };
        }
        return hol;
      });

      // Optimistic UI update
      setDoctors(prev => prev.map(d => {
        if (String(d.id) === String(doctorId)) {
          return {
            ...d,
            scheduleConfig: {
              ...d.scheduleConfig,
              holidays: updatedHolidays
            }
          };
        }
        return d;
      }));

      // API Call
      await updateDoctor(doctorId, {
        scheduleConfig: {
          ...doctor.scheduleConfig,
          holidays: updatedHolidays
        }
      });
      
      toast.success(`Leave request ${newStatus} successfully!`);
    } catch (error) {
      console.error("Failed to update leave request:", error);
      toast.error("Failed to update leave request");
      fetchDoctors(); // revert on failure
    }
  };

  const stats = useMemo(() => {
    return {
      totalDoctors: doctors.length,
      pendingRequests: leaveRequests.filter(r => r.status === 'pending').length,
      approvedLeaves: leaveRequests.filter(r => r.status === 'approved').length,
      todayLeaves: leaveRequests.filter(r => r.date === new Date().toISOString().split('T')[0] && r.status === 'approved').length,
    };
  }, [doctors, leaveRequests]);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-orange-600 animate-spin" />
          <p className="text-slate-500 font-medium animate-pulse">Loading schedule data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 flex-1 min-w-0 font-sans">
      <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-500">
        
        {/* Page Header - Premium Solid Blue UI */}
        <div className="relative overflow-hidden bg-[#1E3A5F] shadow-lg rounded-3xl p-6 md:p-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-sky-400/20 rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/3"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/20 border border-blue-400/30 text-blue-100 text-xs font-bold uppercase tracking-widest mb-4">
                <CalendarDays className="w-4 h-4" /> Schedule Management
              </div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-2">Doctor Schedules & Leaves</h1>
              <p className="text-blue-100 font-medium">Manage doctor availability, approve leave requests, and oversee hospital capacity.</p>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] transition-transform hover:-translate-y-1">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border bg-blue-50 text-blue-600 border-blue-100">
              <User size={20} />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Total Doctors</p>
            <p className="mt-1 text-3xl font-extrabold text-[#1E3A5F]">{stats.totalDoctors}</p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] transition-transform hover:-translate-y-1">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border bg-orange-50 text-orange-600 border-orange-100">
              <AlertCircle size={20} />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Pending Leaves</p>
            <p className={`mt-1 text-3xl font-extrabold ${stats.pendingRequests > 0 ? 'text-orange-600' : 'text-[#1E3A5F]'}`}>
              {stats.pendingRequests}
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] transition-transform hover:-translate-y-1">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border bg-emerald-50 text-emerald-600 border-emerald-100">
              <CheckCircle2 size={20} />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">Total Approved</p>
            <p className="mt-1 text-3xl font-extrabold text-[#1E3A5F]">{stats.approvedLeaves}</p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] transition-transform hover:-translate-y-1">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border bg-rose-50 text-rose-600 border-rose-100">
              <Calendar size={20} />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">On Leave Today</p>
            <p className="mt-1 text-3xl font-extrabold text-[#1E3A5F]">{stats.todayLeaves}</p>
          </div>
        </div>

        {/* Calendar View */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] w-full min-w-0">
           <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
              <h2 className="text-xl font-bold text-[#1E3A5F] flex items-center gap-2"><CalendarDays className="w-5 h-5 text-blue-500" /> Calendar View</h2>
              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
                 <button onClick={prevMonth} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors"><ChevronLeft size={20} className="text-slate-600" /></button>
                 <span className="font-bold text-slate-800 flex-1 text-center sm:w-32 sm:flex-none">{monthNames[month]} {year}</span>
                 <button onClick={nextMonth} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors"><ChevronRight size={20} className="text-slate-600" /></button>
              </div>
           </div>

           <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2 w-full min-w-0">
              {dayNames.map(day => (
                 <div key={day} className="text-center text-[9px] sm:text-[10px] font-black uppercase text-slate-400 tracking-widest py-2">
                    {day.substring(0, 3)}
                 </div>
              ))}
           </div>
           <div className="grid grid-cols-7 gap-1 sm:gap-2 w-full min-w-0">
              {Array.from({ length: firstDay }).map((_, i) => (
                 <div key={`empty-${i}`} className="h-10 sm:h-12 bg-slate-50/50 rounded-xl" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                 const dateNum = i + 1;
                 const cellDate = new Date(year, month, dateNum);
                 const cellDateStr = formatDateStr(cellDate);
                 
                 const dateLeaves = leaveRequests.filter(req => req.date === cellDateStr);
                 const hasPending = dateLeaves.some(l => l.status === 'pending');
                 const hasApproved = dateLeaves.some(l => l.status === 'approved');
                 
                 let bgClass = 'bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-600 border border-transparent hover:border-blue-100';
                 if (hasPending) bgClass = 'bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200 shadow-sm';
                 else if (hasApproved) bgClass = 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 shadow-sm';
                 else if (dateLeaves.length > 0) bgClass = 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 shadow-sm';

                 return (
                    <button 
                       key={dateNum}
                       onClick={() => {
                         if (dateLeaves.length > 0) setSelectedDateLeaves(dateLeaves);
                         else toast.info("No leave requests on this date.");
                       }}
                       className={`h-10 sm:h-12 rounded-xl font-bold flex flex-col items-center justify-center transition-all relative ${bgClass}`}
                    >
                       <span>{dateNum}</span>
                       {dateLeaves.length > 0 && (
                          <div className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${hasPending ? 'bg-amber-400 animate-pulse' : hasApproved ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                       )}
                       {dateLeaves.length > 1 && (
                          <span className="absolute -top-1.5 -right-1.5 bg-[#1E3A5F] text-white text-[8px] sm:text-[9px] w-4 h-4 flex items-center justify-center rounded-full shadow border border-white z-10">{dateLeaves.length}</span>
                       )}
                    </button>
                 )
              })}
           </div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          
          {/* Left Column: Leave Requests Table */}
          <div className="xl:col-span-2 space-y-6">
            
            <div className="bg-white w-full min-w-0 rounded-3xl border border-slate-100 shadow-[0_2px_20px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col relative">
              <div className="p-6 border-b border-slate-100 bg-white z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <h2 className="text-xl font-bold text-slate-900">Leave Requests</h2>
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <div className="relative group min-w-[200px]">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-4 w-4 text-slate-400 group-focus-within:text-orange-500 transition-colors" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search doctor or reason..."
                      className="block w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white text-sm font-medium transition-all"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <select 
                    className="block w-full sm:w-auto pl-4 pr-10 py-2.5 text-sm font-medium border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 rounded-xl border bg-slate-50 focus:bg-white text-slate-700 shadow-sm appearance-none cursor-pointer"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending Only</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
                {filteredRequests.length === 0 ? (
                  <div className="p-12 text-center flex flex-col items-center">
                    <CalendarDays className="w-16 h-16 text-slate-200 mb-4" />
                    <p className="text-xl font-bold text-slate-900 mb-1">No leave requests found</p>
                    <p className="text-sm font-medium text-slate-500">Try adjusting your filters.</p>
                  </div>
                ) : (
                  filteredRequests.map((req, idx) => (
                    <div key={`${req.doctorId}-${req.holidayId}-${idx}`} className={`p-6 transition-colors hover:bg-slate-50/50 ${req.status === 'pending' ? 'bg-orange-50/20' : ''}`}>
                      <div className="flex flex-col sm:flex-row gap-5">
                        
                        {/* Doctor Info */}
                        <div className="flex items-center gap-4 sm:w-1/3">
                          <img 
                            src={req.image} 
                            alt={req.doctorName}
                            className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                            onError={(e) => { (e.target as any).src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(req.doctorName); }}
                          />
                          <div>
                            <h3 className="font-bold text-slate-900">{req.doctorName}</h3>
                            <p className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded inline-block mt-0.5">{req.doctorSpecialty}</p>
                          </div>
                        </div>

                        {/* Request Details */}
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-sm font-bold text-slate-700">
                                <Calendar className="w-4 h-4 text-slate-400" />
                                {req.date}
                              </div>
                              <div className="inline-flex items-center px-2.5 py-1 rounded-md bg-orange-50 border border-orange-200 text-[10px] font-black uppercase tracking-widest text-orange-600">
                                {req.duration}
                              </div>
                            </div>
                            
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              req.status === 'pending' ? 'bg-amber-100 text-amber-700 border border-amber-200 animate-pulse' :
                              req.status === 'approved' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                              'bg-rose-100 text-rose-700 border border-rose-200'
                            }`}>
                              {req.status}
                            </span>
                          </div>
                          <div className="bg-white border border-slate-100 p-3 rounded-xl shadow-sm">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Reason for Leave</p>
                            <p className="text-sm font-medium text-slate-800">{req.reason}</p>
                          </div>
                        </div>

                        {/* Actions (Only show for pending requests) */}
                        <div className="flex sm:flex-col justify-end sm:justify-center gap-2 sm:w-32">
                          {req.status === 'pending' ? (
                            <>
                              <button 
                                onClick={() => handleUpdateStatus(req.doctorId, req.holidayId, 'approved')}
                                className="w-full px-3 py-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-500 hover:text-white border border-emerald-200 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-1.5"
                              >
                                <CheckCircle2 className="w-4 h-4" /> Approve
                              </button>
                              <button 
                                onClick={() => handleUpdateStatus(req.doctorId, req.holidayId, 'rejected')}
                                className="w-full px-3 py-2 bg-rose-50 text-rose-600 hover:bg-rose-500 hover:text-white border border-rose-200 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-1.5"
                              >
                                <XCircle className="w-4 h-4" /> Reject
                              </button>
                            </>
                          ) : req.status === 'approved' ? (
                             <button 
                                onClick={() => handleUpdateStatus(req.doctorId, req.holidayId, 'rejected')}
                                className="w-full px-3 py-2 bg-white text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                              >
                                Revoke Approval
                              </button>
                          ) : (
                             <button 
                                onClick={() => handleUpdateStatus(req.doctorId, req.holidayId, 'approved')}
                                className="w-full px-3 py-2 bg-white text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                              >
                                Approve Instead
                              </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Doctor Availabilities */}
          <div className="xl:col-span-1 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_2px_20px_rgb(0,0,0,0.04)] p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-500" /> Active Schedules
              </h3>
              
              <div className="space-y-4">
                {doctors.map(doc => {
                  // Check if doctor is on leave today
                  const today = new Date().toISOString().split('T')[0];
                  const isOnLeaveToday = doc.scheduleConfig?.holidays?.some((h: any) => h.date === today && h.status === 'approved');

                  return (
                    <div key={doc.id} className="flex items-center justify-between p-3 rounded-2xl border border-slate-100 hover:border-blue-100 hover:bg-blue-50/30 transition-all group">
                      <div className="flex items-center gap-3">
                        <img 
                          src={doc.image} 
                          alt={doc.name} 
                          className="w-10 h-10 rounded-full object-cover border border-slate-200"
                          onError={(e) => { (e.target as any).src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(doc.name); }}
                        />
                        <div>
                          <p className="text-sm font-bold text-slate-900">{doc.name}</p>
                          <p className="text-xs font-medium text-slate-500">{doc.specialty}</p>
                        </div>
                      </div>
                      
                      {isOnLeaveToday ? (
                        <span className="px-2 py-1 bg-rose-50 text-rose-600 border border-rose-100 rounded-md text-[10px] font-black uppercase tracking-wider">
                          On Leave
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-md text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Active
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </div>

        {/* Modal for Date Leaves */}
        {selectedDateLeaves && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 animate-in fade-in backdrop-blur-sm">
             <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[80vh] border border-slate-200">
                <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                   <div>
                     <h3 className="text-lg font-bold text-[#1E3A5F]">Leave Requests</h3>
                     <p className="text-xs font-bold text-slate-500 mt-0.5 tracking-wider">{selectedDateLeaves[0]?.date}</p>
                   </div>
                   <button onClick={() => setSelectedDateLeaves(null)} className="p-2 bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-400 rounded-xl transition-colors shadow-sm border border-slate-200">
                      <X className="w-5 h-5" />
                   </button>
                </div>
                <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
                   {selectedDateLeaves.map((req, idx) => (
                      <div key={idx} className="p-4 rounded-2xl border border-slate-100 bg-white shadow-sm flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-start relative">
                         <div className="flex items-center gap-3 w-full sm:w-auto">
                            <img src={req.image} alt={req.doctorName} className="w-10 h-10 rounded-full object-cover border border-slate-200" onError={(e) => { (e.target as any).src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(req.doctorName); }} />
                            <div className="sm:hidden flex-1">
                               <h4 className="font-bold text-sm text-slate-900 truncate">{req.doctorName}</h4>
                               <p className="text-xs text-slate-500">{req.doctorSpecialty}</p>
                            </div>
                         </div>
                         <div className="flex-1 min-w-0 hidden sm:block">
                            <h4 className="font-bold text-sm text-slate-900 truncate">{req.doctorName}</h4>
                            <p className="text-xs text-slate-500 mb-1">{req.doctorSpecialty}</p>
                            <div className="inline-flex items-center gap-2">
                               <p className="text-xs font-semibold text-slate-700 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">{req.reason}</p>
                               <span className="text-[10px] font-black uppercase text-orange-600 bg-orange-50 px-2 py-1 rounded-md border border-orange-100">{req.duration}</span>
                            </div>
                         </div>
                         
                         {/* Mobile Reason/Duration */}
                         <div className="sm:hidden mt-2 flex flex-col gap-2">
                             <div className="inline-flex items-center gap-2">
                               <p className="text-xs font-semibold text-slate-700 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">{req.reason}</p>
                               <span className="text-[10px] font-black uppercase text-orange-600 bg-orange-50 px-2 py-1 rounded-md border border-orange-100">{req.duration}</span>
                            </div>
                         </div>

                         <span className={`absolute top-4 right-4 sm:static sm:mt-0 text-[10px] font-black uppercase px-2 py-1 rounded-md border ${
                            req.status === 'pending' ? 'bg-amber-50 text-amber-600 border-amber-200' :
                            req.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                            'bg-rose-50 text-rose-600 border-rose-200'
                         }`}>
                            {req.status}
                         </span>
                      </div>
                   ))}
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
