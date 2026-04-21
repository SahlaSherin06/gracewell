"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/authContext";
import { useRouter } from "next/navigation";
import {FileText,Search,ChevronRight } from "lucide-react";

import { getPrescriptionsByDoctor , getPatientById } from "@/lib/api";

export default function PrescriptionHistory() {
  const { user } = useAuth();
  const router = useRouter();

  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;

    const fetchPrescriptions = async () => {
      try {
        const data = await getPrescriptionsByDoctor(user.id);

        // ✅ populate patient name
        const populated = await Promise.all(
          data.map(async (rx: any) => {
            let pName = "Unknown";

            try {
              const p = await getPatientById(rx.patientId);
              pName = p?.name || "Unknown";
            } catch {}

            return { ...rx, patientName: pName };
          })
        );

        setPrescriptions(
          populated.sort((a, b) => b.id - a.id)
        );
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPrescriptions();
  }, [user]);

  const filtered = prescriptions.filter(
    (p) =>
      p.patientName?.toLowerCase().includes(search.toLowerCase()) ||
      p.diagnosis?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border">
          <div>
            <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2">
              <FileText size={20} />
              Prescription History
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              View all prescriptions
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 border rounded-xl text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* LOADING */}
        {isLoading ? (
          <p className="text-center py-10">Loading...</p>
        ) : filtered.length === 0 ? (
          <p className="text-center py-10 text-gray-400">
            No prescriptions found
          </p>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((rx) => (
              <div
                key={rx.id}
                onClick={() =>
                  router.push(`/doctor/prescription/${rx.appointmentId}`)
                }
                className="bg-white p-5 rounded-2xl border hover:shadow-lg cursor-pointer"
              >
                <h3 className="font-bold text-lg">{rx.patientName}</h3>
                <p className="text-sm text-gray-500">
                  {rx.date || "No date"}
                </p>

                <div className="mt-3">
                  <p className="text-xs text-gray-400">Diagnosis</p>
                  <p className="text-sm font-medium">
                    {rx.diagnosis || "None"}
                  </p>
                </div>

                <div className="mt-3">
                  <p className="text-xs text-gray-400">Medicines</p>
                  <p className="text-sm">
                    {rx.medicines?.length
                      ? rx.medicines.map((m: any) => m.name).join(", ")
                      : "No medicines"}
                  </p>
                </div>

                <div className="mt-4 flex justify-end text-blue-600">
                  <ChevronRight size={18} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


