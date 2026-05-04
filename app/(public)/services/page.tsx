'use client';

import { useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import Link from 'next/link';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Department, DiagnosticService, InsuranceProvider, Treatment } from '@/types/service';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function ServicesPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const heroImgRef = useRef<HTMLDivElement>(null);
  
  const sectionRefs = {
    hero: useRef<HTMLElement>(null),
    departments: useRef<HTMLElement>(null),
    diagnostics: useRef<HTMLElement>(null),
    treatments: useRef<HTMLElement>(null),
    insurance: useRef<HTMLElement>(null),
    cta: useRef<HTMLElement>(null),
  };

  const departments: Department[] = [
    { id: 'cardiology', imageUrl: 'https://i.pinimg.com/1200x/bc/6d/97/bc6d9700425751cfb3d8b06ae1ce2da9.jpg', name: 'Cardiology', description: 'Advanced heart care with experienced cardiologists and modern technology for comprehensive cardiac treatments.', color: 'from-blue-600' },
    { id: 'neurology', imageUrl: 'https://i.pinimg.com/736x/66/97/47/6697472cb4b31e52f580095c5662d8b5.jpg', name: 'Neurology', description: 'Expert care for brain and nervous system disorders with state-of-the-art diagnostic and treatment options.', color: 'from-indigo-600' },
    { id: 'orthopedics', imageUrl: 'https://i.pinimg.com/1200x/f0/7d/6c/f07d6c3299d53f64b121d4370d70a470.jpg', name: 'Orthopedics', description: 'Comprehensive bone and joint treatments including sports medicine, joint replacement, and trauma care.', color: 'from-slate-600' },
    { id: 'pediatrics', imageUrl: 'https://i.pinimg.com/1200x/12/48/1a/12481afcb9d15f8d4e7ba73a4aaf0fd9.jpg', name: 'Pediatrics', description: 'Specialized healthcare for children from infancy through adolescence in a child-friendly environment.', color: 'from-pink-600' },
    { id: 'ent', imageUrl: 'https://i.pinimg.com/736x/9c/f0/dc/9cf0dcda9b85c255b7ea8c075fc733e1.jpg', name: 'ENT', description: 'Complete ear, nose, and throat care for both adults and children with advanced surgical options.', color: 'from-teal-600' },
    { id: 'general-medicine', imageUrl: 'https://i.pinimg.com/1200x/7f/77/65/7f77656a6274e471c6c772603ee659d0.jpg', name: 'General Medicine', description: 'Comprehensive primary care for common illnesses and preventive health management.', color: 'from-blue-800' },
  ];

  const diagnosticServices: DiagnosticService[] = [
    { id: 'mri', name: 'MRI Scan', icon: (<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>), description: 'High-resolution magnetic resonance imaging for detailed organ and tissue visualization.', iconColor: 'text-purple-600', bgColor: '' },
    { id: 'ct', name: 'CT Scan', icon: (<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>), description: 'Advanced computed tomography for accurate cross-sectional body imaging.', iconColor: 'text-blue-600', bgColor: '' },
    { id: 'blood-tests', name: 'Blood Tests', icon: (<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>), description: 'Comprehensive pathology services with rapid and accurate results.', iconColor: 'text-red-600', bgColor: '' },
    { id: 'ecg', name: 'ECG / Cardiac Tests', icon: (<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>), description: 'Complete cardiac assessment including ECG, stress tests, and Holter monitoring.', iconColor: 'text-green-600', bgColor: '' },
    { id: 'eeg', name: 'EEG / Brain Tests', icon: (<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>), description: 'Advanced brain activity monitoring and neurological diagnostics.', iconColor: 'text-yellow-600', bgColor: '' },
    { id: 'pathology', name: 'Pathology Lab', icon: (<svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>), description: 'Fully automated pathology lab for all routine and specialized tests.', iconColor: 'text-indigo-600', bgColor: '' },
  ];

  const specializedTreatments: Treatment[] = [
    { id: 'robotic-surgery', name: 'Robotic Surgery', imageUrl: 'https://i.pinimg.com/736x/e5/74/cf/e574cf59de963f111ab4d8767f95b469.jpg', description: 'Minimally invasive surgery with da Vinci robotic system for precision and faster recovery.', bgColor: 'bg-gradient-to-br from-blue-50 to-indigo-50' },
    { id: 'cancer-treatment', name: 'Cancer Treatment', imageUrl: 'https://i.pinimg.com/736x/f4/25/68/f425687eccdac3d252013efed124bd0a.jpg', description: 'Comprehensive oncology care including chemotherapy, radiation, and immunotherapy.', bgColor: 'bg-gradient-to-br from-purple-50 to-pink-50' },
    { id: 'heart-surgery', name: 'Heart Surgery', imageUrl: 'https://i.pinimg.com/1200x/27/0e/14/270e1422bab2644211f28a49326cdaf6.jpg', description: 'Advanced cardiac surgeries including bypass, valve replacement, and minimally invasive procedures.', bgColor: 'bg-gradient-to-br from-red-50 to-orange-50' },
    { id: 'kidney-dialysis', name: 'Kidney Dialysis', imageUrl: 'https://i.pinimg.com/1200x/cb/37/1e/cb371ebdfcf6242524fc8c7e4f84b740.jpg', description: 'State-of-the-art dialysis unit with continuous monitoring and comfortable environment.', bgColor: 'bg-gradient-to-br from-cyan-50 to-blue-50' },
    { id: 'fertility', name: 'Fertility Treatment', imageUrl: 'https://i.pinimg.com/1200x/36/26/89/36268912b7ce777e1826a248129c4442.jpg', description: 'Complete fertility solutions including IVF, ICSI, and reproductive health counseling.', bgColor: 'bg-gradient-to-br from-pink-50 to-rose-50' },
  ];

  const insuranceProviders: InsuranceProvider[] = [
    { id: 'star-health', name: 'Star Health', imageUrl: 'https://play-lh.googleusercontent.com/JEcrbamGiWvHjDBubpjIfDAZ5-aqy-z1oDXag4XSDptHSYtGftWcH_sfENba-lSlBQ' },
    { id: 'hdfc-ergo', name: 'HDFC ERGO', imageUrl: 'https://upload.wikimedia.org/wikipedia/en/5/56/HDFC_ERGO_Logo_2025.png' },
    { id: 'icici-lombard', name: 'ICICI Lombard', imageUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgrgGcHf3lF1hiUcvFcVvmqSrfBasdewXxmQ&s' },
    { id: 'bajaj-allianz', name: 'Bajaj Allianz', imageUrl: 'https://content3.jdmagicbox.com/v2/comp/bangalore/04/080pclr20090416iro4501806604/catalogue/bajaj-allianz-life-insurance-co-ltd-residency-road-bangalore-investment-consultants-1vtbg50waj.jpg' },
  ];

useLayoutEffect(() => {
  const ctx = gsap.context(() => {

    gsap.from(".hero-title span", {
      opacity: 0,
      y: 80,
      duration: 1.2,
      stagger: 0.2,
      ease: "power4.out",
    });

    // HERO IMAGE PARALLAX
    gsap.to(heroImgRef.current, {
      scale: 1.2,
      yPercent: 25,
      ease: "none",
      scrollTrigger: {
        trigger: sectionRefs.hero.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    gsap.utils.toArray<HTMLElement>("h2").forEach((heading) => {
      gsap.from(heading, {
        opacity: 0,
        y: 30,
        duration: 1,
        scrollTrigger: {
          trigger: heading,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    });

    gsap.fromTo(
      ".department-card",
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRefs.departments.current,
          start: "top 80%",
        },
      }
    );

    gsap.fromTo(
      ".diagnostic-card",
      { opacity: 0, x: -30 },
      {
        opacity: 1,
        x: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: sectionRefs.diagnostics.current,
          start: "top 80%",
        },
      }
    );

    gsap.fromTo(
      ".treatment-card",
      { opacity: 0, scale: 0.9 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: "elastic.out(1, 0.75)",
        scrollTrigger: {
          trigger: sectionRefs.treatments.current,
          start: "top 80%",
        },
      }
    );

  }, containerRef);

  return () => ctx.revert();
}, []);

  return (
    <main ref={containerRef} className="min-h-screen bg-white">
      <section ref={sectionRefs.hero} className="relative h-[500px] flex items-center justify-center overflow-hidden bg-[#1E3A5F]">
        <div ref={heroImgRef} className="absolute inset-0 z-0"><Image src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=2053&auto=format&fit=crop" alt="Hospital" fill className="object-cover opacity-40 scale-110" priority /></div>
        <div className="hero-content relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <h1 className="hero-title text-5xl md:text-6xl font-bold mb-6 overflow-hidden"><span className="inline-block">OUR</span> <span className="inline-block text-blue-500">SERVICES</span></h1>
          <p className="text-xl md:text-2xl text-blue-100 max-w-2xl mx-auto">Advanced care with experienced doctors and modern technology.</p>
        </div>
      </section>

      <section ref={sectionRefs.departments} className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-16"><h2 className="text-4xl md:text-5xl font-bold text-[#1E3A5F] mb-4">Centers of Excellence</h2><p className="text-xl text-slate-600 max-w-3xl mx-auto">World-class departments staffed by leading specialists</p></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {departments.map((dept) => (
            <div key={dept.id} className="department-card relative bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300">
              <div className="relative h-64 w-full overflow-hidden"><Image src={dept.imageUrl} alt={dept.name} fill className="object-cover" /></div>
              <div className="p-6"><h3 className="text-2xl font-bold text-[#1E3A5F] mb-3">{dept.name}</h3><p className="text-slate-600">{dept.description}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section ref={sectionRefs.diagnostics} className="py-20 px-4 bg-slate-50/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16"><h2 className="text-4xl md:text-5xl font-bold text-[#1E3A5F] mb-4">Advanced Diagnostics</h2><p className="text-xl text-slate-600 max-w-3xl mx-auto">State-of-the-art diagnostic technology for accurate results</p></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {diagnosticServices.map((service) => (
              <div key={service.id} className="diagnostic-card bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 border border-slate-100">
                <div className="flex items-start gap-4">
                  <div className={`${service.iconColor} w-12 h-12 flex items-center justify-center flex-shrink-0`}>{service.icon}</div>
                  <div><h3 className="text-xl font-semibold text-[#1E3A5F] mb-2">{service.name}</h3><p className="text-slate-600 text-sm">{service.description}</p></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section ref={sectionRefs.treatments} className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-16"><h2 className="text-4xl md:text-5xl font-bold text-[#1E3A5F] mb-4">Specialized Treatments</h2><p className="text-xl text-slate-600 max-w-3xl mx-auto">Advanced procedures we&apos;re known for excellence</p></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {specializedTreatments.map((treatment) => (
            <div key={treatment.id} className={`treatment-card ${treatment.bgColor} rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300`}>
              <div className="relative h-56 w-full"><Image src={treatment.imageUrl} alt={treatment.name} fill className="object-cover" /></div>
              <div className="p-6"><h3 className="text-2xl font-bold text-[#1E3A5F] mb-3">{treatment.name}</h3><p className="text-slate-600">{treatment.description}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section ref={sectionRefs.insurance} className="py-20 px-4 bg-slate-50/50">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-[#1E3A5F] mb-4">Insurance Partners</h2>
          <p className="text-xl text-slate-600 mb-12 max-w-3xl mx-auto">Cashless treatment available with all major insurance providers</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center">
            {insuranceProviders.map((insurance) => (
              <div key={insurance.id} className="insurance-item bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300">
                <div className="w-24 h-24 mx-auto relative"><Image src={insurance.imageUrl} alt={insurance.name} fill className="object-contain" /></div>
                <p className="mt-4 font-semibold text-[#1E3A5F]">{insurance.name}</p>
              </div>
            ))}
          </div>
          <div className="mt-12 p-6 bg-[#1E3A5F] rounded-2xl text-white">
            <p className="text-lg mb-2">💡 Over 50+ insurance providers accepted</p>
            <p className="text-sm opacity-90">Direct claim settlement • Zero paperwork • Cashless treatment</p>
          </div>
        </div>
      </section>

      <section ref={sectionRefs.cta} className="py-20 px-4 bg-[#314a6b]">
        <div className="cta-content max-w-4xl mx-auto text-center text-white">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to start your healing journey?</h2>
          <p className="text-xl mb-10 text-blue-100">Our team of expert doctors is here to provide you with the best medical care.</p>
  <Link href="/appointments">
    <button className="group bg-blue-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all transform hover:scale-105 shadow-xl">
      Book Appointment
    </button>
  </Link>

  <Link href="/contact">
    <button className="group bg-white text-[#1E3A5F] px-8 py-4 rounded-2xl font-bold text-lg hover:bg-gray-100 transition-all transform hover:scale-105">
      Contact Doctor
    </button>
  </Link>
        </div>
      </section>
    </main>
  );
}



