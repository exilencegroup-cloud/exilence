"use client";

import { useEffect, useRef, useState } from "react";

interface LazyAnimationProps {
  children: React.ReactNode;
  threshold?: number;
  rootMargin?: string;
  delay?: number;
  className?: string;
}

export default function LazyAnimation({
  children,
  threshold = 0.1,
  rootMargin = "50px",
  delay = 0,
  className = "",
}: LazyAnimationProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setTimeout(() => {
            setIsVisible(true);
            setHasAnimated(true);
          }, delay);
        }
      },
      {
        threshold,
        rootMargin,
      }
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [threshold, rootMargin, delay, hasAnimated]);

  return (
    <div ref={elementRef} className={className}>
      {children}
    </div>
  );
}

// Hook for lazy loading GSAP animations
export function useLazyAnimation(
  animationCallback: () => void,
  dependencies: any[] = []
) {
  const [hasAnimated, setHasAnimated] = useState(false);
  const elementRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element || hasAnimated) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          animationCallback();
          setHasAnimated(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.1,
        rootMargin: "50px",
      }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [animationCallback, hasAnimated, ...dependencies]);

  return elementRef;
}
