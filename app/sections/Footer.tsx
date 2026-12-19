"use client";

import { Linkedin, Instagram, Mail, Phone, MapPin } from "lucide-react";

const socialLinks = [
  { icon: Linkedin, href: "https://www.linkedin.com/company/exilencegroups/", label: "LinkedIn" },
  { icon: Instagram, href: "https://www.instagram.com/exilencegroups/", label: "Instagram" },
];

const footerLinks = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const serviceLinks = [
  { label: "Dedicated AI Software Team", href: "/services/dedicated-ai-software-development-team" },
  { label: "AI Development Company", href: "/services/ai-development-company" },
  { label: "Custom Software Development", href: "/services/custom-software-development" },
  { label: "Web Development Company", href: "/services/web-development-company" },
  { label: "AI Automation", href: "/services/ai-automation" },
  { label: "Business Process Automation", href: "/services/business-process-automation" },
  { label: "n8n Automation", href: "/services/n8n-automation" },
  { label: "AI Consulting", href: "/services/ai-consulting" },
  { label: "AI Integration", href: "/services/ai-integration" },
];

const insightLinks = [
  { label: "AI Automation Agency", href: "/ai-automation-agency" },
  { label: "AI Sales Automation Agency", href: "/ai-sales-automation-agency" },
  { label: "Opportunity Finder", href: "/ai-automation-opportunity-finder" },
  { label: "AI Guides", href: "/ai-guides" },
  { label: "Blog", href: "/blog" },
];

export default function Footer() {
  return (
    <footer className="relative py-12 sm:py-16 px-6 sm:px-12 lg:px-20 border-t border-white/[0.08]">
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Logo and tagline */}
          <div className="text-center md:text-left">
            <img
              src="/logo.png"
              alt="EXILENCE"
              className="h-8 sm:h-10 w-auto opacity-90 hover:opacity-100 transition-opacity duration-300"
            />
            <p className="mt-2 text-[#D4D4D8] text-xs sm:text-sm">
              Engineering growth machines
            </p>
          </div>

          {/* Navigation */}
          <div className="flex flex-col items-center md:items-start">
            <h3 className="text-white font-semibold text-sm mb-4">Navigation</h3>
            <nav className="flex flex-wrap justify-center md:justify-start gap-4">
              {footerLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="inline-block py-1 sm:py-0 text-[#D4D4D8] hover:text-white transition-colors duration-300 text-xs sm:text-sm"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-5 flex flex-col items-center md:items-start">
              <h4 className="text-white/70 text-xs uppercase tracking-[0.18em] mb-3">
                Popular Services
              </h4>
              <div className="flex flex-col gap-2">
                {serviceLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="inline-block py-1 sm:py-0 text-[#D4D4D8] hover:text-white transition-colors duration-300 text-xs sm:text-sm"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
            <div className="mt-5 flex flex-col items-center md:items-start">
              <h4 className="text-white/70 text-xs uppercase tracking-[0.18em] mb-3">
                Insights
              </h4>
              <div className="flex flex-col gap-2">
                {insightLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="inline-block py-1 sm:py-0 text-[#D4D4D8] hover:text-white transition-colors duration-300 text-xs sm:text-sm"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Information (NAP) */}
          <div className="flex flex-col items-center md:items-start">
            <h3 className="text-white font-semibold text-sm mb-4">Contact</h3>
            <div className="space-y-3">
              <a href="mailto:exilencegroup@gmail.com" className="flex items-center gap-2 text-[#D4D4D8] hover:text-white transition-colors text-xs sm:text-sm">
                <Mail className="w-4 h-4" />
                exilencegroup@gmail.com
              </a>
              <a href="tel:+919313020476" className="flex items-center gap-2 text-[#D4D4D8] hover:text-white transition-colors text-xs sm:text-sm">
                <Phone className="w-4 h-4" />
                +91 9313020476
              </a>
              <div className="flex items-center gap-2 text-[#D4D4D8] text-xs sm:text-sm">
                <MapPin className="w-4 h-4" />
                <span>USA, UK, UAE, Canada, Australia, New Zealand, Europe</span>
              </div>
            </div>
          </div>

          {/* Social links */}
          <div className="flex flex-col items-center md:items-start">
            <h3 className="text-white font-semibold text-sm mb-4">Follow Us</h3>
            <div className="flex gap-3 sm:gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/5 flex items-center justify-center text-[#D4D4D8] hover:bg-white/10 hover:text-white transition-all duration-300"
                  aria-label={social.label}
                >
                  <social.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-white/[0.08] pt-8 text-center">
          <p className="text-[#D4D4D8] text-xs">
            &copy; {new Date().getFullYear()} EXILENCE. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
