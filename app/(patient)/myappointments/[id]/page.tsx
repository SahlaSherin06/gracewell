"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { Calendar, Clock, User, FileText, Stethoscope, Loader2, Mail, Phone, AlertCircle } from "lucide-react";
import { getAppointmentsByPatient, getAllDoctors, deleteAppointment } from "@/lib/api";
import { useAuth } from "@/context/authContext";
import { toast } from "react-toastify";
import gsap from "gsap";

export default function AppointmentDetails() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth() as any; 

  const [appointment, setAppointment] = useState<any>(null);
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const leftRef = useRef<HTMLDivElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.id) {
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        const [apps, docs] = await Promise.all([
          getAppointmentsByPatient(user.id.toString()),
          getAllDoctors(),
        ]);

        const found = apps.find((a: any) => String(a.id) === String(id));
        
        if (found) {
          setAppointment(found);
          setDoctor(docs.find((d: any) => String(d.id) === String(found.doctorId)));
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load details");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, user, authLoading]);

  // GSAP
  useEffect(() => {
    if (!loading && appointment && containerRef.current) {
      const ctx = gsap.context(() => {
        const tl = gsap.timeline();

        const leftItems = leftRef.current?.children;
        const rightItems = rightRef.current?.children;

        if (leftItems && leftItems.length > 0) {
          tl.fromTo(leftItems, { y: 20 }, {
            y: 0,
            duration: 0.5,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform",
          });
        }

        if (rightItems && rightItems.length > 0) {
          tl.fromTo(
            rightItems,
            { y: 20 },
            {
              y: 0,
              duration: 0.5,
              stagger: 0.1,
              ease: "power3.out",
              clearProps: "transform",
            },
            "-=0.3"
          );
        }
      }, containerRef);

      return () => ctx.revert();
    }
  }, [loading, appointment]);

  const executeCancel = async () => {
    try {
      await deleteAppointment(appointment.id);
      toast.success("Appointment successfully cancelled!");

      setTimeout(() => {
        router.push("/myappointments");
      }, 1000);
      
    } catch (error) {
      toast.error("Failed to cancel appointment");
    } finally {
      setShowCancelModal(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-blue-600" size={40} />
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="p-10 flex flex-col items-center gap-4 bg-slate-50 h-screen justify-center">
        <p className="text-slate-500 font-medium">Appointment not found</p>
        <button onClick={() => router.back()} className="text-blue-600 underline font-bold">Go Back</button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-slate-50 px-1 sm:px-4 py-4 sm:py-8 md:px-6 lg:px-8 relative overflow-x-hidden"
    >
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm px-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-300 border border-slate-100">
             <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                <AlertCircle size={40} />
             </div>
             <h3 className="text-2xl font-black text-center text-slate-800 mb-2 tracking-tight">Cancel Booking?</h3>
             <p className="text-center text-sm font-medium text-slate-500 mb-8 leading-relaxed">Are you absolutely sure you want to cancel this appointment? This action cannot be reversed.</p>
             <div className="flex gap-3">
               <button onClick={() => setShowCancelModal(false)} className="flex-1 py-3.5 bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-100 active:scale-[0.98] transition-all">Keep it</button>
               <button onClick={executeCancel} className="flex-1 py-3.5 bg-rose-500 text-white font-bold rounded-2xl hover:bg-rose-600 active:scale-[0.98] transition-all shadow-lg shadow-rose-500/30">Yes, Cancel</button>
             </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">

        {/* LEFT */}
        <div ref={leftRef} className="lg:col-span-2 space-y-6 min-w-0">

          <div className="bg-gradient-to-r from-[#1E3A5F] to-blue-600 text-white p-5 sm:p-8 rounded-2xl sm:rounded-[2rem] shadow-lg shadow-blue-900/20">
            <h2 className="text-lg font-medium mb-3 opacity-90">Appointment Overview</h2>

            <h3 className="text-xl font-semibold tracking-tight">
               {doctor?.name || "Unknown Doctor"}
            </h3>
            <p className="text-blue-100 font-medium">{doctor?.specialty || "Specialist"}</p>

            <div className="mt-5 flex flex-wrap gap-4 text-sm font-medium">
              <div className="flex items-center gap-2">
                <Calendar size={16} /> {appointment.date}
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} /> {appointment.time}
              </div>
              <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold capitalize backdrop-blur-sm">
                {appointment.status}
              </span>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
            <h3 className="font-medium mb-4 flex items-center gap-2 text-[#1E3A5F] opacity-90">
              <FileText size={18} /> Reason / Symptoms
            </h3>

            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              "{appointment.reason || "No specific reason provided."}"
            </p>
          </div>

          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
            <h3 className="font-medium mb-4 flex items-center gap-2 text-[#1E3A5F] opacity-90">
              <Stethoscope size={18} /> Appointment Type
            </h3>

            <span
              className={`px-4 py-2 rounded-xl text-sm font-bold
                ${
                  appointment.appointmentType === "Emergency"
                    ? "bg-red-50 text-red-600 border border-red-100"
                    : "bg-blue-50 text-blue-600 border border-blue-100"
                }`}
            >
              {appointment.appointmentType || "Normal"}
            </span>
          </div>

          {appointment.doctorMessage && (
            <div className="bg-yellow-50 border border-yellow-200 p-8 rounded-[2rem]">
              <p className="text-yellow-700 font-bold text-sm tracking-wide flex items-center gap-2">
                💬 Provider Note
              </p>
              <p className="text-yellow-800 mt-2 text-sm font-medium">
                "{appointment.doctorMessage}"
              </p>
            </div>
          )}
        </div>

        {/* RIGHT */}
        <div ref={rightRef} className="space-y-6">

          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 text-center">
            <div className="w-32 h-32 mx-auto rounded-2xl overflow-hidden mb-4 shadow-sm ring-4 ring-slate-50">
              <img
                src={doctor?.image || "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
                className="w-full h-full object-cover object-top bg-slate-50"
                alt="Doctor"
              />
            </div>

            <h3 className="font-bold text-[#1E3A5F] text-lg">
               {doctor?.name || "Doctor"}
            </h3>

            <p className="text-blue-600 text-sm font-bold uppercase tracking-widest mt-0.5 text-[10px]">
              {doctor?.specialty}
            </p>

            <p className="text-xs text-slate-500 font-medium mt-2 bg-slate-50 p-2 rounded-xl inline-block border border-slate-100">
              GraceWell Hospital
            </p>
          </div>

          <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
            <h3 className="font-medium mb-4 text-[#1E3A5F] opacity-90">
              Patient Info
            </h3>

            <div className="space-y-3 text-sm text-slate-600 font-medium">
              <p className="flex gap-3 items-center bg-slate-50 p-3 rounded-xl border border-slate-100 break-words">
                <User size={16} className="text-blue-500 shrink-0"/> <span className="min-w-0 break-words">{user?.name}</span>
              </p>
              <p className="flex gap-3 items-center bg-slate-50 p-3 rounded-xl border border-slate-100 break-all">
                <Mail size={16} className="text-blue-500 shrink-0"/> <span className="min-w-0 break-all">{user?.email}</span>
              </p>
              <p className="flex gap-3 items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                <Phone size={16} className="text-blue-500 shrink-0"/> <span>{appointment.phone || "N/A"}</span>
              </p>
            </div>
          </div>

          {(appointment.status === "Pending" || appointment.status === "Confirmed" || appointment.status === "Accepted") && (
            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-3">
              <button
                onClick={() => setShowCancelModal(true)}
                className="py-3.5 rounded-xl bg-rose-50 text-rose-600 font-bold transition-all hover:bg-rose-100 shadow-sm"
              >
                Cancel Appointment
              </button>
              {appointment.status === "Pending" && (
                <button
                  onClick={() =>
                    router.push(`/bookappointments?editId=${appointment.id}`)
                  }
                  className="py-3.5 rounded-xl bg-[#1E3A5F] text-white font-bold transition-all hover:shadow-lg hover:shadow-blue-900/20"
                >
                  Reschedule
                </button>
              )}
            </div>
          )}

          {appointment.status === "Completed" && (
            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col gap-3">
              <button
                onClick={() => toast.info("Prescription view coming soon!")}
                className="py-3.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 font-bold transition-all hover:bg-emerald-100 shadow-sm flex items-center justify-center gap-2"
              >
                <FileText size={18} /> See Prescription
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}