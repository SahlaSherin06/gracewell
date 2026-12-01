
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Phone, Clock, MapPin, Menu, X } from "lucide-react";
import { gsap } from "gsap";
import { useAuth } from "@/context/authContext"; 

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const headerRef = useRef(null);
  const actionBtnRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from(headerRef.current, {
        y: -100,
        duration: 1,
      })
      .from(".contact-item", {
        opacity: 0,
        y: -20,
        stagger: 0.15,
        duration: 0.8,
      }, "-=0.5")
      .from(".nav-link", {
        opacity: 0,
        x: -20,
        stagger: 0.1,
        duration: 0.6,
      }, "-=0.8")
      .from(actionBtnRef.current, {
        scale: 0.8,
        opacity: 0,
        duration: 0.5,
        ease: "back.out(1.7)",
      }, "-=0.4");
    });

    return () => ctx.revert();
  }, []);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const linkStyle = (path: string) =>
    pathname === path
      ? "text-white font-bold"
      : "text-white/70 hover:text-white transition-colors";

  // ✅ ROLE BASED DASHBOARD (FIXED ADMIN ROUTE)
  const goDashboard = () => {
    if (!user) return;

    if (user.role === "doctor") router.push("/doctor/doctordashboard");
    else if (user.role === "admin") router.push("/admin/admindashboard");
    else router.push("/patientdashboard");
  };

  return (
    <header ref={headerRef} className="w-full bg-white font-sans sticky top-0 z-50 shadow-sm">
      
      {/* TOP BAR */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center border-b border-slate-50">
        <Link href="/" className="flex items-center">
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tighter text-[#1E3A5F]">
            GRACE<span className="text-[#3B82F6]">WELL</span>
          </h1>
        </Link>

        {/* DESKTOP CONTACT */}
        <div className="hidden lg:flex items-center gap-8">
          <div className="contact-item flex items-center gap-3">
            <div className="bg-blue-50 p-2 rounded-full text-[#3B82F6]">
              <Phone size={16} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#1E3A5F] uppercase">Emergency</p>
              <p className="text-[12px] font-semibold text-[#3B82F6]">(237) 681-812-255</p>
            </div>
          </div>

          <div className="contact-item flex items-center gap-3">
            <div className="bg-blue-50 p-2 rounded-full text-[#1E3A5F]">
              <Clock size={16} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#1E3A5F] uppercase">Work Hour</p>
              <p className="text-[12px] font-semibold text-[#3B82F6]">09:00 - 20:00</p>
            </div>
          </div>

          <div className="contact-item flex items-center gap-3">
            <div className="bg-blue-50 p-2 rounded-full text-[#3B82F6]">
              <MapPin size={16} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-[#1E3A5F] uppercase">Location</p>
              <p className="text-[12px] font-semibold text-[#3B82F6]">Calicut</p>
            </div>
          </div>
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          aria-label="Toggle navigation menu"
          className="lg:hidden text-[#1E3A5F] p-1"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* NAV */}
      <nav className="bg-[#1E3A5F] text-white">
        <div className="hidden lg:flex max-w-7xl mx-auto px-4 sm:px-6 h-12 justify-between items-center">

          {/* DESKTOP LINKS */}
          <div className="hidden lg:flex gap-6 text-[12px] uppercase">
            <Link href="/" className={`${linkStyle("/")} nav-link`}>Home</Link>
            <Link href="/about" className={`${linkStyle("/about")} nav-link`}>About</Link>
            <Link href="/services" className={`${linkStyle("/services")} nav-link`}>Services</Link>
            <Link href="/doctors" className={`${linkStyle("/doctors")} nav-link`}>Doctors</Link>
            <Link href="/contact" className={`${linkStyle("/contact")} nav-link`}>Contact</Link>
          </div>

          {/* ACTION BUTTONS */}
          <div ref={actionBtnRef} className="hidden lg:flex items-center gap-2">

            <button
              onClick={() => router.push("/appointments")}
              className="bg-[#3B82F6] hover:bg-blue-600 text-white px-4 py-1.5 rounded-full text-[11px]"
            >
              Book Appointment
            </button>

            {user && (
              <button
                onClick={goDashboard}
                className="border border-white/30 px-4 py-1.5 rounded-full text-[11px] hover:bg-white hover:text-[#1E3A5F]"
              >
                My Dashboard
              </button>
            )}

            {user ? (
              <button
                onClick={handleLogout}
                className="border border-white/30 px-4 py-1.5 rounded-full text-[11px] hover:bg-red-500"
              >
                Logout
              </button>
            ) : (
              <Link
                href="/login"
                className="border border-white/30 px-4 py-1.5 rounded-full text-[11px] hover:bg-white hover:text-[#1E3A5F]"
              >
                Login
              </Link>
            )}
          </div>
        </div>

        {/* MOBILE MENU */}
        {menuOpen && (
          <div className="lg:hidden bg-[#1E3A5F] px-4 pb-6 flex flex-col gap-3 text-sm border-t border-white/10 pt-4">

            <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
            <Link href="/about" onClick={() => setMenuOpen(false)}>About</Link>
            <Link href="/services" onClick={() => setMenuOpen(false)}>Services</Link>
            <Link href="/doctors" onClick={() => setMenuOpen(false)}>Doctors</Link>
            <Link href="/contact" onClick={() => setMenuOpen(false)}>Contact</Link>

            <button
              onClick={() => {
                if (user) router.push("/appointments");
                else router.push("/login?redirect=/appointments");
                setMenuOpen(false);
              }}
              className="bg-[#3B82F6] py-2.5 rounded-lg"
            >
              Book Appointment
            </button>

            {user && (
              <button
                onClick={() => {
                  goDashboard();
                  setMenuOpen(false);
                }}
                className="border border-white/30 py-2.5 rounded-lg"
              >
                My Dashboard
              </button>
            )}

            {user ? (
              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="border border-white/30 py-2.5 rounded-lg hover:bg-red-500"
              >
                Logout
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="border border-white/30 py-2.5 rounded-lg text-center"
              >
                Login
              </Link>
            )}
          </div>
        )}
      </nav>
    </header>
  );
}
