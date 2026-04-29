"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIsDesktop } from "../hooks/useMediaQuery";

gsap.registerPlugin(ScrollTrigger);

const stages = [
  {
    id: "discovery",
    title: "Discovery",
    description: "We dive deep into your business, market, and audience to understand challenges and uncover opportunities for digital transformation.",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=600&fit=crop&q=80",
    gradient: "from-violet-500/10 to-purple-600/10",
  },
  {
    id: "strategy",
    title: "Strategy",
    description: "We craft a comprehensive roadmap aligned with your goals, defining the architecture, tech stack, and AI systems needed for dominance.",
    image: "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&h=600&fit=crop&q=80",
    gradient: "from-blue-500/10 to-cyan-600/10",
  },
  {
    id: "design-dev",
    title: "Design and Development",
    description: "Pixel-perfect interfaces combined with cutting-edge technology stack, built for scale, performance, and future-proof growth.",
    image: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=600&fit=crop&q=80",
    gradient: "from-emerald-500/10 to-teal-600/10",
  },
  {
    id: "growth",
    title: "Growth",
    description: "Data-driven optimization and AI-powered insights that turn visitors into loyal customers and drive continuous improvement.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop&q=80",
    gradient: "from-orange-500/10 to-red-600/10",
  },
];

export default function StickyStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isDesktop = useIsDesktop();

  useEffect(() => {
    // Skip complex scroll animations on mobile - use simple vertical layout
    if (!isDesktop) return;
    
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerRef.current,
          start: "top top",
          end: "+=400%",
          pin: true,
          scrub: 0.5,
          onUpdate: (self) => {
            const progress = self.progress;
            const activeIndex = Math.min(
              Math.floor(progress * stages.length),
              stages.length - 1
            );
            progressRefs.current.forEach((ref, i) => {
              if (ref) {
                ref.style.width = i <= activeIndex ? "48px" : "24px";
                ref.style.backgroundColor = i === activeIndex ? "#FFFFFF" : "rgba(255,255,255,0.2)";
              }
            });
          },
        },
      });

      // Initial state - show first stage
      gsap.set(textRefs.current[0], { opacity: 1, y: 0 });
      gsap.set(imageRefs.current[0], { opacity: 1, scale: 1, zIndex: 10 });

      // Create transitions for each stage
      stages.forEach((_, index) => {
        if (index === 0) return;

        const prevIndex = index - 1;
        const progress = index / (stages.length - 1);

        // Previous text exits
        tl.to(
          textRefs.current[prevIndex],
          { opacity: 0, y: -50, duration: 0.15, ease: "power2.in" },
          progress - 0.12
        );

        // Previous image exits with parallax
        tl.to(
          imageRefs.current[prevIndex],
          { opacity: 0, scale: 1.05, yPercent: -8, duration: 0.2, ease: "power2.in" },
          progress - 0.15
        );

        // New text enters
        tl.fromTo(
          textRefs.current[index],
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 0.15, ease: "power2.out" },
          progress - 0.08
        );

        // New image enters with parallax entrance
        tl.fromTo(
          imageRefs.current[index],
          { opacity: 0, scale: 1.1, yPercent: 15 },
          { opacity: 1, scale: 1, yPercent: 0, zIndex: 10, duration: 0.25, ease: "power2.out" },
          progress - 0.12
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [isDesktop]);

  return (
    <section ref={sectionRef} className="relative min-h-screen lg:min-h-screen bg-[#0B0B0C]">
      {/* Desktop Layout - Split with scroll animation */}
      <div ref={triggerRef} className="hidden lg:flex h-screen w-full bg-[#0B0B0C]">
        {/* Left: Sticky text content */}
        <div className="w-full lg:w-1/2 h-full flex items-center px-6 sm:px-12 lg:px-20">
          <div className="max-w-lg">
            <span className="text-[#D4D4D8] text-sm tracking-widest uppercase">
              Our Process
            </span>

            <div className="mt-8 relative h-[200px]">
              {stages.map((stage, index) => (
                <div
                  key={stage.id}
                  ref={(el) => { textRefs.current[index] = el; }}
                  className="absolute top-0 left-0 opacity-0"
                >
                  <h3 className="text-[clamp(2rem,5vw,4rem)] font-bold leading-[1.1]">
                    {stage.title}
                  </h3>
                  <p className="mt-6 text-base sm:text-lg text-[#D4D4D8] leading-relaxed">
                    {stage.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Progress indicators */}
            <div className="mt-12 flex gap-3">
              {stages.map((_, index) => (
                <div
                  key={index}
                  ref={(el) => { progressRefs.current[index] = el; }}
                  className="h-1 w-6 rounded-full bg-white/20 transition-all duration-300"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Scrolling visuals */}
        <div className="w-1/2 h-full relative overflow-hidden">
          <div className="absolute inset-8">
            {stages.map((stage, index) => (
              <div
                key={stage.id}
                ref={(el) => { imageRefs.current[index] = el; }}
                className="stage-visual absolute inset-0 rounded-3xl overflow-hidden opacity-0"
                style={{ zIndex: index }}
              >
                <img
                  src={stage.image}
                  alt={stage.title}
                  className="w-full h-full object-cover will-change-transform"
                  loading={index === 0 ? "eager" : "lazy"}
                  decoding="async"
                  fetchPriority={index === 0 ? "high" : "low"}
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${stage.gradient} mix-blend-overlay`}
                />
                <div className="absolute inset-0 bg-black/30" />
                <div className="absolute bottom-8 left-8">
                  <span className="text-[4rem] font-bold text-white/20 leading-none">
                    0{index + 1}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile/Tablet Layout - Vertical stack */}
      <div className="lg:hidden py-20 px-6 sm:px-12">
        <div>
          <span className="text-[#D4D4D8] text-sm tracking-widest uppercase">
            Our Process
          </span>

          <div className="mt-12 space-y-12 md:space-y-16">
            {stages.map((stage, index) => (
              <div key={stage.id} className="relative md:flex md:gap-8 md:items-center">
                <div className="relative h-[250px] md:h-[300px] md:w-1/2 rounded-2xl overflow-hidden mb-6 md:mb-0">
                  <img
                    src={stage.image}
                    alt={stage.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-br ${stage.gradient} mix-blend-overlay`} />
                  <div className="absolute inset-0 bg-black/20" />
                  <div className="absolute bottom-4 left-4">
                    <span className="text-[3rem] font-bold text-white/20 leading-none">
                      0{index + 1}
                    </span>
                  </div>
                </div>
                <div className="md:w-1/2">
                  <h3 className="text-[clamp(1.75rem,4vw,2.5rem)] font-bold leading-[1.1]">
                    {stage.title}
                  </h3>
                  <p className="mt-3 text-base text-[#D4D4D8] leading-relaxed">
                    {stage.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
