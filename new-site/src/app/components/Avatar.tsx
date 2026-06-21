"use client";

import { motion } from "framer-motion";
import Image from "next/image";

interface AvatarProps {
  phase: "entering" | "center" | "left";
}

export default function Avatar({ phase }: AvatarProps) {
  const getPosition = () => {
    switch (phase) {
      case "entering":
        return { x: 0, scale: 0.8, opacity: 0 };
      case "center":
        return { x: 0, scale: 1, opacity: 1 };
      case "left":
        return { x: 0, scale: 1, opacity: 1 };
    }
  };

  const pos = getPosition();

  return (
    <motion.div
      className="relative"
      initial={{ scale: 0.8, opacity: 0, y: 20 }}
      animate={{
        scale: pos.scale,
        opacity: pos.opacity,
        y: 0,
      }}
      transition={{
        duration: 1.2,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    >
      {/* Outer glow ring */}
      <motion.div
        className="absolute -inset-4 rounded-full"
        style={{
          background:
            "conic-gradient(from 0deg, #6c5ce7, #a29bfe, #81ecec, #6c5ce7)",
          filter: "blur(20px)",
          opacity: 0.4,
        }}
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      {/* Avatar container */}
      <div
        className="relative w-48 h-48 md:w-56 md:h-56 rounded-full overflow-hidden"
        style={{
          animation: "pulse-glow 3s ease-in-out infinite",
          border: "2px solid rgba(108, 92, 231, 0.5)",
        }}
      >
        {/* Gradient overlay for cinematic feel */}
        <div
          className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background:
              "linear-gradient(135deg, rgba(108,92,231,0.2) 0%, transparent 50%, rgba(129,236,236,0.15) 100%)",
          }}
        />

        <Image
          src="/avatar-stylized.png"
          alt="Nishant"
          width={224}
          height={224}
          className="w-full h-full object-cover object-center"
          priority
        />
      </div>

      {/* Status indicator */}
      <motion.div
        className="absolute bottom-2 right-2 w-5 h-5 rounded-full z-20"
        style={{
          background: "#00b894",
          border: "3px solid var(--background)",
          boxShadow: "0 0 10px rgba(0, 184, 148, 0.6)",
        }}
        animate={{
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
        }}
      />
    </motion.div>
  );
}
