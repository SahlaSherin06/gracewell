"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import DoctorSidebar from "./doctor/DoctorSidebar/page";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const { user, loading } = useAuth();
  const router = useRouter();

  // ✅ PROTECTION LOGIC
  useEffect(() => {
    if (loading) return;

    // Not logged in
    if (!user) {
      router.replace("/login");
      return;
    }

    // Wrong role
    if (user.role !== "doctor") {
      router.replace("/");
    }
  }, [user, loading, router]);

  // Optional loading state
  if (loading) return <p>Loading...</p>;

  return (
    //  <ProtectedRoute>
    <div className="flex min-h-screen bg-[#F1F5F9]">

      {/* SIDEBAR */}
      <DoctorSidebar isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* MAIN CONTENT */}
      <main
        className={`
            flex-1 p-4 sm:p-6 transition-all duration-300
            ml-0
            ${isOpen ? "md:ml-[256px]" : "md:ml-[80px]"}
          `}
      >
        {children}
      </main>

    </div>
    //  </ProtectedRoute>
  );
}