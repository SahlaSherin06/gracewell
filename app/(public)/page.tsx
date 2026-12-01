
// "use client";

// import { useState, useEffect } from "react";
// import { getAllDoctors } from "@/lib/api";
// import { Doctor } from "@/types/doctor";

// import { ScrollTrigger } from "gsap/ScrollTrigger";
// import gsap from "gsap";
// import HomeSectionOne from "./components/home/HomeSectionOne";
// import HomeSectionTwo from "./components/home/HomeSectionTwo";

// gsap.registerPlugin(ScrollTrigger);

// export default function Home() {

//   const [doctors, setDoctors] = useState<Doctor[]>([]); 
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     getAllDoctors().then((data: Doctor[]) => { 
//       setDoctors(data.slice(0, 3)); 
//       setLoading(false); 
//     });
//   }, []);

//   return (
//     <main className="min-h-screen bg-[#F8FAFC]">
//       <HomeSectionOne />
//       <HomeSectionTwo doctors={doctors} loading={loading} />
//     </main>
//   );
// }


"use client";

import { useState, useEffect } from "react";
import { getAllDoctors } from "@/lib/api";
import { Doctor } from "@/types/doctor";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import HomeSectionOne from "./components/home/HomeSectionOne";
import HomeSectionTwo from "./components/home/HomeSectionTwo";

import { useAuth } from "@/context/authContext";
import { useRouter } from "next/navigation";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {

  const { user } = useAuth();          // ✅ added
  const router = useRouter();          // ✅ added

  const [doctors, setDoctors] = useState<Doctor[]>([]); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    // ✅ ROLE-BASED REDIRECT (IMPORTANT)
    if (user?.role === "doctor") {
      router.replace("/doctor/doctordashboard");
      return;
    }


    getAllDoctors()
      .then((data: Doctor[]) => {
        setDoctors(data.slice(0, 3));
      })
      .catch((error) => {
        console.error("Failed to fetch doctors:", error);
      })
      .finally(() => {
        setLoading(false);
      });

  }, [user]);

  return (
    <main className="min-h-screen bg-[#F8FAFC] overflow-x-hidden">
      <HomeSectionOne />
      <HomeSectionTwo doctors={doctors} loading={loading} />
    </main>
  );
}