"use client";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { Stethoscope, ChevronRight, Award, Users, Activity, Star, MapPin, Phone, Clock } from "lucide-react";
import { Doctor } from "@/types/doctor";

gsap.registerPlugin(ScrollTrigger);

interface HomeSectionTwoProps {
  doctors: Doctor[];
  loading: boolean;
}

export default function HomeSectionTwo({ doctors, loading }: HomeSectionTwoProps) {

  const container = useRef(null);

useGSAP(() => {

  /* SECTION REVEAL  */
  gsap.utils.toArray(".animate-section").forEach((section: any) => {

    gsap.fromTo(
      section,
      { y: 80, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 88%",
          toggleActions: "play none none none"
        }
      }
    );

    /* CHILD CARD STAGGER */
    const cards = section.querySelectorAll(".group, .testimonial-card, .stat-card");

    if (cards.length > 0) {
      gsap.from(cards, {
        y: 60,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: "power2.out",
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
        }
      });
    }

  });
  /* TEXT ANIMATION */
  gsap.utils.toArray("h2, h3, p").forEach((text: any) => {
    gsap.from(text, {
      y: 30,
      opacity: 0,
      duration: 0.6,
      ease: "power2.out",
      scrollTrigger: {
        trigger: text,
        start: "top 92%",
      },
    });
  });

  /* STATS COUNTER  */
  gsap.utils.toArray(".stat-card").forEach((card: any) => {

    const stat = card.querySelector(".text-3xl");

    if (!stat) return;

    const value = parseInt(stat.innerText);

    gsap.fromTo(
      stat,
      { innerText: 0 },
      {
        innerText: value,
        duration: 2.5,
        snap: { innerText: 1 },
        ease: "power1.out",
        scrollTrigger: {
          trigger: card,
          start: "top 90%",
        },
        onUpdate: function () {
          stat.innerText = Math.floor(stat.innerText) + "+";
        }
      }
    );

  });


  setTimeout(() => {
    ScrollTrigger.refresh();
  }, 500);

}, { scope: container, dependencies: [loading] });

  return (
    <div ref={container}>
      <>
      <section className="animate-section max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 bg-blue-100 px-4 py-2 rounded-full mb-4">
            <Stethoscope size={16} className="text-[#2563EB]" />
            <span className="text-sm font-medium text-[#1E3A5F]">Our Doctors</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1E3A5F] mb-4">Meet Our Medical Specialists</h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl shadow-lg p-6 animate-pulse">
                <div className="h-64 bg-slate-200 rounded-xl mb-4"></div>
                <div className="h-6 bg-slate-200 rounded w-3/4 mb-2"></div>
              </div>
            ))}
          </div>
        ) : doctors.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-600">
            <p className="mb-4">Specialist profiles are currently unavailable.</p>
            <Link href="/doctors" className="inline-flex items-center gap-1 text-sm font-bold text-[#2563EB] hover:underline">
              Browse All Doctors <ChevronRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doctor: Doctor) => (
              <div key={doctor.id} className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all overflow-hidden border border-slate-100">
                <div className="h-64 sm:h-72 lg:h-80 relative overflow-hidden">
                  <img src={doctor.image || "/default-doctor.jpg"} alt={doctor.name} className="w-full h-full object-cover object-top" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-all"></div>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                      <p className="text-sm font-medium">{doctor.exp} experience</p>
                    </div>
                  </div>
                </div>
                <div className="p-5 sm:p-6">
                  <h3 className="text-xl font-bold text-[#1E3A5F] mb-1">{doctor.name}</h3>
                  <p className="text-[#2563EB] font-medium mb-4">{doctor.specialty}</p>
                  <Link href={`/doctors/${doctor.id}`} className="text-sm font-medium text-[#1E3A5F] hover:text-[#2563EB] flex items-center gap-1">
                    View Profile <ChevronRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Hospital Statistics */}
      <section className="animate-section bg-gradient-to-r from-[#1E3A5F] to-[#2563EB] py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            {[
              { value: "10+", label: "Years Experience", icon: Award },
              { value: "50+", label: "Expert Doctors", icon: Stethoscope },
              { value: "5000+", label: "Happy Patients", icon: Users },
              { value: "20+", label: "Medical Services", icon: Activity },
            ].map((stat, index) => (
              <div key={index} className="stat-card text-center text-white group">
                <div className="bg-white/10 w-14 h-14 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center 
                              mx-auto mb-3 sm:mb-4 group-hover:scale-110 group-hover:bg-white/20 
                              transition-all">
                  <stat.icon size={28} className="sm:w-9 sm:h-9" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-xs sm:text-sm text-blue-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="animate-section max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20">
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 bg-blue-100 px-4 py-2 rounded-full mb-4">
            <Star size={16} className="text-[#2563EB]" />
            <span className="text-sm font-medium text-[#1E3A5F]">Testimonials</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1E3A5F] mb-4">
            What Our Patients Say
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: "Sarah Johnson", role: "Patient", text: "The doctors were very caring and professional. Excellent facilities and staff.", rating: 5 },
            { name: "Michael Chen", role: "Patient", text: "Best hospital in town. Modern equipment and highly qualified doctors.", rating: 5 },
            { name: "Priya Sharma", role: "Patient", text: "I received excellent care. The staff was very supportive throughout.", rating: 5 },
          ].map((testimonial, index) => (
            <div key={index} className="testimonial-card bg-white p-6 rounded-2xl shadow-lg border border-slate-100">
              <p className="text-slate-600 mb-4">"{testimonial.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-[#1E3A5F] to-[#2563EB] rounded-full"></div>
                <div>
                  <p className="font-bold text-[#1E3A5F]">{testimonial.name}</p>
                  <p className="text-xs text-slate-500">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Preview */}
      <section className="animate-section bg-white border-t border-slate-100 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">

            <div className="group flex items-start gap-4">
              <div className="bg-blue-50 p-3.5 sm:p-4 rounded-xl shrink-0">
                <MapPin size={24} className="text-[#2563EB]" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-[#1E3A5F] mb-1">Visit Us</h3>
                <p className="text-slate-600 text-sm sm:text-base">Mavoor Road, Kozhikode<br />Kerala, India 673001</p>
              </div>
            </div>

            <div className="group flex items-start gap-4">
              <div className="bg-blue-50 p-3.5 sm:p-4 rounded-xl shrink-0">
                <Phone size={24} className="text-[#2563EB]" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-[#1E3A5F] mb-1">Call Us</h3>
                <p className="text-slate-600 text-sm sm:text-base">+91 98765 43210<br />Emergency: +91 98765 43211</p>
              </div>
            </div>

            <div className="group flex items-start gap-4">
              <div className="bg-blue-50 p-3.5 sm:p-4 rounded-xl shrink-0">
                <Clock size={24} className="text-[#2563EB]" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-[#1E3A5F] mb-1">Email Us</h3>
                <p className="text-slate-600 text-sm sm:text-base break-words">gracewellhospital@gmail.com<br />appointments@gracewell.com</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      </>
    </div>
  );
}
    