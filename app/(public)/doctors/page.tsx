"use client"

import { useState, useEffect, useLayoutEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { getAllDoctors } from "@/lib/api"
import { Doctor } from "@/types/doctor"
import { Search } from "lucide-react"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

const specialties = [
  "All", "Cardiology", "Neurology", "Orthopedic", "Pediatrics", "ENT", "General Medicine"
]

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("All")
  const [search, setSearch] = useState("")

  const containerRef = useRef(null)

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const data = await getAllDoctors()
        setDoctors(data)
      } catch (error) {
        console.error("Failed to fetch doctors:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchDoctors()
  }, [])

  const filteredDoctors = doctors.filter((dr) => {
    const matchesFilter = filter === "All" || (dr.specialty || "").toLowerCase() === filter.toLowerCase()
    const matchesSearch =
      (dr.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (dr.specialty || "").toLowerCase().includes(search.toLowerCase())

    return matchesFilter && matchesSearch
  })

  useLayoutEffect(() => {
    if (loading) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-bg",
        { scale: 1.2, opacity: 0 },
        { scale: 1, opacity: 1, duration: 2, ease: "power3.out" }
      )

      gsap.from(".hero-title", {
        y: 60,
        opacity: 0,
        duration: 1,
        delay: 0.3,
        ease: "power4.out"
      })

      gsap.from(".hero-desc", {
        y: 40,
        opacity: 0,
        duration: 1,
        delay: 0.6,
        ease: "power3.out"
      })

      gsap.from(".controls-area", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        delay: 0.8,
        ease: "power2.out"
      })

      const cards = gsap.utils.toArray(".dr-card", containerRef.current)
      cards.forEach((card: any) => {
        gsap.fromTo(
          card,
          { y: 24, scale: 0.98 },
          {
            y: 0,
            scale: 1,
            duration: 0.5,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: card,
              start: "top 96%",
              once: true
            }
          }
        )
      })
    }, containerRef)

    return () => ctx.revert()
  }, [loading])

  return (
    <main ref={containerRef} className="min-h-screen bg-[#F8FAFC] overflow-x-hidden">
      {/* HERO SECTION */}
      <section className="relative h-[400px] flex items-center justify-center overflow-hidden">
        <Image
          src="https://i.pinimg.com/1200x/8c/5e/fc/8c5efc9345ab30103c6840f77876bef0.jpg"
          alt="Doctors"
          fill
          priority
          className="hero-bg object-cover"
        />
        <div className="absolute inset-0 bg-[#1E3A5F]/50"></div>
        <div className="relative z-10 text-white text-center px-4">
          <h1 className="hero-title text-4xl md:text-5xl font-bold">
            Meet Our <span className="inline-block text-blue-500">Doctors</span>
          </h1>
          <p className="hero-desc text-blue-100 mt-2">
            Our experienced medical professionals are here to help you.
          </p>
        </div>
      </section>

      {/* SEARCH + FILTER */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="controls-area flex flex-col gap-8 mb-12">
          <div className="max-w-md mx-auto w-full">
            <div className="relative">
              <input
                type="text"
                placeholder="Search doctor..."
                className="w-full pl-12 pr-4 py-4 rounded-2xl border text-gray-600 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 outline-none transition-all shadow-sm"
                onChange={(e) => setSearch(e.target.value)}
              />
              <Search className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {specialties.map((spec) => (
              <button
                key={spec}
                onClick={() => setFilter(spec)}
                className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300
                ${
                  filter === spec
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-blue-400 hover:text-blue-600"
                }`}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>

        {/* DOCTOR LIST */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDoctors.map((dr) => (
              <div
                key={dr.id}
                className="dr-card bg-white rounded-3xl overflow-hidden border border-slate-100 hover:shadow-xl transition-shadow duration-300 flex flex-col"
              >
                <div className="relative aspect-[4/5] w-full bg-slate-100">
                  <Image
                    src={dr.image || "/default.png"}
                    alt={dr.name || "Doctor"}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                    loading="lazy"
                    unoptimized
                  />
                </div>

                <div className="p-6 flex flex-col flex-grow text-center">
                  <p className="text-blue-600 font-bold text-xs uppercase tracking-widest mb-1">
                    {dr.specialty}
                  </p>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">
                    {dr.name}
                  </h3>
                  <div className="space-y-1 mb-6 text-slate-500 text-sm">
                    <p className="font-medium">🎓 {dr.qualification ?? "MBBS, MD"}</p>
                    <p>📅 {dr.exp} Experience</p>
                  </div>

                  <div className="mt-auto flex flex-col gap-2">
                    <Link
                      href={`/doctors/${dr.id}`}
                      className="w-full bg-slate-50 text-slate-700 py-3 rounded-xl font-bold text-sm hover:bg-slate-100 transition-colors text-center"
                    >
                      View Profile
                    </Link>

                    <Link
                      href={`/appointments?doctorId=${dr.id}`}
                      className="w-full bg-[#1E3A5F] text-white py-3 rounded-xl font-bold text-sm hover:bg-blue-800 transition-colors text-center"
                    >
                      Book Appointment
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filteredDoctors.length === 0 && (
          <div className="text-center py-20 text-slate-400">
            No doctors found.
          </div>
        )}
      </section>
    </main>
  ) 
}