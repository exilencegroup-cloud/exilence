"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Avatar from "./Avatar";
import ChatBubble from "./ChatBubble";
import Particles from "./Particles";

type Phase = "init" | "avatar-enter" | "chatting" | "reveal";

const introMessages = [
  "Hey there! I'm Nishant 👋",
  "I build digital experiences that leave a mark.",
  "Full-stack dev, creative thinker, problem solver.",
  "Let me show you what I do...",
];

function CinematicOverlay() {
  return (
    <>
      {/* Film grain */}
      <div
        className="fixed inset-0 pointer-events-none z-50 opacity-[0.03]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          animation: "grain 0.5s steps(1) infinite",
        }}
      />
      {/* Vignette */}
      <div
        className="fixed inset-0 pointer-events-none z-40"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 50%, rgba(0, 0, 0, 0.6) 100%)",
        }}
      />
      {/* Scanline */}
      <div
        className="fixed inset-0 pointer-events-none z-40 opacity-[0.015]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)",
        }}
      />
    </>
  );
}

function HeroContent() {
  return (
    <motion.div
      className="space-y-6 md:space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      {/* Tagline */}
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.1 }}
      >
        <span
          className="inline-block text-xs md:text-sm font-mono tracking-[0.3em] uppercase px-4 py-2 rounded-full"
          style={{
            background: "rgba(108, 92, 231, 0.1)",
            border: "1px solid rgba(108, 92, 231, 0.3)",
            color: "rgba(162, 155, 254, 0.9)",
          }}
        >
          Creative Developer
        </span>
      </motion.div>

      {/* Name */}
      <motion.h1
        className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight"
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.25 }}
      >
        <span className="block" style={{ color: "rgba(255,255,255,0.95)" }}>
          Nishant
        </span>
        <span
          className="block bg-clip-text text-transparent"
          style={{
            backgroundImage:
              "linear-gradient(135deg, #6c5ce7, #a29bfe, #81ecec)",
          }}
        >
          Chopra
        </span>
      </motion.h1>

      {/* Description */}
      <motion.p
        className="text-base md:text-lg max-w-md leading-relaxed"
        style={{ color: "rgba(255, 255, 255, 0.55)" }}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.4 }}
      >
        Crafting immersive digital experiences through code, design, and
        relentless curiosity. Turning complex problems into elegant solutions.
      </motion.p>

      {/* Stats */}
      <motion.div
        className="flex gap-8 md:gap-12"
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.55 }}
      >
        {[
          { value: "5+", label: "Years Exp." },
          { value: "50+", label: "Projects" },
          { value: "30+", label: "Happy Clients" },
        ].map((stat) => (
          <div key={stat.label}>
            <div
              className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, #6c5ce7, #a29bfe)",
              }}
            >
              {stat.value}
            </div>
            <div
              className="text-xs md:text-sm mt-1 font-mono tracking-wider"
              style={{ color: "rgba(255, 255, 255, 0.35)" }}
            >
              {stat.label}
            </div>
          </div>
        ))}
      </motion.div>

      {/* CTA Buttons */}
      <motion.div
        className="flex flex-wrap gap-4 pt-2"
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.7 }}
      >
        <motion.button
          className="group relative px-8 py-3 rounded-full text-sm font-semibold overflow-hidden cursor-pointer"
          style={{
            background: "linear-gradient(135deg, #6c5ce7, #a29bfe)",
            color: "#fff",
            border: "none",
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
        >
          <span className="relative z-10">View My Work</span>
          <motion.div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg, #a29bfe, #6c5ce7)",
            }}
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          />
        </motion.button>

        <motion.button
          className="px-8 py-3 rounded-full text-sm font-semibold cursor-pointer"
          style={{
            background: "transparent",
            color: "rgba(255, 255, 255, 0.8)",
            border: "1px solid rgba(108, 92, 231, 0.4)",
          }}
          whileHover={{
            scale: 1.05,
            borderColor: "rgba(108, 92, 231, 0.8)",
            backgroundColor: "rgba(108, 92, 231, 0.1)",
          }}
          whileTap={{ scale: 0.98 }}
        >
          Get in Touch
        </motion.button>
      </motion.div>
    </motion.div>
  );
}

export default function HeroSection() {
  const [phase, setPhase] = useState<Phase>("init");

  useEffect(() => {
    const timer = setTimeout(() => setPhase("avatar-enter"), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (phase === "avatar-enter") {
      const timer = setTimeout(() => setPhase("chatting"), 1200);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  const handleChatComplete = useCallback(() => {
    setTimeout(() => setPhase("reveal"), 300);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <Particles />
      <CinematicOverlay />

      {/* Ambient background glows */}
      <div
        className="absolute top-1/4 -left-32 w-96 h-96 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(108, 92, 231, 0.15), transparent 70%)",
          filter: "blur(80px)",
        }}
      />
      <div
        className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(129, 236, 236, 0.1), transparent 70%)",
          filter: "blur(80px)",
        }}
      />

      {/* Main content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12">
        <AnimatePresence mode="wait">
          {/* Phase: Avatar centered with chat */}
          {(phase === "avatar-enter" || phase === "chatting") && (
            <motion.div
              key="center-phase"
              className="flex flex-col items-center justify-center gap-8"
              exit={{
                opacity: 0,
                transition: { duration: 0.5 },
              }}
            >
              <Avatar phase={phase === "avatar-enter" ? "entering" : "center"} />
              <ChatBubble
                messages={introMessages}
                onComplete={handleChatComplete}
                isVisible={phase === "chatting"}
              />
            </motion.div>
          )}

          {/* Phase: Avatar left + Hero content right */}
          {phase === "reveal" && (
            <motion.div
              key="reveal-phase"
              className="flex flex-col md:flex-row items-center gap-12 md:gap-16 lg:gap-24"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              {/* Left: Avatar + mini info */}
              <motion.div
                className="flex flex-col items-center gap-6 shrink-0"
                initial={{ opacity: 0, x: -60 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
              >
                <Avatar phase="left" />

                {/* Social links under avatar */}
                <motion.div
                  className="flex gap-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >
                  {["GitHub", "LinkedIn", "Twitter"].map((platform, i) => (
                    <motion.a
                      key={platform}
                      href="#"
                      className="text-xs font-mono tracking-wider px-3 py-1.5 rounded-full transition-all"
                      style={{
                        color: "rgba(255, 255, 255, 0.4)",
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                      }}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 + i * 0.1 }}
                      whileHover={{
                        color: "rgba(255, 255, 255, 0.9)",
                        borderColor: "rgba(108, 92, 231, 0.5)",
                        backgroundColor: "rgba(108, 92, 231, 0.1)",
                      }}
                    >
                      {platform}
                    </motion.a>
                  ))}
                </motion.div>
              </motion.div>

              {/* Right: Hero content */}
              <HeroContent />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Initial loading state */}
        {phase === "init" && (
          <motion.div
            className="flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              className="w-12 h-12 rounded-full"
              style={{
                border: "2px solid rgba(108, 92, 231, 0.2)",
                borderTopColor: "#6c5ce7",
              }}
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        )}
      </div>

      {/* Scroll indicator */}
      {phase === "reveal" && (
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
        >
          <span
            className="text-xs font-mono tracking-widest uppercase"
            style={{ color: "rgba(255, 255, 255, 0.3)" }}
          >
            Scroll
          </span>
          <motion.div
            className="w-5 h-8 rounded-full flex justify-center pt-2"
            style={{ border: "1px solid rgba(255, 255, 255, 0.2)" }}
          >
            <motion.div
              className="w-1 h-2 rounded-full"
              style={{ background: "rgba(108, 92, 231, 0.8)" }}
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </motion.div>
        </motion.div>
      )}
    </section>
  );
}
