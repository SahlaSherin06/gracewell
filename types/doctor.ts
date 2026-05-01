export interface Doctor {
  id: string | number;
  name: string;
  email?: string;
  phone?: string;
  specialty?: string;
  qualification?: string;
  exp?: string;
  image?: string;
  hospital?: string;
  bio?: string;
  education?: string[];
  experience?: { role?: string; roles?: string; period?: string }[];
  availability?: { day: string; time: string }[];
  scheduleConfig?: {
    workingDays: string[];
    startTime: string;
    endTime: string;
    slotDuration: number;
    breaks: { id: number; start: string; end: string; title: string }[];
    holidays: { id: number; date: string; reason: string; status?: string }[];
    blockedSlots?: string[];
  };
  reviews?: string[];
  handlesEmergency?: boolean;
}
