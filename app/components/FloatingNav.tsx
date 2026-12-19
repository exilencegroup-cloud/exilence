"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { trackLinkClick, trackButtonClick } from "@/app/lib/analytics";

const navLinks = [
  { label: "Work", href: "/work", isPage: true },
  { label: "Services", href: "/services", isPage: true },
  { label: "Industries", href: "/industries", isPage: true },
  { label: "Blog", href: "/blog", isPage: true },
  { label: "About", href: "/about", isPage: true },
];

export default function FloatingNav() {
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLAnchorElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const magneticPosition = useRef({ x: 0, y: 0 });

  // Simple body scroll lock
  useEffect(() => {
    if (mobileOpen) {
      // Simple scroll lock
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      
      return () => {
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.width = '';
      };
    }
  }, [mobileOpen]);

  // Entrance animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(menuRef.current, {
        y: -20,
        opacity: 0,
        duration: 0.6,
        ease: "power2.out",
        delay: 0.2,
      });
    });

    return () => ctx.revert();
  }, []);

  // Magnetic button effect
  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = button.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const distanceX = e.clientX - centerX;
      const distanceY = e.clientY - centerY;
      const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
      
      const magneticRadius = 100;
      
      if (distance < magneticRadius) {
        const strength = 0.3;
        magneticPosition.current = {
          x: distanceX * strength,
          y: distanceY * strength,
        };
      } else {
        magneticPosition.current = { x: 0, y: 0 };
      }
    };

    const handleMouseLeave = () => {
      magneticPosition.current = { x: 0, y: 0 };
    };

    const animate = () => {
      gsap.to(button, {
        x: magneticPosition.current.x,
        y: magneticPosition.current.y,
        duration: 0.3,
        ease: "power2.out",
      });
      requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove);
    button.addEventListener("mouseleave", handleMouseLeave);
    const animationFrame = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      button.removeEventListener("mouseleave", handleMouseLeave);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  const handleNavClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    
    // Track the click (non-blocking)
    const linkText = e.currentTarget.textContent || href;
    trackLinkClick(linkText, href, 'navigation').catch(() => {}); // Don't wait for tracking
    
    // Immediate navigation
    window.location.href = href;
  }, []);

  return (
    <>
      {/* Mobile Logo - Right corner */}
      <a
        href="/"
        onClick={(e) => handleNavClick(e, "/")}
        className="xl:hidden fixed top-5 lg:top-6 right-4 sm:right-6 z-[50] cursor-pointer h-[52px] flex items-center justify-center"
      >
        <img
          src="/brand/exilence-mark.webp"
          alt="EXILENCE"
          width={53}
          height={44}
          decoding="async"
          className="h-11 w-auto max-w-[200px] opacity-90 hover:opacity-100 transition-all duration-300"
        />
      </a>

      {/* Desktop Logo - Right corner with main logo */}
      <a
        href="/"
        onClick={(e) => handleNavClick(e, "/")}
        className="hidden xl:flex fixed top-6 right-6 xl:right-[100px] z-[50] cursor-pointer h-[52px] items-center"
      >
        <img
          src="/logo.png"
          alt="EXILENCE"
          className="h-11 w-auto max-w-[200px] opacity-90 hover:opacity-100 transition-all duration-300"
        />
      </a>

      {/* Desktop Navigation - Menu at top left */}
      <div
        ref={menuRef}
        className="hidden lg:flex fixed top-6 left-6 xl:left-[60px] z-[999] items-center"
      >
        {/* Menu Capsule */}
        <div className="flex items-center gap-5 xl:gap-7 px-[22px] pl-[22px] pr-[14px] py-[10px] rounded-lg bg-[#1A1A1A]/85 backdrop-blur-md border border-white/[0.12]">
          {/* Nav Links */}
          <nav className="flex items-center gap-5 xl:gap-7">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="nav-link nav-text-light text-[12.5px] uppercase tracking-[0.08em] font-medium transition-colors duration-300"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* CTA Buttons */}
          <a
            href="/ai-automation-opportunity-finder"
            onClick={(e) => {
              trackButtonClick('AI Opportunity Finder', 'navigation');
              handleNavClick(e, "/ai-automation-opportunity-finder");
            }}
            className="relative flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12.5px] font-medium text-[#D4D4D8] border border-white/[0.2] bg-transparent transition-all duration-300 hover:text-white hover:border-white/40"
          >
            <span className="relative z-10">AI Opportunity Finder</span>
            <ArrowUpRight className="w-3.5 h-3.5 relative z-10" />
          </a>
          <a
            ref={buttonRef}
            href="/contact"
            onClick={(e) => {
              trackButtonClick('Get in Touch', 'navigation');
              handleNavClick(e, "/contact");
            }}
            className="relative flex items-center gap-1.5 px-4 py-2 rounded-lg text-[12.5px] font-medium text-[#D4D4D8] border border-white/[0.2] bg-transparent transition-all duration-300 hover:text-white hover:border-white/40 button-neon"
          >
            <span className="relative z-10">Get in Touch</span>
            <ArrowUpRight className="w-3.5 h-3.5 relative z-10" />
          </a>
        </div>
      </div>

      {/* Mobile Navigation - Same top position and height as logo */}
      <div className="lg:hidden fixed top-5 left-4 sm:left-6 z-[9998] h-[52px]">
        <div
          className={`flex items-center gap-3 px-4 h-full border border-white/[0.12] rounded-full bg-[#1A1A1A]/85 backdrop-blur-md transition-all duration-300 ${mobileOpen ? "opacity-0 pointer-events-none" : "opacity-100"}`}
        >
          <button
            onClick={() => setMobileOpen(true)}
            className="text-[#D4D4D8] hover:text-white transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <a
            href="/contact"
            onClick={(e) => {
              trackButtonClick('Get in Touch (Mobile)', 'navigation').catch(() => {});
              handleNavClick(e, "/contact");
            }}
            className="flex items-center gap-1 px-3 py-2 min-h-[36px] rounded-full text-xs font-medium text-[#D4D4D8] border border-white/[0.2] bg-transparent"
          >
            Get in Touch
          </a>
        </div>
      </div>

      {/* Simple Mobile Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-[#0B0B0C]/95 backdrop-blur-sm flex flex-col items-center justify-center gap-8 z-[9999]"
          onClick={() => setMobileOpen(false)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMobileOpen(false);
            }}
            className="absolute top-5 right-4 sm:right-6 text-[#D4D4D8] hover:text-white transition-colors"
            aria-label="Close menu"
          >
            <X className="w-6 h-6" />
          </button>

          <div 
            className="flex flex-col items-center gap-8"
            onClick={(e) => e.stopPropagation()}
          >
            {navLinks.map((link, i) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  trackLinkClick(link.label, link.href, 'mobile-menu').catch(() => {});
                  handleNavClick(e, link.href);
                }}
                className="text-2xl font-medium text-[#D4D4D8] hover:text-white transition-colors cursor-pointer block text-center py-2"
              >
                {link.label}
              </a>
            ))}

            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                trackButtonClick('Get in Touch (Mobile Overlay)', 'mobile-menu').catch(() => {});
                handleNavClick(e, "/contact");
              }}
            className="mt-4 flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium text-white bg-gradient-to-br from-[#7C3AED] via-[#4F46E5] to-[#2563EB] cursor-pointer"
          >
            Get in Touch
            <ArrowUpRight className="w-4 h-4" />
          </a>
          <a
            href="/ai-automation-opportunity-finder"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              trackButtonClick('AI Opportunity Finder (Mobile Overlay)', 'mobile-menu').catch(() => {});
              handleNavClick(e, "/ai-automation-opportunity-finder");
            }}
            className="flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium text-[#D4D4D8] border border-white/[0.2] bg-transparent cursor-pointer"
          >
            AI Opportunity Finder
            <ArrowUpRight className="w-4 h-4" />
          </a>
          </div>
        </div>
      )}
    </>
  );
}
