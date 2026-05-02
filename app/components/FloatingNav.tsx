"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { trackLinkClick, trackButtonClick } from "@/app/lib/analytics";
import { useLenis } from "@/app/context/LenisContext";

const navLinks = [
  { label: "Work", href: "/work", isPage: true },
  { label: "Case Studies", href: "/case-studies", isPage: true },
  { label: "Services", href: "/services", isPage: true },
  { label: "Industries", href: "/industries", isPage: true },
  { label: "About", href: "/about", isPage: true },
];

export default function FloatingNav() {
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLAnchorElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const magneticPosition = useRef({ x: 0, y: 0 });
  const { disableScrolling, enableScrolling } = useLenis();

  // Enhanced body scroll locking when mobile menu is open
  useEffect(() => {
    const htmlElement = document.documentElement;
    const bodyElement = document.body;
    
    if (mobileOpen) {
      // Disable Lenis smooth scrolling
      disableScrolling();
      
      // Save current scroll position
      const scrollY = window.scrollY;
      const scrollX = window.scrollX;
      
      // Apply scroll lock to both html and body
      htmlElement.style.overflow = 'hidden';
      htmlElement.style.position = 'fixed';
      htmlElement.style.top = `-${scrollY}px`;
      htmlElement.style.left = `-${scrollX}px`;
      htmlElement.style.width = '100vw';
      htmlElement.style.height = '100vh';
      
      bodyElement.style.overflow = 'hidden';
      bodyElement.style.position = 'fixed';
      bodyElement.style.touchAction = 'none';
      bodyElement.style.userSelect = 'none';
      bodyElement.style.webkitUserSelect = 'none';
      
      return () => {
        // Restore scroll position
        htmlElement.style.overflow = '';
        htmlElement.style.position = '';
        htmlElement.style.top = '';
        htmlElement.style.left = '';
        htmlElement.style.width = '';
        htmlElement.style.height = '';
        
        bodyElement.style.overflow = '';
        bodyElement.style.position = '';
        bodyElement.style.touchAction = '';
        bodyElement.style.userSelect = '';
        bodyElement.style.webkitUserSelect = '';
        
        // Restore scroll position
        window.scrollTo(scrollX, scrollY);
        
        // Re-enable Lenis smooth scrolling
        enableScrolling();
      };
    }
  }, [mobileOpen, disableScrolling, enableScrolling]);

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

  const handleNavClick = useCallback(async (e: React.MouseEvent<HTMLAnchorElement>, href: string, isPage?: boolean) => {
    e.preventDefault();
    
    // Track the click
    const linkText = e.currentTarget.textContent || href;
    await trackLinkClick(linkText, href, 'navigation');
    
    // Handle page navigation (for /work, /, etc.)
    if (isPage || href.startsWith("/")) {
      window.location.href = href;
      return;
    }
    
    // Handle internal anchor links
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setMobileOpen(false);
  }, []);

  return (
    <>
      {/* Mobile Logo - Centered */}
      <a
        href="/"
        onClick={(e) => handleNavClick(e, "/", true)}
        className="lg:hidden fixed top-5 left-1/2 -translate-x-1/2 z-[50] cursor-pointer h-[52px] flex items-center justify-center"
      >
        <img
          src="/Exilence Mobile.png"
          alt="EXILENCE"
          className="h-11 w-auto max-w-[200px] opacity-90 hover:opacity-100 transition-all duration-300"
        />
      </a>

      {/* Desktop Logo - Right corner with main logo */}
      <a
        href="/"
        onClick={(e) => handleNavClick(e, "/", true)}
        className="hidden lg:flex fixed top-6 right-6 xl:right-[100px] z-[50] cursor-pointer h-[52px] items-center"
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
        <div className="flex items-center gap-7 px-[22px] pl-[22px] pr-[14px] py-[10px] rounded-lg bg-[#1A1A1A]/60 border border-white/[0.12]">
          {/* Nav Links */}
          <nav className="flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href, link.isPage)}
                className="nav-link nav-text-light text-[12.5px] uppercase tracking-[0.08em] font-medium transition-colors duration-300"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* CTA Button with neon glow */}
          <a
            ref={buttonRef}
            href="/contact"
            onClick={async (e) => {
              await trackButtonClick('Get in Touch', 'navigation');
              handleNavClick(e, "/contact", true);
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
          className={`flex items-center gap-3 px-4 h-full border border-white/[0.12] rounded-full bg-[#1A1A1A]/60 transition-all duration-300 ${mobileOpen ? "opacity-0 pointer-events-none" : "opacity-100"}`}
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
            onClick={async (e) => {
              await trackButtonClick('Get in Touch (Mobile)', 'navigation');
              handleNavClick(e, "/contact", true);
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-medium text-[#D4D4D8] border border-white/[0.2] bg-transparent"
          >
            Get in Touch
          </a>
        </div>
      </div>

      {/* Mobile Overlay - Enhanced for touch responsiveness */}
      <div
        data-allow-touch="true"
        className={`fixed top-0 left-0 right-0 bottom-0 bg-[#0B0B0C]/95 backdrop-blur-sm flex flex-col items-center justify-center gap-8 transition-opacity duration-300 z-[999] ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        style={{
          touchAction: mobileOpen ? 'pan-y' : 'none',
          WebkitTapHighlightColor: 'transparent',
          WebkitTouchCallout: 'none',
          WebkitUserSelect: 'none',
          userSelect: 'none',
        }}
      >
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute top-5 right-4 sm:right-6 text-[#D4D4D8] hover:text-white transition-colors p-2 -m-2 cursor-pointer touch-manipulation"
          aria-label="Close menu"
          style={{
            touchAction: 'manipulation',
            WebkitTapHighlightColor: 'transparent',
          }}
        >
          <X className="w-6 h-6" />
        </button>

        {navLinks.map((link, i) => (
          <a
            key={link.label}
            href={link.href}
            onClick={async (e) => {
              e.preventDefault();
              await trackLinkClick(link.label, link.href, 'mobile-menu');
              handleNavClick(e, link.href, link.isPage);
            }}
            onTouchStart={() => {}} // Ensure touch events are handled
            className="text-2xl font-medium text-[#D4D4D8] hover:text-white transition-all duration-300 cursor-pointer touch-manipulation p-4 -m-4 block text-center"
            style={{
              transitionDelay: mobileOpen ? `${i * 50}ms` : "0ms",
              transform: mobileOpen ? "translateY(0)" : "translateY(16px)",
              opacity: mobileOpen ? 1 : 0,
              touchAction: 'manipulation',
              WebkitTapHighlightColor: 'transparent',
              WebkitTouchCallout: 'none',
              WebkitUserSelect: 'none',
              userSelect: 'none',
              pointerEvents: mobileOpen ? 'auto' : 'none',
            }}
          >
            {link.label}
          </a>
        ))}

        <a
          href="/contact"
          onClick={async (e) => {
            e.preventDefault();
            await trackButtonClick('Get in Touch (Mobile Overlay)', 'mobile-menu');
            handleNavClick(e, "/contact", true);
          }}
          onTouchStart={() => {}} // Ensure touch events are handled
          className="mt-4 flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium text-white bg-gradient-to-br from-[#7C3AED] via-[#4F46E5] to-[#2563EB] cursor-pointer touch-manipulation"
          style={{
            touchAction: 'manipulation',
            WebkitTapHighlightColor: 'transparent',
            WebkitTouchCallout: 'none',
            WebkitUserSelect: 'none',
            userSelect: 'none',
            pointerEvents: mobileOpen ? 'auto' : 'none',
          }}
        >
          Get in Touch
          <ArrowUpRight className="w-4 h-4" />
        </a>
      </div>
    </>
  );
}
