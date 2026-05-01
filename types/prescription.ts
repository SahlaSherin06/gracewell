export interface Prescription {
  id: string | number;
  appointmentId?: string | number;
  patientId?: string | number;
  doctorId?: string | number;
  doctorName: string;
  date?: string;
  diagnosis?: string;
}
