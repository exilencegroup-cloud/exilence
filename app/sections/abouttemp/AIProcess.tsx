"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { processData } from "../../data/aiServiceData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function AIProcess() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const container = containerRef.current;
    const progress = progressRef.current;
    
    if (!section || !container || !progress) return;

    const ctx = gsap.context(() => {
      const totalSteps = processData.steps.length;
      
      // Animate progress bar based on scroll - instant snap, no smooth scrub
      gsap.to(progress, {
        height: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: false,
        },
      });

      // Get all steps and visuals
      const steps = container.querySelectorAll(".process-step");
      const visuals = container.querySelectorAll(".step-visual");

        // Create scroll-triggered animations for each step
      steps.forEach((step, index) => {
        const visual = visuals[index];
        
        // Set initial visibility
        gsap.set(visual, { visibility: index === 0 ? "visible" : "hidden" });
        
        // Calculate scroll percentages for this step
        const stepStart = (index / totalSteps);
        const stepEnd = ((index + 1) / totalSteps);
        
        // Create timeline for step activation
        ScrollTrigger.create({
          trigger: section,
          start: `${stepStart * 100}% top`,
          end: `${stepEnd * 100}% top`,
          onEnter: () => {
            // Activate current step
            gsap.to(step, { opacity: 1, y: 0, duration: 0.5, ease: EASE });
            gsap.to(visual, { 
              scale: 1, 
              opacity: 1, 
              visibility: "visible",
              duration: 0.5, 
              ease: EASE 
            });
            
            // Hide other visuals
            visuals.forEach((v, i) => {
              if (i !== index) {
                gsap.to(v, { opacity: 0, visibility: "hidden", duration: 0.3 });
              }
            });
            
            // Update step styling
            step.classList.add("active");
            const circle = step.querySelector(".step-circle");
            if (circle) {
              circle.classList.remove("border-white/30", "text-white/50");
              circle.classList.add("border-white", "text-white");
            }
          },
          onLeave: () => {
            if (index < totalSteps - 1) {
              // Fade out when leaving (except last step)
              gsap.to(step, { opacity: 0.3, y: -20, duration: 0.5, ease: EASE });
              gsap.to(visual, { 
                scale: 1.1, 
                opacity: 0,
                visibility: "hidden", 
                duration: 0.5, 
                ease: EASE 
              });
              step.classList.remove("active");
              const circle = step.querySelector(".step-circle");
              if (circle) {
                circle.classList.add("border-white/30", "text-white/50");
                circle.classList.remove("border-white", "text-white");
              }
            }
          },
          onEnterBack: () => {
            // Reactivate when scrolling back up
            gsap.to(step, { opacity: 1, y: 0, duration: 0.5, ease: EASE });
            gsap.to(visual, { 
              scale: 1, 
              opacity: 1, 
              visibility: "visible",
              duration: 0.5, 
              ease: EASE 
            });
            
            // Hide other visuals
            visuals.forEach((v, i) => {
              if (i !== index) {
                gsap.to(v, { opacity: 0, visibility: "hidden", duration: 0.3 });
              }
            });
            
            step.classList.add("active");
            const circle = step.querySelector(".step-circle");
            if (circle) {
              circle.classList.remove("border-white/30", "text-white/50");
              circle.classList.add("border-white", "text-white");
            }
          },
          onLeaveBack: () => {
            if (index > 0) {
              gsap.to(step, { opacity: 0.3, y: 20, duration: 0.5, ease: EASE });
              gsap.to(visual, { 
                scale: 1.1, 
                opacity: 0,
                visibility: "hidden", 
                duration: 0.5, 
                ease: EASE 
              });
              step.classList.remove("active");
              const circle = step.querySelector(".step-circle");
              if (circle) {
                circle.classList.add("border-white/30", "text-white/50");
                circle.classList.remove("border-white", "text-white");
              }
            }
          },
        });
      });

      // Set initial states
      gsap.set(steps, { opacity: 0.3, y: 20 });
      gsap.set(visuals, { scale: 1.1, opacity: 0.3 });
      
      // Activate first step initially
      if (steps[0]) {
        gsap.set(steps[0], { opacity: 1, y: 0 });
        steps[0].classList.add("active");
        const firstCircle = steps[0].querySelector(".step-circle");
        if (firstCircle) {
          firstCircle.classList.remove("border-white/30", "text-white/50");
          firstCircle.classList.add("border-white", "text-white");
        }
      }
      if (visuals[0]) {
        gsap.set(visuals[0], { scale: 1, opacity: 1 });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative bg-[#0B0B0C]"
      style={{ height: "500vh" }}
    >
      <div 
        ref={containerRef}
        className="sticky top-0 h-screen flex"
      >
        {/* LEFT: Steps */}
        <div className="w-1/2 flex items-center px-6 lg:px-20 py-32">
          <div className="w-full max-w-xl">
            {/* Section Header */}
            <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">
              {processData.label}
            </span>
            <h2 className="mt-4 mb-16 text-[clamp(2rem,4vw,3rem)] font-bold text-white">
              {processData.title}
            </h2>

            {/* Progress Indicator */}
            <div className="relative mb-12">
              <div className="absolute left-[19px] top-0 bottom-0 w-[2px] bg-white/10" />
              <div
                ref={progressRef}
                className="absolute left-[19px] top-0 w-[2px] bg-white/40"
                style={{ height: "0%" }}
              />

              {/* Steps */}
              <div className="space-y-8">
                {processData.steps.map((step, index) => (
                  <div
                    key={index}
                    className="process-step flex gap-6"
                  >
                    {/* Number circle */}
                    <div className="step-circle flex-shrink-0 w-10 h-10 rounded-full border-2 border-white/30 flex items-center justify-center font-semibold text-white/50 transition-all duration-500">
                      {step.number}
                    </div>

                    {/* Content */}
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-2">
                        {step.title}
                      </h3>
                      <ul className="space-y-1">
                        {step.points.map((point, pIndex) => (
                          <li
                            key={pIndex}
                            className="text-sm text-[#D4D4D8] flex items-center gap-2"
                          >
                            <span className="w-1 h-1 bg-white rounded-full" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Visuals */}
        <div className="w-1/2 relative overflow-hidden bg-[#111111] flex items-center justify-center">
          {processData.steps.map((step, index) => (
            <div
              key={index}
              className="step-visual absolute inset-0 flex items-center justify-center"
            >
              {/* Abstract step visual */}
              <div className="relative w-80 h-80">
                {/* Step number large */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[12rem] font-bold text-white/5">
                    {step.number}
                  </span>
                </div>

                {/* Icon representation */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 border border-white/20 rounded-2xl flex items-center justify-center bg-white/5 backdrop-blur-sm">
                    <span className="text-white text-4xl font-light">
                      {step.number}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        /* Animations removed for cleaner visuals */
      `}</style>
    </section>
  );
}
