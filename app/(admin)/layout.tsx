"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import AdminSidebar from "./admin/adminSidebar/page";

export default function AdminLayout({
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
    if (user.role !== "admin") {
      router.replace("/");
    }
  }, [user, loading, router]);

  // Optional loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#F1F5F9]">
        <p className="text-gray-500 text-lg">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F1F5F9]">
      {/* SIDEBAR */}
      <AdminSidebar isOpen={isOpen} setIsOpen={setIsOpen} />

      {/* MAIN CONTENT */}
      <main
        className={`
          flex-1 min-w-0 px-4 pb-4 pt-20 sm:px-6 sm:pb-6 sm:pt-24 md:p-6 transition-all duration-300
          ml-0 print:ml-0 print:p-0 print:pt-0
          ${isOpen ? "md:ml-[256px]" : "md:ml-[80px]"}
        `}
      >
        {children}
      </main>
    </div>
  );
}

/*
Recommended Folder Structure:

app/
 ├── admin/
 │    ├── layout.tsx
 │    ├── dashboard/page.tsx
 │    ├── doctors/page.tsx
 │    ├── patients/page.tsx
 │    ├── appointments/page.tsx
 │    ├── departments/page.tsx
 │    ├── schedules/page.tsx
 │    ├── prescriptions/page.tsx
 │    ├── billing/page.tsx
 │    ├── reports/page.tsx
 │    ├── notifications/page.tsx
 │    ├── profile/page.tsx
 │    └── settings/page.tsx
*/
