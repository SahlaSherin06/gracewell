"use client"

import Image from "next/image"
import { Phone, Mail, MapPin, HeartPulse, Brain, Bone, Baby, Ear, Stethoscope, Send } from "lucide-react"
import { useEffect, useRef } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

const departments = [
  { name: "Cardiology", phone: "+91 98765 11111", icon: HeartPulse },
  { name: "Neurology", phone: "+91 98765 22222", icon: Brain },
  { name: "Orthopedic", phone: "+91 98765 33333", icon: Bone },
  { name: "Pediatrics", phone: "+91 98765 44444", icon: Baby },
  { name: "ENT", phone: "+91 98765 55555", icon: Ear },
  { name: "General Medicine", phone: "+91 98765 66666", icon: Stethoscope },
]

export default function ContactPage() {
  const heroTextRef = useRef(null)
  const heroDescRef = useRef(null)
  const heroBgRef = useRef(null)
  const contactInfoRef = useRef(null)
  const deptSectionRef = useRef(null)
  const formSectionRef = useRef(null)
  const emergencyRef = useRef(null)
  const cardsRef = useRef<HTMLDivElement[]>([])

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero Animations
      gsap.fromTo(heroBgRef.current, { scale: 1.2 }, { scale: 1, duration: 2, ease: "power2.out" })
      gsap.from([heroTextRef.current, heroDescRef.current], { y: 60, opacity: 0, duration: 1, stagger: 0.2 })

      // Scroll Parallax 
      gsap.to(heroBgRef.current, {
        scale: 1.1,
        scrollTrigger: { trigger: ".hero-section", start: "top top", end: "bottom top", scrub: true }
      })
      gsap.to(".hero-content", {
        y: -40,
        scrollTrigger: { trigger: ".hero-section", start: "top top", end: "bottom top", scrub: true }
      })

      // Section Animations
      gsap.from(contactInfoRef.current, { scrollTrigger: { trigger: contactInfoRef.current, start: "top 80%" }, y: 40, opacity: 0, duration: 1 })
      
      gsap.fromTo(cardsRef.current, 
        { opacity: 0, y: 50 }, 
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, scrollTrigger: { trigger: deptSectionRef.current, start: "top 80%", toggleActions: "play none none none" } }
      )

      gsap.from(formSectionRef.current, { scrollTrigger: { trigger: formSectionRef.current, start: "top 80%" }, x: -60, opacity: 0, duration: 1 })
      gsap.from(emergencyRef.current, { scrollTrigger: { trigger: emergencyRef.current, start: "top 85%" }, scale: 0.9, opacity: 0, duration: 1 })
    })
    return () => ctx.revert()
  }, [])

  return (
    <main className="bg-[#F8FAFC] min-h-screen">
      <section className="hero-section relative h-[420px] flex items-center justify-center overflow-hidden">
        <div ref={heroBgRef} className="absolute inset-0">
          <Image src="https://images.unsplash.com/photo-1586773860418-d37222d8fce3" alt="Hospital" fill className="object-cover" priority />
        </div>
        <div className="absolute inset-0 bg-[#1E3A5F]/75"></div>
        <div className="hero-content relative z-10 text-white text-center px-4 max-w-3xl">
          <h1 ref={heroTextRef} className="text-4xl md:text-6xl font-bold mb-4">Contact <span className="inline-block text-blue-500">GraceWell Hospital</span></h1>
          <p ref={heroDescRef} className="text-blue-100 text-lg md:text-xl">Reach out for appointments, medical inquiries, or emergency support.</p>
        </div>
      </section>

      <section ref={contactInfoRef} className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-2xl shadow-md border text-center"><MapPin className="mx-auto text-[#1E3A5F] mb-4" size={34} /><h3 className="text-xl text-gray-800 font-semibold mb-2">Hospital Address</h3><p className="text-slate-600">Gracewell Hospital <br /> Calicut, Kerala, India</p></div>
        <div className="bg-white p-8 rounded-2xl shadow-md border text-center"><Phone className="mx-auto text-[#1E3A5F] mb-4" size={34} /><h3 className="text-xl text-gray-800 font-semibold mb-2">Main Contact</h3><p className="text-slate-600">+91 98765 43210 <br /> +91 98765 87654</p></div>
        <div className="bg-white p-8 rounded-2xl shadow-md border text-center"><Mail className="mx-auto text-[#1E3A5F] mb-4" size={34} /><h3 className="text-xl text-gray-800 font-semibold mb-2">Email Address</h3><p className="text-slate-600">info@gracewell.com <br /> support@gracewell.com</p></div>
      </section>

      <section ref={deptSectionRef} className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="text-3xl font-bold text-center text-slate-800 mb-12">Department Contact Numbers</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {departments.map((dept, index) => {
            const Icon = dept.icon
            return (
              <div key={index} ref={(el) => { if (el) cardsRef.current[index] = el }} className="bg-white p-7 rounded-2xl shadow-sm border hover:shadow-xl transition-all">
                <div className="bg-slate-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4"><Icon className="text-[#1E3A5F]" size={26} /></div>
                <h3 className="font-bold text-lg text-slate-800">{dept.name}</h3>
                <p className="text-slate-600 flex items-center gap-2"><Phone size={16} className="text-blue-600" /> {dept.phone}</p>
              </div>
            )
          })}
        </div>
      </section>

      <section ref={formSectionRef} className="max-w-6xl mx-auto px-6 pb-24 grid md:grid-cols-2 gap-10">
        <div className="bg-white p-10 rounded-3xl shadow-lg">
          <h2 className="text-2xl font-bold text-slate-800 mb-8">Send a Message</h2>
          <form className="space-y-5">
            <input type="text" placeholder="Full Name" className="w-full text-gray-900 border rounded-xl px-5 py-4 outline-none" />
            <input type="email" placeholder="Email Address" className="w-full text-gray-900  border rounded-xl px-5 py-4 outline-none" />
            <textarea rows={4} placeholder="Your Message" className="w-full text-gray-900 border rounded-xl px-5 py-4 outline-none" />
            <button className="w-full bg-[#1E3A5F] text-white py-4 rounded-xl font-bold">Send Message</button>
          </form>
        </div>
        <div className="rounded-3xl overflow-hidden shadow-xl h-[450px]">
          <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125218.4289835706!2d75.74311893345862!3d11.2587530869677!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba65938563a4157%3A0x73d327731c3fc667!2sKozhikode%2C%20Kerala!5e0!3m2!1sen!2sin!4v1700000000000" className="w-full h-full" />
        </div>
      </section>

      <section ref={emergencyRef} className="bg-slate-900 text-white text-center py-20">
        <h2 className="text-3xl font-black mb-4">24/7 Emergency Support</h2>
        <a href="tel:+919876500000" className="inline-block bg-red-700 text-white px-10 py-5 rounded-2xl text-3xl font-black">+91 98765 00000</a>
      </section>
    </main>
  )
}