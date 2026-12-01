
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import Link from "next/link";
import {Heart,ChevronRight,Ambulance,Stethoscope,Calendar,Activity,Brain,Bone,Baby,Award,Users} from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function HomeSectionOne() {

  const container = useRef(null);

useGSAP(() => {

  /* HERO ANIMATION */

  gsap.from(".hero-title", {
    y: 80,
    opacity: 0,
    duration: 1.2,
    ease: "power3.out"
  });

  gsap.from(".hero-text", {
    y: 60,
    opacity: 0,
    duration: 1,
    delay: 0.2,
    ease: "power3.out"
  });

  gsap.from(".hero-buttons", {
    y: 60,
    opacity: 0,
    duration: 1,
    delay: 0.4,
    ease: "power3.out"
  });

  /* PAGE SHUTTER ANIMATION */

gsap.fromTo(
  ".page-shutter",
  { scaleX: 1 },
  {
    scaleX: 0,
    duration: 1.2,
    ease: "power4.inOut",
    transformOrigin: "right"
  }
);

  /* SECTION REVEAL */

  gsap.utils.toArray(".animate-section", container.current).forEach((section:any)=>{

    gsap.fromTo(
      section,
      { y: 28 },
      {
        y: 0,
        duration: 0.7,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: section,
          start: "top 95%",
          once: true
        }
      }
    );

    /* CARD STAGGER ANIMATION */

    const cards = section.querySelectorAll(".animate-card");

    if(cards.length){

      gsap.fromTo(
        cards,
        { y: 20 },
        {
          y: 0,
          duration: 0.5,
          stagger: 0.1,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: section,
            start: "top 95%",
            once: true
          }
        }
      );

    }

  });


  /* IMAGE ZOOM ANIMATION */

  gsap.utils.toArray("section img", container.current).forEach((img:any)=>{

    gsap.fromTo(
      img,
      { scale: 1.06 },
      {
        scale: 1,
        duration: 1,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: img,
          start: "top 95%",
          once: true
        }
      }
    );

  });
  /* TEXT REVEAL */

  gsap.utils.toArray("h2, h3, p:not(.hero-text)", container.current).forEach((text:any)=>{

    gsap.fromTo(
      text,
      { y: 16 },
      {
        y: 0,
        duration: 0.5,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: text,
          start: "top 96%",
          once: true
        }
      }
    );

  });


  setTimeout(()=>{
    ScrollTrigger.refresh();
  },500);

},{scope:container});

  return (
    <div ref={container}>

      <div className="page-shutter fixed inset-0 bg-white z-[9999] origin-left scale-x-0 pointer-events-none"></div>

      <>
        <section className="hero-section relative bg-gradient-to-br from-[#1E3A5F] to-[#2563EB] overflow-hidden">

          <div className="absolute inset-0 hero-bg">
            <div className="absolute inset-0 bg-black/40 z-10"></div>

            <Image
              src="/hero.png"
              alt="Gracewell Hospital"
              fill
              className="object-cover"
              priority
              sizes="100vw"
            />
          </div>

          <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-28">
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">

              <div className="text-white space-y-5 sm:space-y-8">

                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                  <Heart size={16} className="text-blue-200" />
                  <span className="text-xs sm:text-sm font-medium">Your Health, Our Priority</span>
                </div>

                <h1 className="hero-title text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight">
                  Advanced Healthcare for a
                  <span className="text-blue-200"> Better Life</span>
                </h1>

                <p className="hero-text text-base sm:text-lg text-blue-100 max-w-lg">
                  Gracewell Hospital provides modern healthcare services with experienced doctors and advanced medical technology, ensuring the best care for you and your family.
                </p>

                <div className="hero-buttons flex flex-wrap gap-4">

                  <Link
                    href="/appointments"
                    className="group w-full sm:w-auto justify-center bg-white text-[#1E3A5F] px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl font-bold hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
                  >
                    Book Appointment
                    <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </Link>

                </div>

              </div>

            </div>
          </div>

        </section>

        {/* Quick Info Cards */}
        <section className="animate-section max-w-7xl mx-auto px-4 sm:px-6 mt-6 md:-mt-10 lg:-mt-16 relative z-40">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[ 
              { icon: Ambulance, title: "24/7 Emergency", desc: "Round-the-clock emergency care", color: "text-red-500", bg: "bg-red-50" }, 
              { icon: Stethoscope, title: "Qualified Doctors", desc: "Expert medical professionals", color: "text-blue-500", bg: "bg-blue-50" }, 
              { icon: Calendar, title: "Online Appointment", desc: "Book appointments easily", color: "text-green-500", bg: "bg-green-50" }, 
              { icon: Activity, title: "Modern Equipment", desc: "Latest medical technology", color: "text-purple-500", bg: "bg-purple-50" } 
            ].map((item, index) => (
              <div key={index} className="animate-card bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all border border-slate-100 group hover:-translate-y-1">
                <div className={`${item.bg} w-14 h-14 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <item.icon size={28} className={item.color} />
                </div>
                <h3 className="text-lg font-bold text-[#1E3A5F] mb-1">{item.title}</h3>
                <p className="text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

       
        
        {/*  About Preview */}
<section className="animate-section max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-20 overflow-hidden">
  <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
    <div className="relative">

      <div className="hidden sm:block absolute -top-4 -left-4 w-24 h-24 bg-blue-100 rounded-full -z-10"></div>
      <div className="hidden sm:block absolute -bottom-4 -right-4 w-32 h-32 bg-[#1E3A5F]/10 rounded-full -z-10"></div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-3 sm:space-y-4">

          {/* Image 1 */}
          <div className="h-36 sm:h-48 relative rounded-2xl overflow-hidden group">
            <Image
              src="https://i.pinimg.com/1200x/af/48/43/af48435a71106620efcfe205e38dab92.jpg"
              alt="Main Hospital"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="absolute bottom-4 left-4 text-white">
              <p className="text-sm font-medium">Main Hospital</p>
            </div>
          </div>

          {/* Image 2 */}
          <div className="h-40 sm:h-52 relative rounded-2xl overflow-hidden group">
            <Image
              src="https://i.pinimg.com/1200x/d2/5a/bb/d25abbca43042c1fd545667b5a9f1f5e.jpg"
              alt="Emergency"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[#2563EB]/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 text-white">
              <p className="text-xs sm:text-sm font-medium">Emergency 24/7</p>
            </div>
          </div>

        </div>

        <div className="space-y-3 sm:space-y-4 pt-4 sm:pt-8">

          {/* Image 3 */}
          <div className="h-40 sm:h-52 relative rounded-2xl overflow-hidden group">
            <Image
              src="https://i.pinimg.com/736x/ff/c6/1c/ffc61c2b58f4910526f7398e20092e38.jpg"
              alt="Modern Equipment"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-[#2563EB]/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 text-white">
              <p className="text-xs sm:text-sm font-medium">Modern Equipment</p>
            </div>
          </div>

          {/* Image 4 */}
          <div className="h-36 sm:h-48 relative rounded-2xl overflow-hidden group">
            <Image
              src="https://i.pinimg.com/736x/61/85/5d/61855dd0ce0194698264a3135ace443e.jpg"
              alt="Specialized Care"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="absolute bottom-4 left-4 text-white">
              <p className="text-sm font-medium">Specialized Care</p>
            </div>
          </div>

        </div>
      </div>
    </div>

    <div className="space-y-6">
      <div className="inline-flex items-center gap-2 bg-blue-100 px-4 py-2 rounded-full">
        <Heart size={16} className="text-[#2563EB]" />
        <span className="text-sm font-medium text-[#1E3A5F]">About Us</span>
      </div>

      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1E3A5F]">
        Providing Excellence in Healthcare Since 2014
      </h2>

      <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
        Gracewell Hospital is dedicated to providing high-quality healthcare services 
        with modern facilities and experienced doctors. We combine medical expertise 
        with compassionate care to ensure the best outcomes for our patients.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <Award size={20} className="text-green-600" />
          </div>
          <div>
            <div className="font-bold text-[#1E3A5F]">ISO Certified</div>
            <div className="text-xs text-slate-500">Quality Standards</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Users size={20} className="text-blue-600" />
          </div>
          <div>
            <div className="font-bold text-[#1E3A5F]">Expert Team</div>
            <div className="text-xs text-slate-500">50+ Specialists</div>
          </div>
        </div>
      </div>

      <Link
        href="/about"
        className="inline-flex items-center gap-2 text-[#2563EB] font-bold 
                 hover:gap-3 transition-all group"
      >
        Read More About Us
        <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
      </Link>
    </div>
  </div>
</section>

			  {/*  Services Preview */}
      <section className="animate-section bg-white py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 bg-blue-100 px-4 py-2 rounded-full mb-4">
              <Activity size={16} className="text-[#2563EB]" />
              <span className="text-sm font-medium text-[#1E3A5F]">Our Services</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-[#1E3A5F] mb-4">
              Comprehensive Medical Services
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-base">
              We offer a wide range of specialized medical services with advanced technology
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              { name: "Cardiology", icon: Heart, desc: "Heart care specialists", color: "text-red-500", bg: "bg-red-50" },
              { name: "Neurology", icon: Brain, desc: "Brain & nervous system", color: "text-purple-500", bg: "bg-purple-50" },
              { name: "Orthopedics", icon: Bone, desc: "Bone & joint care", color: "text-blue-500", bg: "bg-blue-50" },
              { name: "Pediatrics", icon: Baby, desc: "Child healthcare", color: "text-green-500", bg: "bg-green-50" },
            ].map((service, index) => (
             <div key={index} 
     className="animate-card group p-6 rounded-2xl border border-slate-100 hover:border-[#2563EB] 
                hover:shadow-xl transition-all cursor-pointer">
                <div className={`${service.bg} w-16 h-16 rounded-xl flex items-center justify-center mb-4
                              group-hover:scale-110 transition-transform`}>
                  <service.icon size={32} className={service.color} />
                </div>
                <h3 className="text-xl font-bold text-[#1E3A5F] mb-1">{service.name}</h3>
                <p className="text-sm text-slate-600 mb-4">{service.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-8 sm:mt-12">
            <Link 
              href="/services" 
              className="inline-flex w-full sm:w-auto justify-center items-center gap-2 bg-[#1E3A5F] text-white px-6 sm:px-8 py-3.5 sm:py-4 
                       rounded-xl font-bold hover:bg-[#2563EB] transition-all"
            >
              View All Services
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      </>
    </div>
  );
}