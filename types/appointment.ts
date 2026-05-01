export type AppointmentStatus = "Pending" | "Completed" | "Accepted" | "Cancelled" | string;

export interface Appointment {
  id: string | number;
  patientId?: string | number;
  patientName: string;
  doctorId?: string | number;
  doctorName: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  specialty?: string;
}
