"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface MousePosition {
  x: number;
  y: number;
  normalizedX: number;
  normalizedY: number;
}

// Smooth lerp function for cursor following
const lerp = (start: number, end: number, factor: number) => {
  return start + (end - start) * factor;
};

export function useMousePosition(smoothness: number = 0.15): MousePosition {
  const [position, setPosition] = useState<MousePosition>({
    x: 0,
    y: 0,
    normalizedX: 0,
    normalizedY: 0,
  });

  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | undefined>(undefined);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    targetRef.current = {
      x: e.clientX,
      y: e.clientY,
    };
  }, []);

  useEffect(() => {
    const animate = () => {
      // Smooth interpolation
      currentRef.current.x = lerp(
        currentRef.current.x,
        targetRef.current.x,
        smoothness
      );
      currentRef.current.y = lerp(
        currentRef.current.y,
        targetRef.current.y,
        smoothness
      );

      // Calculate normalized values (-1 to 1)
      const normalizedX = (currentRef.current.x / window.innerWidth) * 2 - 1;
      const normalizedY = (currentRef.current.y / window.innerHeight) * 2 - 1;

      setPosition({
        x: currentRef.current.x,
        y: currentRef.current.y,
        normalizedX,
        normalizedY,
      });

      rafRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [handleMouseMove, smoothness]);

  return position;
}

// Hook specifically for element-relative mouse position
export function useRelativeMousePosition(
  ref: React.RefObject<HTMLElement | null>,
  smoothness: number = 0.1
) {
  const [position, setPosition] = useState({ x: 0, y: 0, isInside: false });
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      targetRef.current = { x, y };
    };

    const handleMouseEnter = () => {
      setPosition((prev) => ({ ...prev, isInside: true }));
    };

    const handleMouseLeave = () => {
      setPosition((prev) => ({ ...prev, isInside: false }));
    };

    const animate = () => {
      currentRef.current.x = lerp(
        currentRef.current.x,
        targetRef.current.x,
        smoothness
      );
      currentRef.current.y = lerp(
        currentRef.current.y,
        targetRef.current.y,
        smoothness
      );

      setPosition((prev) => ({
        ...prev,
        x: currentRef.current.x,
        y: currentRef.current.y,
      }));

      rafRef.current = requestAnimationFrame(animate);
    };

    element.addEventListener("mousemove", handleMouseMove);
    element.addEventListener("mouseenter", handleMouseEnter);
    element.addEventListener("mouseleave", handleMouseLeave);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      element.removeEventListener("mousemove", handleMouseMove);
      element.removeEventListener("mouseenter", handleMouseEnter);
      element.removeEventListener("mouseleave", handleMouseLeave);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [ref, smoothness]);

  return position;
}
