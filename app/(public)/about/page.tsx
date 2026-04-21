"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {Heart,Target,Eye,CheckCircle2,Award,Users
} from "lucide-react";

export default function AboutPage() {
  const containerRef = useRef(null);
  const heroRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {

      // Hero animation
      gsap.from(".hero-content > *", {
        y: 60,
        opacity: 0,
        duration: 1.2,
        stagger: 0.2,
        ease: "power4.out",
      });

      // Scroll reveal sections
      gsap.utils.toArray(".reveal-section").forEach((section: any) => {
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
              start: "top 85%",
              toggleActions: "play reverse play reverse",
            },
          }
        );
      });

      // IMAGE SHUTTER FIX 
      gsap.utils.toArray(".img-mask").forEach((mask: any) => {
        gsap.fromTo(
          mask,
          {
            scaleX: 1,
            transformOrigin: "left",
          },
          {
            scaleX: 0,
            duration: 1.4,
            ease: "power4.out",
            scrollTrigger: {
              trigger: mask,
              start: "top 85%",
              toggleActions: "play reverse play reverse",
            },
          }
        );
      });

      // Counter animation
      gsap.utils.toArray(".stat-num").forEach((stat: any) => {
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
              trigger: stat,
              start: "top 90%",
            },
          }
        );
      });

      // Image zoom animation
      gsap.utils.toArray("section img").forEach((img: any) => {
        gsap.from(img, {
          scale: 1.15,
          duration: 1.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: img,
            start: "top 85%",
          },
        });
      });

      // Cards stagger animation
      gsap.utils.toArray(".grid > div").forEach((card: any) => {
        gsap.from(card, {
          y: 40,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 90%",
          },
        });
      });

      // Text block animation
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

    }, containerRef);

    return () => ctx.revert();
  }, []);
  return (
    <main ref={containerRef} className="relative min-h-screen bg-white overflow-hidden">

      {/* HERO SECTION */}
      <section
        ref={heroRef}
        className="relative h-[60vh] md:h-[70vh] flex items-center justify-center overflow-hidden bg-slate-900"
      >
        <div className="absolute inset-0 z-0">
          <Image
            src="https://i.pinimg.com/1200x/af/48/43/af48435a71106620efcfe205e38dab92.jpg"
            alt="Hero"
            fill
            className="object-cover opacity-40"
            priority
          />
        </div>

        <div className="hero-content relative z-10 text-center text-white px-6">
          <h1 className="text-4xl md:text-6xl lg:text-8xl font-black tracking-tighter mb-4">
            OUR <span className="text-blue-500">LEGACY</span>
          </h1>

          <p className="text-lg md:text-xl text-blue-100 max-w-2xl mx-auto font-light italic">
            "A decade of redefining healthcare with precision and empathy."
          </p>
        </div>
      </section>

      {/* STORY */}
      <section className="reveal-section py-24 bg-slate-50/50 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          
          <div className="relative group">
            <div className="img-mask absolute inset-0 z-10 bg-slate-50"></div>

            <div className="relative h-[500px] rounded-3xl overflow-hidden shadow-2xl transition-transform duration-700 group-hover:scale-[1.02]">
              <Image
                src="https://i.pinimg.com/1200x/40/97/38/409738d1d049c4e6740e9c948392ed85.jpg"
                alt="Story"
                fill
                className="object-cover"
              />
            </div>
          </div>

          <div className="space-y-6">
            <span className="text-blue-600 font-bold tracking-widest uppercase text-sm">
              Since 2014
            </span>

            <h2 className="text-5xl font-bold text-[#1E3A5F]">
              Driven by Purpose, Guided by Science.
            </h2>

            <p className="text-slate-600 text-lg leading-relaxed">
              Gracewell Hospital began as a vision to create a healthcare sanctuary
              where technology and humanity meet. Over the last 12 years, we have
              evolved into a multi-specialty hub.
            </p>

            <div className="space-y-4 text-slate-500">
              <p>• Pioneered robotic surgery in the region.</p>
              <p>• Over 500,000 successful patient recoveries.</p>
              <p>• Globally accredited clinical protocols.</p>
            </div>
          </div>
        </div>
      </section>

            {/* ABOUT PREVIEW */}
      <section className="reveal-section max-w-7xl mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">

          <div className="relative">

            <div className="absolute -top-4 -left-4 w-24 h-24 bg-blue-100 rounded-full -z-10"></div>
            <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-[#1E3A5F]/10 rounded-full -z-10"></div>

            <div className="grid grid-cols-2 gap-4">

              <div className="space-y-4">

                <div className="h-48 relative rounded-2xl overflow-hidden group">
                  <Image
                    src="https://i.pinimg.com/1200x/af/48/43/af48435a71106620efcfe205e38dab92.jpg"
                    alt="Main Hospital"
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="h-52 relative rounded-2xl overflow-hidden group">
                  <Image
                    src="https://i.pinimg.com/1200x/d2/5a/bb/d25abbca43042c1fd545667b5a9f1f5e.jpg"
                    alt="Emergency"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="space-y-4 pt-8">

                <div className="h-52 relative rounded-2xl overflow-hidden group">
                  <Image
                    src="https://i.pinimg.com/736x/ff/c6/1c/ffc61c2b58f4910526f7398e20092e38.jpg"
                    alt="Equipment"
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="h-48 relative rounded-2xl overflow-hidden group">
                  <Image
                    src="https://i.pinimg.com/736x/61/85/5d/61855dd0ce0194698264a3135ace443e.jpg"
                    alt="Care"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>

            </div>
          </div>

          <div className="space-y-6">

            <div className="inline-flex items-center gap-2 bg-blue-100 px-4 py-2 rounded-full">
              <Heart size={16} className="text-[#2563EB]" />
              <span className="text-sm font-medium text-[#1E3A5F]">
                About Us
              </span>
            </div>

            <h2 className="text-3xl lg:text-4xl font-bold text-[#1E3A5F]">
              Providing Excellence in Healthcare Since 2014
            </h2>

            <p className="text-slate-600 leading-relaxed">
              Gracewell Hospital is dedicated to providing high-quality
              healthcare services with modern facilities and experienced
              doctors.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4">

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Award size={20} className="text-green-600" />
                </div>

                <div>
                  <div className="font-bold text-[#1E3A5F]">
                    ISO Certified
                  </div>
                  <div className="text-xs text-slate-500">
                    Quality Standards
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users size={20} className="text-blue-600" />
                </div>

                <div>
                  <div className="font-bold text-[#1E3A5F]">
                    Expert Team
                  </div>
                  <div className="text-xs text-slate-500">
                    50+ Specialists
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MISSION VISION */}
      <section className="reveal-section py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8">

          {[
            {
              icon: Target,
              title: "Our Mission",
              text: "To provide world-class, affordable healthcare.",
            },
            {
              icon: Eye,
              title: "Our Vision",
              text: "To be the most trusted name in healthcare.",
            },
            {
              icon: Heart,
              title: "Our Values",
              text: "Compassion, Integrity, and Excellence.",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-blue-50 p-12 rounded-[2.5rem] border border-slate-100"
            >
              <item.icon size={40} className="text-blue-600 mb-6" />
              <h3 className="text-2xl font-bold text-[#1E3A5F] mb-4">
                {item.title}
              </h3>
              <p className="text-slate-600">{item.text}</p>
            </div>
          ))}

        </div>
      </section>

                {/*  WHY CHOOSE US (Grid Variation) */}
      <section className="reveal-section py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-8">
            <h2 className="text-5xl font-bold text-[#1E3A5F]">The Gracewell <span className="text-blue-600 underline decoration-blue-200">Difference</span></h2>
            <div className="grid gap-4">
              {[
                "Advanced Minimal-Invasive Robotic Technology",
                "Personalized Patient-Centric Care Plans",
                "Transparent & Affordable Medical Billing",
                "24/7 Emergency & Critical Care Support"
              ].map((item, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <CheckCircle2 className="text-blue-600 shrink-0" />
                  <span className="text-slate-700 font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative h-[500px] rounded-[3rem] overflow-hidden shadow-2xl">
             <Image 
              src="https://i.pinimg.com/736x/6d/52/76/6d527643febeea02000cf0b0fd94eccd.jpg" 
              alt="Tech" fill className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="reveal-section py-20 bg-[#1E3A5F] mx-6 rounded-[3rem] my-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-12 text-center text-white">

          {[
            { val: 12, label: "Years Experience", s: "+" },
            { val: 60, label: "Specialists", s: "" },
            { val: 5000, label: "Surgeries", s: "+" },
            { val: 99, label: "Happy Patients", s: "%" },
          ].map((s, i) => (
            <div key={i}>
              <div className="text-5xl md:text-6xl font-black text-blue-400 mb-2">
                <span className="stat-num">{s.val}</span>
                {s.s}
              </div>

              <div className="text-[10px] uppercase tracking-[0.3em] opacity-50 font-bold">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

    </main>
  );
}