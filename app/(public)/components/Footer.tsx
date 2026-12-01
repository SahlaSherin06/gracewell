"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin } from "lucide-react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger)
}

export default function Footer() {
  const footerRef = useRef(null)

  useEffect(() => {
    // Refresh ScrollTrigger after a slight delay to account for dynamic content layout shifts (e.g. Doctors Grid)
    const timeout = setTimeout(() => {
      ScrollTrigger.refresh()
    }, 800)

    const ctx = gsap.context(() => {
      gsap.fromTo(".footer-col", 
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footerRef.current,
            start: "top 95%",
            toggleActions: "play none none none"
          }
        }
      )

      gsap.fromTo(".social-icon", 
        { scale: 0.5, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
          stagger: 0.1,
          ease: "back.out(1.5)",
          scrollTrigger: {
            trigger: ".social-container",
            start: "top 95%",
            toggleActions: "play none none none"
          }
        }
      )
    }, footerRef)

    return () => {
      clearTimeout(timeout)
      ctx.revert()
    }
  }, [])

  return (
    <footer ref={footerRef} className="bg-[#1E3A5F] text-white pt-12 sm:pt-16 pb-8 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* TOP SECTION */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-12 mb-10 sm:mb-16">
          
          {/* Brand Column */}
          <div className="footer-col space-y-6">
            <h2 className="text-2xl font-bold tracking-tight">
              Grace<span className="text-blue-400">Well</span>
            </h2>
            <p className="text-blue-100 text-sm leading-relaxed opacity-80">
              Providing world-class healthcare with a team of dedicated professionals. 
              Your health and well-being are our top priorities.
            </p>
            <div className="social-container flex gap-4">
              {[Facebook, Twitter, Instagram].map((Icon, i) => (
                <Link key={i} href="#" className="social-icon p-2 bg-blue-800/50 rounded-lg hover:bg-blue-500 transition-colors">
                  <Icon size={18} />
                </Link>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h3 className="text-lg font-bold mb-6">Quick Links</h3>
            <ul className="space-y-4 text-sm text-blue-100/80">
              <li><Link href="/" className="hover:text-white hover:translate-x-1 inline-block transition-all">Home</Link></li>
              <li><Link href="/doctors" className="hover:text-white hover:translate-x-1 inline-block transition-all">Find a Doctor</Link></li>
              <li><Link href="/about" className="hover:text-white hover:translate-x-1 inline-block transition-all">About Us</Link></li>
              <li><Link href="/services" className="hover:text-white hover:translate-x-1 inline-block transition-all">Our Services</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="footer-col">
            <h3 className="text-lg font-bold mb-6">Contact Us</h3>
            <ul className="space-y-4 text-sm text-blue-100/80">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="text-blue-400 shrink-0" />
                <span>123 Medical Drive, Healthcare City, NY 10001</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-blue-400 shrink-0" />
                <span>+1 (555) 000-1234</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-blue-400 shrink-0" />
                <span>support@medicare.com</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="footer-col">
            <h3 className="text-lg font-bold mb-6">Newsletter</h3>
            <p className="text-sm text-blue-100/80 mb-4">Subscribe to get the latest health updates.</p>
            <form className="flex flex-col gap-3" onSubmit={(e) => e.preventDefault()}>
              <input 
                type="email" 
                placeholder="Your email address" 
                className="bg-blue-900/50 border border-blue-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-400 transition-colors"
              />
              <button className="bg-blue-500 hover:bg-blue-400 text-white font-bold py-3 rounded-xl text-sm transition-colors shadow-lg">
                Subscribe
              </button>
            </form>
          </div>

        </div>

        {/* BOTTOM SECTION */}
        <div className="border-t border-blue-800/50 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-blue-200/60">
          <p>© 2026 MediCare Health Systems. All rights reserved.</p>
          <div className="flex gap-8">
            <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>

      </div>
    </footer>
  )
}