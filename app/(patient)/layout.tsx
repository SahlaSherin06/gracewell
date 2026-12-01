"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import PatientSidebar from "./components/PatientSidebar";

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const { user, loading } = useAuth();
  const router = useRouter();

  //  PROTECTION LOGIC
  useEffect(() => {
    if (loading) return;

    // Not logged in
    if (!user) {
      router.replace("/login");
      return;
    }

    // Wrong role
    if (user.role !== "patient") {
      router.replace("/");
    }
  }, [user, loading, router]);

  // Optional loading state
  if (loading) return <p>Loading...</p>;

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">

      {/*  SIDEBAR */}
      <PatientSidebar isOpen={isOpen} setIsOpen={setIsOpen} />

      {/*  MAIN CONTENT */}
      <main
        className={`
            flex-1 min-w-0 overflow-x-hidden p-3 pt-16 sm:p-6 sm:pt-16 md:pt-6 transition-all duration-300 ml-0
            ${isOpen ? "md:ml-[256px]" : "md:ml-[80px]"}
          `}
      >
        {children}
      </main>

    </div>
  );
}