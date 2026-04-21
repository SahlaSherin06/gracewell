"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  getPatientById,
  getAppointmentsByPatient,
} from "@/lib/api";

import { User, Calendar, FileText, Stethoscope } from "lucide-react";

export default function PatientMedicalHistory() {
  const params = useParams();
  const patientId = params?.id as string;

  const [patient, setPatient] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // ✅ Patient
        const patientData = await getPatientById(patientId);
        setPatient(patientData);

        // ✅ Appointments (from API)
        const patientAppointments = await getAppointmentsByPatient(patientId);
        setAppointments(patientAppointments);

        // ✅ Prescriptions (using API base URL indirectly)
        const res = await fetch("http://localhost:5000/prescriptions");
        const allPrescriptions = await res.json();

        const patientPrescriptions = allPrescriptions.filter(
          (p: any) => String(p.patientId) === String(patientId)
        );

        setPrescriptions(patientPrescriptions);

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (patientId) fetchData();
  }, [patientId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!patient) {
    return <p className="p-10">Patient not found</p>;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">

        {/* ───── PATIENT HEADER ───── */}
        <div className="bg-white p-6 rounded-3xl shadow">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
              <User />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{patient.name}</h1>
              <p className="text-slate-500">{patient.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-slate-50 p-4 rounded-xl text-center">
              <p className="text-xs text-slate-400">Age</p>
              <p className="font-bold">{patient.age || "--"}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl text-center">
              <p className="text-xs text-slate-400">Gender</p>
              <p className="font-bold">{patient.gender || "--"}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl text-center">
              <p className="text-xs text-slate-400">Blood</p>
              <p className="font-bold">{patient.bloodGroup || "--"}</p>
            </div>
          </div>
        </div>

        {/* ───── APPOINTMENTS ───── */}
        <div className="bg-white p-6 rounded-3xl shadow">
          <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
            <Calendar size={18} /> Appointments
          </h2>

          {appointments.length === 0 ? (
            <p className="text-slate-400">No appointments found</p>
          ) : (
            <div className="space-y-3">
              {appointments.map((a) => (
                <div key={a.id} className="border p-4 rounded-xl">
                  <p className="font-semibold">
                    {a.date} • {a.time}
                  </p>
                  <p className="text-sm text-slate-500">{a.reason}</p>
                  <span className="text-xs font-bold text-blue-600">
                    {a.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ───── PRESCRIPTIONS ───── */}
        <div className="bg-white p-6 rounded-3xl shadow">
          <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
            <FileText size={18} /> Prescriptions
          </h2>

          {prescriptions.length === 0 ? (
            <p className="text-slate-400">No prescriptions</p>
          ) : (
            <div className="space-y-4">
              {prescriptions.map((p) => (
                <div key={p.id} className="border p-4 rounded-xl">
                  <p className="font-semibold flex items-center gap-2">
                    <Stethoscope size={16} /> {p.diagnosis}
                  </p>
                  <p className="text-sm text-slate-500">
                    {p.symptoms}
                  </p>

                  <div className="mt-2">
                    <p className="text-xs font-bold text-slate-400">
                      Medicines
                    </p>
                    <ul className="list-disc ml-5 text-sm">
                      {p.medicines?.map((m: any, i: number) => (
                        <li key={i}>{m.name}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}