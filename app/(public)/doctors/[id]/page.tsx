"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getAllDoctors } from "@/lib/api";

gsap.registerPlugin(ScrollTrigger);

export default function DoctorDetailsPage() {
  const params = useParams();
  const id = params.id;
  const containerRef = useRef(null);

  const [doctor, setDoctor] = useState<any | null>(null);
  const [allDoctors, setAllDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);

  // 1. Force Scroll to Top
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const doctors = await getAllDoctors();
        const foundDoctor = doctors.find((d: any) => d.id.toString() === id);
        setDoctor(foundDoctor || null);
        setAllDoctors(doctors);
      } catch (error) {
        console.error("Error fetching doctor:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  useEffect(() => {
    if (loading || !doctor) return;

    const ctx = gsap.context(() => {
      // Hero Animation
      gsap.from(".hero-section", { 
        y: 40, 
        opacity: 0, 
        duration: 0.8, 
        ease: "power3.out" 
      });
      
      // Section Stagger Animation
      gsap.from(".content-section", {
        y: 40,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        scrollTrigger: { 
          trigger: ".content-grid", 
          start: "top 90%", // Trigger slightly earlier
        }
      });
    }, containerRef);

    return () => ctx.revert();
  }, [loading, doctor]);

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-[#F8FAFC]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
    </div>
  );
  
  if (!doctor) return (
    <div className="flex h-screen items-center justify-center bg-[#F8FAFC] text-slate-600 font-bold">
      Doctor not found
    </div>
  );

  const relatedDoctors = allDoctors.filter(d => d.specialty === doctor.specialty && d.id.toString() !== id).slice(0, 3);

  return (
    <main ref={containerRef} className="bg-[#F8FAFC] min-h-screen py-10 px-6 text-slate-800">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* HERO SECTION */}
        <section className="hero-section bg-white rounded-3xl p-8 shadow-sm flex flex-col md:flex-row gap-8 items-start border border-slate-100">
          <div className="relative w-full md:w-1/3 aspect-[4/5] rounded-2xl overflow-hidden shadow-md bg-slate-100">
            <Image 
              src={doctor.image || "https://via.placeholder.com/400x500?text=No+Image"} 
              alt={doctor.name || "Doctor"} 
              fill 
              className="object-cover" 
              priority // High priority image loading
            />
          </div>
          <div className="flex-grow">
            <h1 className="text-4xl font-bold">👨‍⚕️ {doctor.name}</h1>
            <p className="text-blue-600 font-bold text-lg mt-1">{doctor.specialty}</p>
            <div className="mt-4 space-y-2 text-slate-600">
              <p>🎓 <strong>Qualification:</strong> {doctor.qualification}</p>
              <p>📅 <strong>Experience:</strong> {doctor.exp}</p>
              <p>🏥 <strong>Hospital:</strong> {doctor.hospital || "General Hospital"}</p>
              {doctor.handlesEmergency && <p className="text-red-500 font-bold italic">⚡ Available for Emergencies</p>}
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href={`/appointments?doctorId=${doctor.id}`} className="bg-[#1E3A5F] text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-800 transition shadow-md">
                Book Appointment
              </Link>
              <Link
                href="/doctors"
                className="bg-slate-100 px-8 py-3 rounded-xl font-bold hover:bg-slate-200 inline-block transition"
              >
                Back to Doctors
              </Link>
            </div>
          </div>
        </section>

        {/* CONTENT GRID */}
        <div className="content-grid grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-8">
            <section className="content-section bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <h2 className="text-2xl font-bold mb-4">About {doctor.name}</h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">{doctor.bio}</p>
            </section>

            <section className="content-section bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <h2 className="text-2xl font-bold mb-4">Education & Experience</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="font-bold text-blue-600 mb-2">Education</h3>
                  {doctor.education?.map((e: string, i: number) => <p key={i} className="text-slate-600 mb-1">• {e}</p>)}
                </div>
                <div className="border-t pt-4">
                  <h3 className="font-bold text-blue-600 mb-2">Professional Experience</h3>
                  {doctor.experience?.map((exp: any, i: number) => (
                    <div key={i} className="mb-3">
                      <p className="font-semibold text-slate-800">{exp.role}</p>
                      <p className="text-sm text-slate-500 font-medium">{exp.period}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          <aside className="content-section space-y-8">
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h2 className="text-xl font-bold mb-4">Available Timings</h2>
              {doctor.scheduleConfig?.workingDays ? (
                doctor.scheduleConfig.workingDays.map((day: string, i: number) => (
                  <div key={i} className="flex justify-between border-b last:border-0 py-3 text-sm">
                    <span className="font-bold text-slate-700">{day}</span>
                    <span className="text-blue-600 font-semibold">
                      {doctor.scheduleConfig.startTime} - {doctor.scheduleConfig.endTime}
                    </span>
                  </div>
                ))
              ) : (
                doctor.availability?.map((slot: any, i: number) => (
                  <div key={i} className="flex justify-between border-b last:border-0 py-3 text-sm">
                    <span className="font-bold text-slate-700">{slot.day}</span>
                    <span className="text-blue-600 font-semibold">{slot.time}</span>
                  </div>
                ))
              )}
            </div>
            
            <div id="reviews" className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
              <h2 className="text-xl font-bold mb-4">Patient Reviews</h2>
              
              <div className="mb-6">
                <div className="flex gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={20}
                      onClick={() => setRating(star)}
                      className={`cursor-pointer transition-colors ${star <= rating ? "fill-yellow-400 text-yellow-400" : "text-slate-300"}`}
                    />
                  ))}
                </div>
                <textarea 
                  id="review-input"
                  rows={3} 
                  placeholder="Write a review..." 
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none mb-3"
                ></textarea>
                <button 
                  onClick={async () => {
                    const input = document.getElementById("review-input") as HTMLTextAreaElement;
                    const text = input.value.trim();
                    if (!text) return;
                    
                    const newReview = { text, rating };
                    const newReviews = [...(doctor.reviews || []), newReview];
                    
                    try {
                      const res = await fetch(`http://localhost:5000/doctors/${doctor.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ reviews: newReviews })
                      });
                      
                      if (res.ok) {
                        setDoctor({ ...doctor, reviews: newReviews });
                        input.value = "";
                        setRating(5);
                      }
                    } catch (err) {
                      console.error("Failed to add review", err);
                    }
                  }}
                  className="w-full bg-[#1E3A5F] text-white py-2 rounded-xl text-sm font-bold hover:bg-blue-800 transition-colors"
                >
                  Submit Review
                </button>
              </div>

              <div className="space-y-4 max-h-[360px] overflow-y-auto pr-2 custom-scrollbar">
                {doctor.reviews && doctor.reviews.length > 0 ? (
                  doctor.reviews.map((r: any, i: number) => {
                    const reviewText = typeof r === "string" ? r : r.text;
                    const reviewRating = typeof r === "string" ? 5 : (r.rating || 5);
                    return (
                      <div key={i} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="flex gap-1 mb-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={14}
                              className={star <= reviewRating ? "fill-yellow-400 text-yellow-400" : "text-slate-300"}
                            />
                          ))}
                        </div>
                        <p className="text-sm italic text-slate-600">"{reviewText}"</p>
                      </div>
                    );
                  }).reverse()
                ) : (
                  <p className="text-sm text-slate-500 italic">No reviews yet. Be the first to add one!</p>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* RELATED DOCTORS */}
        <section className="content-section mt-12 pb-10">
          <h2 className="text-2xl font-bold mb-6">Other {doctor.specialty} Specialists</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedDoctors.map((d: any) => (
              <Link href={`/doctors/${d.id}`} key={d.id} className="bg-white p-4 rounded-3xl border border-slate-100 hover:shadow-xl transition-all group">
                <div className="relative aspect-video rounded-2xl overflow-hidden mb-4 bg-slate-50">
                  <Image src={d.image} alt={d.name} fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <p className="font-bold text-lg text-slate-800 group-hover:text-blue-600 transition-colors">{d.name}</p>
                <p className="text-sm text-slate-500 font-medium">{d.exp} Experience</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}