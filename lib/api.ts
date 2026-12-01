import { Doctor } from "@/types/doctor"
import { Patient } from "@/types/patient"

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api"
const API = API_URL

// --- PATIENT APIs ---

export const getAllPatients = async (): Promise<Patient[]> => {
  const res = await fetch(`${API}/patients`)
  if (!res.ok) throw new Error("Failed to fetch patients")
  return res.json()
}

export const registerPatient = async (data: Patient) => {
  const res = await fetch(`${API}/patients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  return res.json()
}

export const loginUser = async (email: string, password: string) => {
  const res = await fetch(`${API}/patients?email=${email}&password=${password}`);
  return res.json();
};

export const updatePatient = async (id: string | number, data: any) => {
  const res = await fetch(`${API}/patients/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const getPatientById = async (id: string | number) => {
  if (!id || id === 'undefined') return null;
  const res = await fetch(`${API}/patients/${id}`);
  if (!res.ok) return null;
  return res.json();
};

export const deletePatient = async (id: string | number) => {
  const res = await fetch(`${API}/patients/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete patient");
};

// --- DOCTOR APIs ---

export const getAllDoctors = async (): Promise<Doctor[]> => {
  const res = await fetch(`${API}/doctors`);
  if (!res.ok) throw new Error("Failed to fetch doctors");
  return res.json();
};

export const getDoctorById = async (id: string | number) => {
  if (!id || id === 'undefined') return null;
  const res = await fetch(`${API}/doctors/${id}`);
  if (!res.ok) return null;
  return res.json();
};

export const updateDoctor = async (id: string | number, data: any) => {
  const res = await fetch(`${API}/doctors/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const createDoctor = async (data: any) => {
  const res = await fetch(`${API}/doctors`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create doctor");
  return res.json();
};

export const replaceDoctor = async (id: string | number, data: any) => {
  const res = await fetch(`${API}/doctors/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update doctor");
  return res.json();
};

export const deleteDoctor = async (id: string | number) => {
  const res = await fetch(`${API}/doctors/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete doctor");
};

export const getPatientsByDoctor = async (doctorId: string | number) => {
  try {
    if (!doctorId || doctorId === "undefined") return [];
    const res = await fetch(`${API}/appointments`);
    if (!res.ok) throw new Error("Failed to fetch appointments");
    const appointments = await res.json();
    const filtered = appointments.filter((a: any) => String(a.doctorId) === String(doctorId));
    const patientIds = [...new Set(filtered.map((a: any) => String(a.patientId)))];
    if (patientIds.length === 0) return [];
    const patients = await Promise.all(
      patientIds.map(async (id) => {
        try {
          const res = await fetch(`${API}/patients/${id}`);
          if (!res.ok) return null;
          return await res.json();
        } catch { return null; }
      })
    );
    return patients.filter(Boolean);
  } catch (error) {
    console.error("Error fetching patients:", error);
    return [];
  }
};

// --- APPOINTMENT APIs ---

export const getAllAppointments = async () => {
  const res = await fetch(`${API}/appointments`)
  if (!res.ok) throw new Error("Failed to fetch appointments")
  return res.json()
}

export const createAppointment = async (data: any) => {
  const res = await fetch(`${API}/appointments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const getAppointmentsByPatient = async (patientId: string | number) => {
  const res = await fetch(`${API}/appointments`);
  if (!res.ok) throw new Error("Failed to fetch appointments");
  const data = await res.json();
  return Array.isArray(data)
    ? data.filter((app: any) => String(app.patientId) === String(patientId))
    : [];
};

export const getAppointmentsByDoctor = async (doctorId: string | number) => {
  const res = await fetch(`${API}/appointments`);
  if (!res.ok) throw new Error("Failed to fetch appointments");
  const data = await res.json();
  return Array.isArray(data)
    ? data.filter((app: any) => String(app.doctorId) === String(doctorId))
    : [];
};

export const updateAppointmentStatus = async (
  id: number | string,
  status: string,
  doctorMessage?: string
) => {
  const payload: any = { status };
  if (doctorMessage) payload.doctorMessage = doctorMessage;
  const res = await fetch(`${API}/appointments/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
};

export const updateAppointmentNote = async (id: number | string, doctorMessage: string) => {
  const payload: any = { doctorMessage };
  const res = await fetch(`${API}/appointments/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
};

export const checkAvailability = async (doctorId: number | string, date: string, time: string) => {
  const res = await fetch(`${API}/appointments?doctorId=${doctorId}&date=${date}&time=${time}`);
  return res.json();
};

export const deleteAppointment = async (id: string) => {
  await fetch(`${API}/appointments/${id}`, { method: "DELETE" });
};

export const updateAppointment = async (id: string, data: any) => {
  const res = await fetch(`${API}/appointments/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

export const getBookedSlots = async (doctorId: number | string, date: string) => {
  const res = await fetch(`${API}/appointments?doctorId=${doctorId}&date=${date}`);
  return res.json();
};

export const getUserById = async (id: string | number) => {
  if (!id || id === 'undefined') return null;
  const res = await fetch(`${API}/patients/${id}`);
  if (!res.ok) return null;
  return await res.json();
};

export const getAppointmentById = async (id: string | number) => {
  if (!id || id === 'undefined') return null;
  const res = await fetch(`${API}/appointments/${id}`);
  if (!res.ok) return null;
  return res.json();
};

// --- PRESCRIPTION APIs ---

export const getAllPrescriptions = async () => {
  const res = await fetch(`${API}/prescriptions`)
  if (!res.ok) throw new Error("Failed to fetch prescriptions")
  return res.json()
}

export const getPrescriptionsByPatient = async (patientId: string | number) => {
  const res = await fetch(`${API}/prescriptions`);
  const data = await res.json();
  return data.filter((p: any) => String(p.patientId) === String(patientId));
};

export const getPrescriptionsByDoctor = async (doctorId: string | number) => {
  if (!doctorId || doctorId === 'undefined') return [];
  const res = await fetch(`${API}/prescriptions?doctorId=${doctorId}`);
  if (!res.ok) return [];
  return res.json();
};

export const getPrescriptionByAppointmentId = async (appointmentId: string | number) => {
  if (!appointmentId || appointmentId === 'undefined') return null;
  const res = await fetch(`${API}/prescriptions?appointmentId=${appointmentId}`);
  if (!res.ok) return null;
  const data = await res.json();
  return data.length > 0 ? data[0] : null;
};

export const createPrescription = async (payload: any) => {
  const res = await fetch(`${API}/prescriptions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to create prescription");
  return res.json();
};

export const updatePrescription = async (id: string | number, payload: any) => {
  const res = await fetch(`${API}/prescriptions/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update prescription");
  return res.json();
};
