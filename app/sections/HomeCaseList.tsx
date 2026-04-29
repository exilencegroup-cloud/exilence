"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { services, Service } from "../data/services";
import { useMousePosition } from "../hooks/useMousePosition";
import { useIsDesktop } from "../hooks/useMediaQuery";
import { ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface ServiceItemProps {
  service: Service;
  index: number;
  isActive: boolean;
  onHover: (index: number | null) => void;
  mousePosition: { x: number; y: number };
}

function ServiceItem({
  service,
  index,
  isActive,
  onHover,
  mousePosition,
}: ServiceItemProps) {
  const itemRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const isDesktop = useIsDesktop();
  const [isTabletOrLarger, setIsTabletOrLarger] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkScreenSize = () => {
      setIsTabletOrLarger(window.innerWidth >= 768);
    };
    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  useEffect(() => {
    if ((!isDesktop && !isTabletOrLarger) || !imageRef.current) return;

    if (isActive) {
      gsap.to(imageRef.current, {
        x: mousePosition.x * 0.15,
        y: mousePosition.y * 0.15,
        duration: 0.6,
        ease: "power3.out",
      });
    }
  }, [isActive, mousePosition, isDesktop, isTabletOrLarger]);

  const handleMouseEnter = () => {
    onHover(index);
    if (itemRef.current) {
      gsap.to(itemRef.current.querySelector(".service-title"), {
        x: 12,
        duration: 0.3,
        ease: "power2.out",
      });
      gsap.to(itemRef.current.querySelector(".service-title"), {
        color: "#FFFFFF",
        duration: 0.3,
      });
    }
  };

  const handleMouseLeave = () => {
    onHover(null);
    if (itemRef.current) {
      gsap.to(itemRef.current.querySelector(".service-title"), {
        x: 0,
        duration: 0.3,
        ease: "power2.out",
      });
      gsap.to(itemRef.current.querySelector(".service-title"), {
        color: "#A1A1AA",
        duration: 0.3,
      });
    }
  };

  const handleClick = () => {
    if (!isDesktop && !isTabletOrLarger) {
      onHover(isActive ? null : index);
    } else {
      // Navigate to service detail page
      router.push(`/services/${service.id}`);
    }
  };

  return (
    <div
      ref={itemRef}
      className="relative h-[120px] lg:h-[140px] flex items-center border-b border-white/[0.08] cursor-pointer group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <div className="flex items-center justify-between px-6 lg:px-20 w-full">
        <div className="flex-1">
          <h3 className="service-title text-[clamp(1.5rem,3.5vw,3rem)] font-semibold text-[#D4D4D8] transition-colors duration-300">
            {service.title}
          </h3>
        </div>

        <div className="hidden lg:block flex-1" />

        <div className="text-right flex-shrink-0 max-w-[40%] lg:max-w-[40%] sm:max-w-[30%]">
          <span className="text-sm lg:text-base text-[#D4D4D8] font-light whitespace-pre-line">{service.year}</span>
        </div>
      </div>

      {(isDesktop || isTabletOrLarger) && (
        <div
          ref={imageRef}
          className={`fixed pointer-events-none z-50 w-[350px] h-[250px] rounded-xl overflow-hidden transition-all duration-500 ${
            isActive ? "opacity-100 scale-100" : "opacity-0 scale-95"
          }`}
          style={{
            left: "50%",
            top: "50%",
            marginLeft: "-175px",
            marginTop: "-125px",
            filter: isActive ? "blur(0px)" : "blur(10px)",
            transform: isActive ? "scale(1)" : "scale(1.1)",
          }}
        >
          <img
            src={service.image}
            alt={service.title}
            className="w-full h-full object-cover"
          />
          <div
            className={`absolute inset-0 bg-gradient-to-br ${service.gradient} mix-blend-overlay`}
          />
        </div>
      )}

      {!isDesktop && !isTabletOrLarger && isActive && (
        <div className="mt-6 px-6">
          <div className="relative h-[200px] rounded-xl overflow-hidden">
            <img
              src={service.image}
              alt={service.title}
              className="w-full h-full object-cover"
            />
            <div
              className={`absolute inset-0 bg-gradient-to-br ${service.gradient} mix-blend-overlay`}
            />
          </div>
          <p className="mt-4 text-sm text-[#D4D4D8]">{service.description}</p>
        </div>
      )}
    </div>
  );
}

export default function HomeCaseList() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const mousePosition = useMousePosition(0.1);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: titleRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );

      const items = sectionRef.current?.querySelectorAll(".service-item-wrapper");
      if (items) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 60%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="selected-services"
      className="relative py-20 lg:py-32 bg-[#0A0A0A]"
    >
      <div ref={titleRef} className="px-6 lg:px-20 mb-12 lg:mb-20">
        <span className="text-[#00F0FF] text-sm tracking-widest uppercase">
          What We Do
        </span>
        <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">
          Selected Services
        </h2>
      </div>

      <div className="relative">
        {services
          .filter(service => [
            "ai-brand-digital-experience",
            "intelligence-decision-systems",
            "autonomous-agent-systems"
          ].includes(service.id))
          .map((service, index) => (
          <div key={service.id} className="service-item-wrapper">
            <ServiceItem
              service={service}
              index={index}
              isActive={activeIndex === index}
              onHover={setActiveIndex}
              mousePosition={mousePosition}
            />
          </div>
        ))}
      </div>

      <div ref={titleRef} className="px-6 lg:px-20 mt-12 lg:mt-16">
        <Link
          href="/services"
          className="group inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-white text-[#0B0B0C] font-semibold hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105"
        >
          View All Services
          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </section>
  );
}
