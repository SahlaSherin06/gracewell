// "use client";

// import { useAuth } from "@/context/authContext";
// import { useRouter, usePathname } from "next/navigation";
// import { useEffect } from "react";
// import { Loader2 } from "lucide-react";

// export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
//   const { user, loading, justLoggedOut } = useAuth();
//   const router = useRouter();
//   const pathname = usePathname();

//   // ✅ ROUTE GROUPS BY ROLE
//   const patientRoutes = [
//     "/patientdashboard",
//     "/appointments",
//     "/bookappointments",
//     "/profile",
//   ];

//   const doctorRoutes = [
//     "/doctordashboard",
//     "/doctor",
//     "/prescriptions",
//     "/patients",
//   ];

//   const adminRoutes = [
//     "/admindashboard",
//     "/admin",
//   ];

//   // 🔍 Detect current route type
//   const isPatientRoute = patientRoutes.some((r) => pathname.startsWith(r));
//   const isDoctorRoute = doctorRoutes.some((r) => pathname.startsWith(r));
//   const isAdminRoute = adminRoutes.some((r) => pathname.startsWith(r));

//   const isProtected = isPatientRoute || isDoctorRoute || isAdminRoute;

//   useEffect(() => {
//     if (!loading && !user && isProtected && !justLoggedOut) {
//       router.replace("/login");
//       return;
//     }

//     // 🚨 ROLE CHECK LOGIC
// if (user && isProtected) {
//   // if (isPatientRoute && user.role !== "patient") {
//   //   router.replace("/" + user.role + "dashboard");
//   // }

//   if (isDoctorRoute && user.role !== "doctor") {
//     router.replace("/" + user.role + "dashboard");
//   }

//   if (isAdminRoute && user.role !== "admin") {
//     router.replace("/" + user.role + "dashboard");
//   }
// }
//   }, [user, loading, justLoggedOut, isProtected, pathname, router]);

//   // ⏳ LOADING UI
//   if (loading) {
//     return (
//       <div className="h-screen w-full flex items-center justify-center">
//         <Loader2 className="animate-spin text-blue-600" size={40} />
//       </div>
//     );
//   }

//   // 🚫 BLOCK ACCESS BEFORE AUTH CHECK FINISHES
//   if (!user && isProtected) return null;

//   return <>{children}</>;
// }