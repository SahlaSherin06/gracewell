export interface Doctor {
  id: number;
  name: string;
  specialty: string;
  qualification: string;
  exp: string;
  image: string;
  hospital: string;
  bio: string;
  education: string[];
  experience: { role: string; period: string }[];
  availability: { day: string; time: string }[];
  reviews: string[];
  handlesEmergency: boolean;
}