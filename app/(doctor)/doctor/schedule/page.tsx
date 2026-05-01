"use client";

import React, { useState, useEffect } from "react";
import { 
  Calendar as CalendarIcon, Clock, Users, CalendarDays,
  Plus, Trash2, Settings, ChevronLeft, ChevronRight, X, UserX, AlertCircle, PlayCircle, Save
} from "lucide-react";
import { useAuth } from "@/context/authContext";
import { getDoctorById, updateDoctor, getAppointmentsByDoctor } from "@/lib/api";
import { toast } from "react-toastify";

// Utility to get days in month
const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

// Time helpers
const timeToMins = (timeStr: string) => {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};
const formatTime = (timeStr: string) => {
  if (!timeStr) return "";
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
};
const formatDateStr = (date: Date) => {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function SchedulePage() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isSaving, setIsSaving] = useState(false);

  // Configuration Settings
  const [settings, setSettings] = useState({
    workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    startTime: "09:00",
    endTime: "18:00",
    slotDuration: 30, // mins
  });

  const [breaks, setBreaks] = useState<{id: number, start: string, end: string, title: string}[]>([]);
  const [holidays, setHolidays] = useState<{id: number, date: string, reason: string, status?: string, duration?: string}[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<string[]>([]);
  
  const [bookedSlots, setBookedSlots] = useState<{id: string, patient: string}[]>([]);

  // Inline Form States
  const [isAddingBreak, setIsAddingBreak] = useState(false);
  const [newBreak, setNewBreak] = useState({ title: "", start: "", end: "" });
  
  const [isAddingHoliday, setIsAddingHoliday] = useState(false);
  const [newHoliday, setNewHoliday] = useState({ reason: "", date: "", duration: "Full Day" });

  // Load backend data
  useEffect(() => {
    const fetchData = async () => {
      if (!user?.id) return;
      try {
        const doc = await getDoctorById(user.id);
        if (doc && doc.scheduleConfig) {
           setSettings({
             workingDays: doc.scheduleConfig.workingDays || settings.workingDays,
             startTime: doc.scheduleConfig.startTime || settings.startTime,
             endTime: doc.scheduleConfig.endTime || settings.endTime,
             slotDuration: doc.scheduleConfig.slotDuration || settings.slotDuration,
           });
           setBreaks(doc.scheduleConfig.breaks || []);
           setHolidays(doc.scheduleConfig.holidays || []);
           setBlockedSlots(doc.scheduleConfig.blockedSlots || []);
        }

        const appts = await getAppointmentsByDoctor(user.id);
        const booked = appts
           .filter((a: any) => a.status !== "Rejected" && a.status !== "Cancelled")
           .map((a: any) => ({
              id: `${a.date}_${a.time}`,
              patient: a.patientName
           }));
        setBookedSlots(booked);

      } catch(err) {
        console.error(err);
      }
    };
    fetchData();
  }, [user]);

  const saveSettings = async () => {
    if (!user?.id) return;
    setIsSaving(true);
    try {
       await updateDoctor(user.id, {
          scheduleConfig: {
            ...settings,
            breaks,
            holidays,
            blockedSlots
          }
       });
       toast.success("Schedule configuration saved successfully!");
    } catch(err) {
       console.error(err);
       toast.error("Failed to save schedule.");
    } finally {
       setIsSaving(false);
    }
  };

  const toggleWorkingDay = (day: string) => {
     setSettings(prev => ({
        ...prev,
        workingDays: prev.workingDays.includes(day) 
          ? prev.workingDays.filter(d => d !== day)
          : [...prev.workingDays, day]
     }));
  };

  const submitBreak = () => {
    if (!newBreak.title || !newBreak.start || !newBreak.end) {
      toast.error("Please fill all break fields");
      return;
    }
    setBreaks([...breaks, { id: Date.now(), start: newBreak.start, end: newBreak.end, title: newBreak.title }]);
    setNewBreak({ title: "", start: "", end: "" });
    setIsAddingBreak(false);
  };

  const removeBreak = (id: number) => {
    setBreaks(breaks.filter(b => b.id !== id));
  };

  const submitHoliday = async () => {
    if (!newHoliday.reason || !newHoliday.date) {
      toast.error("Please fill all holiday fields");
      return;
    }
    const updatedHolidays = [...holidays, { id: Date.now(), date: newHoliday.date, reason: newHoliday.reason, status: "pending", duration: newHoliday.duration }];
    setHolidays(updatedHolidays);
    setNewHoliday({ reason: "", date: "", duration: "Full Day" });
    setIsAddingHoliday(false);

    if (user?.id) {
       try {
         await updateDoctor(user.id, {
            scheduleConfig: {
              ...settings,
              breaks,
              holidays: updatedHolidays,
              blockedSlots
            }
         });
         toast.success("Leave request submitted successfully!");
       } catch (err) {
         console.error(err);
         toast.error("Failed to submit request.");
       }
    }
  };

  const removeHoliday = (id: number) => {
    setHolidays(holidays.filter(h => h.id !== id));
  };

  // Calendar generation
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  // Generate Slots for selected date
  const selDateStr = formatDateStr(selectedDate);
  const dayName = dayNames[selectedDate.getDay()];
  
  const isHoliday = holidays.find((h: any) => h.date === selDateStr && h.status !== "rejected");
  const isWorkingDay = settings.workingDays.includes(dayName);

  let generatedSlots: { time: string, status: string, patient?: string, isBreak?: boolean, breakTitle?: string }[] = [];
  let stats = { total: 0, booked: 0, free: 0, blocked: 0 };

  if (!isHoliday && isWorkingDay) {
    const startMins = timeToMins(settings.startTime);
    const endMins = timeToMins(settings.endTime);
    let currMins = startMins;

    while (currMins + settings.slotDuration <= endMins) {
      const h = Math.floor(currMins / 60).toString().padStart(2, '0');
      const m = (currMins % 60).toString().padStart(2, '0');
      const timeStr = `${h}:${m}`;
      const slotId = `${selDateStr}_${timeStr}`;

      // Check breaks
      const slotEndMins = currMins + settings.slotDuration;
      let isBreak = false;
      let breakTitle = "";
      for (const brk of breaks) {
        const brkStart = timeToMins(brk.start);
        const brkEnd = timeToMins(brk.end);
        if ((currMins >= brkStart && currMins < brkEnd) || (slotEndMins > brkStart && slotEndMins <= brkEnd)) {
          isBreak = true;
          breakTitle = brk.title;
          break;
        }
      }

      if (isBreak) {
        generatedSlots.push({ time: timeStr, status: "break", isBreak: true, breakTitle });
        currMins += settings.slotDuration;
        continue;
      }

      stats.total++;

      const booked = bookedSlots.find(b => b.id === slotId);
      if (booked) {
        generatedSlots.push({ time: timeStr, status: "booked", patient: booked.patient });
        stats.booked++;
      } else if (blockedSlots.includes(slotId)) {
        generatedSlots.push({ time: timeStr, status: "blocked" });
        stats.blocked++;
      } else {
        generatedSlots.push({ time: timeStr, status: "available" });
        stats.free++;
      }

      currMins += settings.slotDuration;
    }
  }

  const toggleBlockSlot = (timeStr: string) => {
    const slotId = `${selDateStr}_${timeStr}`;
    if (blockedSlots.includes(slotId)) {
      setBlockedSlots(blockedSlots.filter(id => id !== slotId));
    } else {
      setBlockedSlots([...blockedSlots, slotId]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 sm:p-6 md:p-8 pb-24 font-sans selection:bg-[#1E3A5F]/20 flex-1 min-w-0">
      <div className="max-w-7xl mx-auto w-full min-w-0 space-y-8 animate-in fade-in duration-500">
        
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
           <div>
             <h1 className="text-3xl font-black text-[#1E3A5F] tracking-tight">Schedule Management</h1>
             <p className="text-slate-500 font-medium mt-1">Configure your availability and manage patient appointments.</p>
           </div>
           <button 
             onClick={saveSettings}
             disabled={isSaving}
             className="w-full sm:w-auto flex justify-center items-center gap-2 bg-[#1E3A5F] text-white px-6 py-2.5 rounded-xl font-bold shadow-md shadow-[#1E3A5F]/20 hover:bg-[#162d4a] transition-all active:scale-95 disabled:opacity-50"
           >
              <Save size={18} /> {isSaving ? "Saving..." : "Save Schedule"}
           </button>
        </div>

        {/* OVERVIEW CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
           <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-20 h-20 bg-blue-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="flex items-center justify-between relative z-10">
                 <div>
                    <p className="text-[11px] font-black uppercase text-slate-400 tracking-widest mb-1">Total Slots</p>
                    <h3 className="text-3xl font-black text-slate-800">{stats.total}</h3>
                 </div>
                 <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shadow-inner">
                    <CalendarDays size={24} />
                 </div>
              </div>
           </div>
           
           <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-20 h-20 bg-rose-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="flex items-center justify-between relative z-10">
                 <div>
                    <p className="text-[11px] font-black uppercase text-slate-400 tracking-widest mb-1">Booked</p>
                    <h3 className="text-3xl font-black text-slate-800">{stats.booked}</h3>
                 </div>
                 <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center shadow-inner">
                    <Users size={24} />
                 </div>
              </div>
           </div>

           <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-20 h-20 bg-emerald-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="flex items-center justify-between relative z-10">
                 <div>
                    <p className="text-[11px] font-black uppercase text-slate-400 tracking-widest mb-1">Free Slots</p>
                    <h3 className="text-3xl font-black text-slate-800">{stats.free}</h3>
                 </div>
                 <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shadow-inner">
                    <Clock size={24} />
                 </div>
              </div>
           </div>

           <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-20 h-20 bg-orange-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="flex items-center justify-between relative z-10">
                 <div>
                    <p className="text-[11px] font-black uppercase text-slate-400 tracking-widest mb-1">Holidays</p>
                    <h3 className="text-3xl font-black text-slate-800">{holidays.length}</h3>
                 </div>
                 <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center shadow-inner">
                    <AlertCircle size={24} />
                 </div>
              </div>
           </div>
        </div>

        {/* MAIN LAYOUT */}
        <div className="flex flex-col lg:flex-row gap-8 w-full min-w-0">
           
           {/* LEFT COLUMN: Calendar & Slots */}
           <div className="flex-1 space-y-8 min-w-0 w-full">
              
              {/* CALENDAR BLOCK */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                 <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
                    <h2 className="text-xl font-black text-[#1E3A5F]">Calendar</h2>
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
                       <button onClick={prevMonth} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors"><ChevronLeft size={20} className="text-slate-600" /></button>
                       <span className="font-bold text-slate-800 flex-1 text-center sm:w-32 sm:flex-none">{monthNames[month]} {year}</span>
                       <button onClick={nextMonth} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors"><ChevronRight size={20} className="text-slate-600" /></button>
                    </div>
                 </div>

                 {/* Calendar Grid */}
                 <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
                    {dayNames.map(day => (
                       <div key={day} className="text-center text-[9px] sm:text-[10px] font-black uppercase text-slate-400 tracking-widest py-2">
                          {day.substring(0, 3)}
                       </div>
                    ))}
                 </div>
                 <div className="grid grid-cols-7 gap-1 sm:gap-2">
                    {Array.from({ length: firstDay }).map((_, i) => (
                       <div key={`empty-${i}`} className="h-12 bg-slate-50/50 rounded-xl" />
                    ))}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                       const dateNum = i + 1;
                       const cellDate = new Date(year, month, dateNum);
                       const cellDateStr = formatDateStr(cellDate);
                       const isSelected = formatDateStr(selectedDate) === cellDateStr;
                       const cellHoliday = holidays.find((h: any) => h.date === cellDateStr);
                       const isToday = formatDateStr(new Date()) === cellDateStr;

                       // Set time to midnight for accurate comparison
                       const todayDate = new Date();
                       todayDate.setHours(0,0,0,0);
                       const isPast = cellDate < todayDate;

                       let holidayClass = '';
                       if (cellHoliday) {
                          if (cellHoliday.status === 'pending') holidayClass = 'bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200';
                          else if (cellHoliday.status === 'rejected') holidayClass = 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200';
                          else holidayClass = 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200';
                       }

                       return (
                          <button 
                             key={dateNum}
                             onClick={() => !isPast && setSelectedDate(cellDate)}
                             disabled={isPast}
                             className={`h-12 rounded-xl font-bold flex flex-col items-center justify-center transition-all relative
                                ${isPast ? 'bg-slate-50 opacity-40 text-slate-400 cursor-not-allowed' :
                                  isSelected ? 'bg-[#1E3A5F] text-white shadow-md shadow-[#1E3A5F]/20 scale-105 z-10' : 
                                  cellHoliday ? holidayClass :
                                  'bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-600 border border-transparent hover:border-blue-100'}
                             `}
                          >
                             <span>{dateNum}</span>
                             {isToday && !isSelected && <div className="absolute bottom-2 w-1 h-1 bg-blue-500 rounded-full" />}
                             {cellHoliday && !isSelected && (
                                <div className={`absolute bottom-1.5 w-1.5 h-1.5 rounded-full ${
                                   cellHoliday.status === 'pending' ? 'bg-amber-400 animate-pulse' :
                                   cellHoliday.status === 'rejected' ? 'bg-rose-400' :
                                   'bg-emerald-400'
                                }`} />
                             )}
                          </button>
                       )
                    })}
                 </div>
              </div>

              {/* SLOTS VIEW */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                 <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-4 border-b border-slate-100 gap-4">
                    <div>
                       <h2 className="text-xl font-black text-[#1E3A5F]">Time Slots</h2>
                       <p className="text-sm font-medium text-slate-500 mt-1">{selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                    {isHoliday ? (
                       <span className="px-4 py-1.5 bg-orange-50 text-orange-600 font-bold text-sm rounded-full border border-orange-200 shadow-sm flex items-center gap-2">
                          <AlertCircle size={16} /> Holiday / Leave
                       </span>
                    ) : !isWorkingDay ? (
                       <span className="px-4 py-1.5 bg-slate-100 text-slate-600 font-bold text-sm rounded-full border border-slate-200 shadow-sm flex items-center gap-2">
                          <UserX size={16} /> Day Off
                       </span>
                    ) : null}
                 </div>

                 {isHoliday ? (
                    <div className="text-center py-12 px-4 bg-orange-50/50 rounded-2xl border border-orange-100 border-dashed">
                       <AlertCircle size={40} className="mx-auto text-orange-400 mb-3" />
                       <h3 className="text-lg font-black text-orange-800">{isHoliday.reason}</h3>
                       <p className="text-sm text-orange-600 mt-1">No appointments can be booked on this date.</p>
                    </div>
                 ) : !isWorkingDay ? (
                    <div className="text-center py-12 px-4 bg-slate-50 rounded-2xl border border-slate-200 border-dashed">
                       <UserX size={40} className="mx-auto text-slate-400 mb-3" />
                       <h3 className="text-lg font-black text-slate-700">Non-Working Day</h3>
                       <p className="text-sm text-slate-500 mt-1">This day is not configured in your working schedule.</p>
                    </div>
                 ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                       {generatedSlots.map((slot, i) => {
                          if (slot.isBreak) {
                             return (
                                <div key={i} className="col-span-full py-4 px-6 bg-slate-50/80 border border-slate-200 rounded-xl my-2 flex items-center gap-3 text-slate-500 justify-center shadow-inner">
                                   <Clock size={18} />
                                   <span className="font-bold text-sm uppercase tracking-widest">{slot.breakTitle}</span>
                                </div>
                             )
                          }

                          return (
                             <div 
                               key={slot.time}
                               className={`p-3.5 rounded-xl border relative overflow-hidden transition-all flex flex-col group ${
                                  slot.status === "available" ? "bg-white border-slate-200 hover:border-emerald-300 hover:shadow-md" :
                                  slot.status === "booked" ? "bg-rose-50 border-rose-200 shadow-inner" :
                                  "bg-slate-100 border-slate-200 opacity-60"
                               }`}
                             >
                                <div className="flex justify-between items-start mb-2">
                                   <span className={`font-semibold text-base ${
                                      slot.status === "available" ? "text-slate-800" :
                                      slot.status === "booked" ? "text-rose-700" :
                                      "text-slate-500 line-through"
                                   }`}>{formatTime(slot.time)}</span>
                                   
                                   <div className={`w-2.5 h-2.5 rounded-full shadow-sm ${
                                      slot.status === "available" ? "bg-emerald-400" :
                                      slot.status === "booked" ? "bg-rose-500" :
                                      "bg-slate-400"
                                   }`} />
                                </div>

                                <div className="mt-auto">
                                   {slot.status === "booked" ? (
                                      <p className="text-xs font-bold text-rose-800 flex items-center gap-1.5"><Users size={12} /> {slot.patient}</p>
                                   ) : slot.status === "blocked" ? (
                                      <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5"><X size={12} /> Blocked Slot</p>
                                   ) : (
                                      <p className="text-[10px] font-black uppercase text-emerald-600 tracking-widest">Available</p>
                                   )}
                                </div>

                                {/* Hover actions for available/blocked slots */}
                                {(slot.status === "available" || slot.status === "blocked") && (
                                   <div className="absolute inset-0 bg-black/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button 
                                        onClick={() => toggleBlockSlot(slot.time)}
                                        className="text-xs font-bold text-white bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg border border-white/30 backdrop-blur-sm"
                                      >
                                         {slot.status === "available" ? "Block Time" : "Unblock Time"}
                                      </button>
                                   </div>
                                )}
                             </div>
                          )
                       })}
                    </div>
                 )}
              </div>
           </div>

           {/* RIGHT COLUMN: Settings Panel */}
           <div className="w-full lg:w-80 xl:w-96 space-y-6 min-w-0">
              
              {/* Availability Settings */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                 <h3 className="text-lg font-black text-[#1E3A5F] mb-6 flex items-center gap-2 border-b border-slate-100 pb-4">
                    <PlayCircle size={20} className="text-blue-500" /> Availability
                 </h3>
                 
                 <div className="space-y-5">
                    <div>
                       <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 block">Working Days</label>
                       <div className="flex flex-wrap gap-2">
                          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => {
                             const fullName = dayNames.find(d => d.startsWith(day))!;
                             const isActive = settings.workingDays.includes(fullName);
                             return (
                                <button 
                                  key={day} 
                                  onClick={() => toggleWorkingDay(fullName)}
                                  className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                                     isActive ? "bg-blue-50 text-blue-700 border-blue-200 shadow-sm" : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                                  }`}
                                >
                                   {day}
                                </button>
                             )
                          })}
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 block">Start Time</label>
                          <input 
                            type="time" 
                            value={settings.startTime} 
                            onChange={(e) => setSettings({...settings, startTime: e.target.value})}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:border-[#1E3A5F] transition-colors" 
                          />
                       </div>
                       <div>
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 block">End Time</label>
                          <input 
                            type="time" 
                            value={settings.endTime} 
                            onChange={(e) => setSettings({...settings, endTime: e.target.value})}
                            className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:border-[#1E3A5F] transition-colors" 
                          />
                       </div>
                    </div>

                    <div>
                       <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 block">Slot Duration (Mins)</label>
                       <select 
                         value={settings.slotDuration} 
                         onChange={(e) => setSettings({...settings, slotDuration: Number(e.target.value)})}
                         className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800 outline-none focus:border-[#1E3A5F] transition-colors cursor-pointer"
                       >
                          <option value={15}>15 Minutes</option>
                          <option value={20}>20 Minutes</option>
                          <option value={30}>30 Minutes</option>
                          <option value={45}>45 Minutes</option>
                          <option value={60}>60 Minutes</option>
                       </select>
                    </div>
                 </div>
              </div>

              {/* Breaks */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                 <h3 className="text-lg font-black text-[#1E3A5F] mb-6 flex items-center gap-2 border-b border-slate-100 pb-4">
                    <Clock size={20} className="text-blue-500" /> Daily Breaks
                 </h3>
                 <div className="space-y-3">
                    {breaks.map(brk => (
                       <div key={brk.id} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <div>
                             <p className="font-bold text-sm text-slate-800">{brk.title}</p>
                             <p className="text-xs font-medium text-slate-500 mt-0.5">{formatTime(brk.start)} - {formatTime(brk.end)}</p>
                          </div>
                          <button onClick={() => removeBreak(brk.id)} className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                             <Trash2 size={16} />
                          </button>
                       </div>
                    ))}
                    
                    {isAddingBreak ? (
                      <div className="p-3 bg-slate-50 border border-blue-200 rounded-xl space-y-3 animate-in slide-in-from-top-2">
                        <input type="text" placeholder="Break Title (e.g. Lunch)" value={newBreak.title} onChange={e => setNewBreak({...newBreak, title: e.target.value})} className="w-full p-2.5 bg-white text-sm font-semibold text-slate-800 placeholder:text-slate-400 border-2 border-slate-300 rounded-lg outline-none focus:border-blue-500 shadow-sm" />
                        <div className="flex gap-2">
                          <input type="time" value={newBreak.start} onChange={e => setNewBreak({...newBreak, start: e.target.value})} className="flex-1 bg-white p-2.5 text-sm font-semibold text-slate-800 border-2 border-slate-300 rounded-lg outline-none focus:border-blue-500 shadow-sm" />
                          <input type="time" value={newBreak.end} onChange={e => setNewBreak({...newBreak, end: e.target.value})} className="flex-1 bg-white p-2.5 text-sm font-semibold text-slate-800 border-2 border-slate-300 rounded-lg outline-none focus:border-blue-500 shadow-sm" />
                        </div>
                        <div className="flex gap-2">
                          <button onClick={submitBreak} className="flex-1 bg-blue-600 text-white text-xs font-bold py-2 rounded-lg">Save</button>
                          <button onClick={() => setIsAddingBreak(false)} className="flex-1 bg-slate-200 text-slate-600 text-xs font-bold py-2 rounded-lg">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={() => setIsAddingBreak(true)} className="w-full py-3 border border-dashed border-slate-300 rounded-xl text-sm font-bold text-slate-500 hover:text-[#1E3A5F] hover:bg-slate-50 hover:border-blue-200 flex items-center justify-center gap-2 transition-all">
                         <Plus size={16} /> Add Break Time
                      </button>
                    )}
                 </div>
              </div>

              {/* Holidays & Leaves */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                 <h3 className="text-lg font-black text-[#1E3A5F] mb-6 flex items-center gap-2 border-b border-slate-100 pb-4">
                    <AlertCircle size={20} className="text-orange-500" /> Leaves & Holidays
                 </h3>
                 <div className="space-y-3">
                    {holidays.map((hol: any) => {
                       const d = new Date(hol.date);
                       const status = hol.status || "approved"; // Default to approved for older records
                       return (
                          <div key={hol.id} className="flex items-center gap-4 p-3 bg-orange-50/50 border border-orange-100 rounded-xl relative">
                             <div className="bg-white border border-orange-200 w-12 h-12 rounded-lg flex flex-col items-center justify-center shadow-sm">
                                <span className="text-[10px] font-black text-orange-400 uppercase">{monthNames[d.getMonth()].substring(0,3)}</span>
                                <span className="font-black text-orange-700 leading-none">{d.getDate()}</span>
                             </div>
                             <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <p className="font-bold text-sm text-slate-800">{hol.reason}</p>
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                    status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                                    status === 'rejected' ? 'bg-rose-100 text-rose-700' :
                                    'bg-amber-100 text-amber-700'
                                  }`}>
                                    {status}
                                  </span>
                                </div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-orange-500 mt-1">{hol.duration || "Full Day"}</p>
                             </div>
                             <button onClick={() => removeHoliday(hol.id)} className="p-1.5 text-orange-300 hover:text-rose-500 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-rose-100">
                                <Trash2 size={16} />
                             </button>
                          </div>
                       )
                    })}
                    
                    {isAddingHoliday ? (
                      <div className="p-3 bg-orange-50/30 border border-orange-200 rounded-xl space-y-3 animate-in slide-in-from-top-2">
                        <input type="text" placeholder="Reason (e.g. Conference, Sick Leave)" value={newHoliday.reason} onChange={e => setNewHoliday({...newHoliday, reason: e.target.value})} className="w-full bg-white p-2.5 text-sm font-semibold text-slate-800 placeholder:text-slate-400 border-2 border-slate-300 rounded-lg outline-none focus:border-orange-500 shadow-sm" />
                        <div className="flex gap-2">
                           <input type="date" min={new Date().toISOString().split('T')[0]} value={newHoliday.date} onChange={e => setNewHoliday({...newHoliday, date: e.target.value})} className="flex-1 bg-white p-2.5 text-sm font-semibold text-slate-800 border-2 border-slate-300 rounded-lg outline-none focus:border-orange-500 shadow-sm" />
                           <select value={newHoliday.duration || "Full Day"} onChange={e => setNewHoliday({...newHoliday, duration: e.target.value})} className="w-28 bg-white p-2.5 text-sm font-semibold text-slate-800 border-2 border-slate-300 rounded-lg outline-none focus:border-orange-500 shadow-sm cursor-pointer">
                              <option value="Full Day">Full Day</option>
                              <option value="Half Day">Half Day</option>
                           </select>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={submitHoliday} className="flex-1 bg-orange-500 text-white text-xs font-bold py-2 rounded-lg">Request Leave</button>
                          <button onClick={() => setIsAddingHoliday(false)} className="flex-1 bg-slate-200 text-slate-600 text-xs font-bold py-2 rounded-lg">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={() => { setIsAddingHoliday(true); setNewHoliday({reason: "", date: formatDateStr(selectedDate), duration: "Full Day"}); }} className="w-full py-3 border border-dashed border-orange-200 rounded-xl text-sm font-bold text-orange-500 hover:text-orange-600 hover:bg-orange-50 flex items-center justify-center gap-2 transition-all">
                         <Plus size={16} /> Request Leave / Holiday
                      </button>
                    )}
                 </div>
              </div>

           </div>
        </div>
      </div>
    </div>
  );
}
