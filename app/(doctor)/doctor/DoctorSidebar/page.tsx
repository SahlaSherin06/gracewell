// "use client";

// import { useEffect, useRef, useState } from "react";
// import Link from "next/link";
// import { usePathname, useRouter } from "next/navigation";
// import {
//   LayoutDashboard,
//   ClipboardList,
//   User,
//   Home,
//   LogOut,
//   Menu,
//   Hospital,
//   FileText,
//   Users,
//   CalendarDays,
// } from "lucide-react";
// import gsap from "gsap";
// import { useAuth } from "@/context/authContext";

// export default function DoctorSidebar({
//   isOpen,
//   setIsOpen,
// }: {
//   isOpen: boolean;
//   setIsOpen: (value: boolean) => void;
// }) {
//   const pathname = usePathname();
//   const router = useRouter();
//   const { logout } = useAuth();
//   const sidebarRef = useRef<HTMLDivElement>(null);

//   const [mobileOpen, setMobileOpen] = useState(false);

//   // 🎬 DESKTOP ANIMATION
//   useEffect(() => {
//     if (sidebarRef.current && window.innerWidth >= 768) {
//       gsap.to(sidebarRef.current, {
//         width: isOpen ? 256 : 80,
//         duration: 0.4,
//         ease: "power3.out",
//       });
//     }
//   }, [isOpen]);

//   // 🧭 DOCTOR MENU
//   const menuItems = [
//     { name: "Dashboard", icon: LayoutDashboard, path: "/doctor/doctordashboard" },
//     { name: "Appointments", icon: ClipboardList, path: "/drappointments" },
//     { name: "Patients", icon: Users, path: "/patients" },
//     { name: "Prescriptions", icon: FileText, path: "/prescriptions" },
//     { name: "Schedule", icon: CalendarDays, path: "/doctor/schedule" },
//     { name: "Profile", icon: User, path: "/doctorprofile" },
//     { name: "Back to Home", icon: Home, path: "/" },
//   ];

//   return (
//     <>
//       {/* 📱 MOBILE TOGGLE */}
//       <button
//         onClick={() => setMobileOpen(true)}
//         className="md:hidden fixed top-4 left-4 z-[200] bg-[#1E3A5F] text-white p-2 rounded-lg shadow-lg"
//       >
//         <Menu size={20} />
//       </button>

//       {/* 📱 OVERLAY */}
//       {mobileOpen && (
//         <div
//           className="fixed inset-0 bg-black/40 z-[150] md:hidden"
//           onClick={() => setMobileOpen(false)}
//         />
//       )}

//       {/* 🧭 SIDEBAR */}
//       <div
//         ref={sidebarRef}
//         className={`
//           fixed top-0 left-0 h-screen z-[200]
//           bg-[#1E3A5F] text-white shadow-2xl
//           border-r border-white/10
//           transition-transform duration-300
//           ${mobileOpen ? "translate-x-0 w-64" : "-translate-x-full md:translate-x-0 md:w-auto"}
//         `}
//         onMouseEnter={() => setIsOpen(true)}
//         onMouseLeave={() => setIsOpen(false)}
//       >
//         {/* 🔷 TOP */}
//         <div className="flex items-center h-20 px-4">
//           {!isOpen && !mobileOpen ? (
//             <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-blue-500 shadow-lg">
//               <Hospital size={22} />
//             </div>
//           ) : (
//             <h1 className="text-2xl font-black tracking-tight">
//               <span className="text-white">GRACE</span>
//               <span className="text-blue-400">WELL</span>
//             </h1>
//           )}

//           <Menu
//             className="md:hidden cursor-pointer ml-auto"
//             onClick={() => setMobileOpen(false)}
//           />
//         </div>

//         {/* 📌 MENU */}
//         <nav className="mt-6 space-y-2">
//           {menuItems.map((item, index) => {
//             const isActive = pathname === item.path;

//             return (
//               <Link
//                 key={index}
//                 href={item.path}
//                 onClick={() => setMobileOpen(false)}
//               >
//                 <div
//                   className={`flex items-center ${
//                     !isOpen && !mobileOpen ? "justify-center" : "px-5"
//                   } py-4 mx-2.5 rounded-xl transition-all duration-200
//                   ${
//                     isActive
//                       ? "bg-blue-500 shadow-lg"
//                       : "hover:bg-white/10"
//                   }`}
//                 >
//                   <item.icon
//                     size={22}
//                     className={`${
//                       isActive ? "text-white" : "text-blue-200"
//                     }`}
//                   />

//                   <span
//                     className={`whitespace-nowrap font-bold text-sm transition-all duration-300
//                     ${
//                       !isOpen && !mobileOpen
//                         ? "opacity-0 ml-0 -translate-x-4 w-0"
//                         : "opacity-100 ml-4"
//                     }
//                     ${isActive ? "text-white" : "text-blue-100"}`}
//                   >
//                     {item.name}
//                   </span>
//                 </div>
//               </Link>
//             );
//           })}
//         </nav>

//         {/* 🚪 LOGOUT */}
//         <div className="absolute bottom-6 w-full px-2">
//           <div
//             onClick={() => {
//               router.replace("/");
//               setTimeout(() => logout(), 0);
//             }}
//             className={`flex items-center ${
//               !isOpen && !mobileOpen ? "justify-center" : "px-5"
//             } py-3.5 mx-2 rounded-xl cursor-pointer hover:bg-red-500/10 text-red-400 transition-all duration-200 group`}
//           >
//             <LogOut
//               size={22}
//               className="group-hover:-translate-x-1 transition-transform"
//             />

//             <span
//               className={`font-bold text-sm transition-all duration-300
//               ${
//                 !isOpen && !mobileOpen
//                   ? "opacity-0 ml-0 w-0"
//                   : "opacity-100 ml-4"
//               }`}
//             >
//               Logout
//             </span>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }


"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  User,
  LogOut,
  Menu,
  Hospital,
  FileText,
  Users,
  CalendarDays,
} from "lucide-react";
import gsap from "gsap";
import { useAuth } from "@/context/authContext";

export default function DoctorSidebar({
  isOpen,
  setIsOpen,
}: {
  isOpen: boolean;
  setIsOpen: (value: boolean) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const sidebarRef = useRef<HTMLDivElement>(null);

  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (sidebarRef.current && window.innerWidth >= 768) {
      gsap.to(sidebarRef.current, {
        width: isOpen ? 256 : 80,
        duration: 0.4,
        ease: "power3.out",
      });
    }
  }, [isOpen]);

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/doctor/doctordashboard" },
    { name: "Appointments", icon: ClipboardList, path: "/doctor/drappointment" },
    { name: "Patients", icon: Users, path: "/doctor/patients" },
    { name: "Prescriptions", icon: FileText, path: "/doctor/prescription" },
    { name: "Schedule", icon: CalendarDays, path: "/doctor/doctorschedule" },
    { name: "Profile", icon: User, path: "/doctor/doctorprofile" },
  ];

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-[200] bg-[#1E3A5F] text-white p-2 rounded-lg shadow-lg"
      >
        <Menu size={20} />
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-[150] md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div
        ref={sidebarRef}
        className={`
          fixed top-0 left-0 h-screen z-[200]
          bg-[#1E3A5F] text-white shadow-2xl
          border-r border-white/10
          transition-transform duration-300
          ${mobileOpen ? "translate-x-0 w-64" : "-translate-x-full md:translate-x-0 md:w-auto"}
        `}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
      >
        <div className="flex items-center h-20 px-4">
          {!isOpen && !mobileOpen ? (
            <div className="w-12 h-12 flex items-center justify-center rounded-xl bg-blue-500 shadow-lg">
              <Hospital size={22} />
            </div>
          ) : (
            <h1 className="text-2xl font-black tracking-tight">
              <span className="text-white">GRACE</span>
              <span className="text-blue-400">WELL</span>
            </h1>
          )}

          <Menu
            className="md:hidden cursor-pointer ml-auto"
            onClick={() => setMobileOpen(false)}
          />
        </div>

        <nav className="mt-6 space-y-2">
          {menuItems.map((item, index) => {
            const isActive = pathname === item.path;

            return (
              <Link
                key={index}
                href={item.path}
                onClick={() => setMobileOpen(false)}
              >
                <div
                  className={`flex items-center ${
                    !isOpen && !mobileOpen ? "justify-center" : "px-5"
                  } py-4 mx-2.5 rounded-xl transition-all duration-200
                  ${
                    isActive
                      ? "bg-blue-500 shadow-lg"
                      : "hover:bg-white/10"
                  }`}
                >
                  <item.icon
                    size={22}
                    className={`${
                      isActive ? "text-white" : "text-blue-200"
                    }`}
                  />

                  <span
                    className={`whitespace-nowrap font-bold text-sm transition-all duration-300
                    ${
                      !isOpen && !mobileOpen
                        ? "opacity-0 ml-0 -translate-x-4 w-0"
                        : "opacity-100 ml-4"
                    }
                    ${isActive ? "text-white" : "text-blue-100"}`}
                  >
                    {item.name}
                  </span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-6 w-full px-2">
          <div
            onClick={() => {
              router.replace("/");
              setTimeout(() => logout(), 0);
            }}
            className={`flex items-center ${
              !isOpen && !mobileOpen ? "justify-center" : "px-5"
            } py-3.5 mx-2 rounded-xl cursor-pointer hover:bg-red-500/10 text-red-400 transition-all duration-200 group`}
          >
            <LogOut
              size={22}
              className="group-hover:-translate-x-1 transition-transform"
            />

            <span
              className={`font-bold text-sm transition-all duration-300
              ${
                !isOpen && !mobileOpen
                  ? "opacity-0 ml-0 w-0"
                  : "opacity-100 ml-4"
              }`}
            >
              Logout
            </span>
          </div>
        </div>
      </div>
    </>
  );
}