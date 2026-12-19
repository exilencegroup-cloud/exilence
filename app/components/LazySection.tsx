"use client";

import dynamic from "next/dynamic";

// Loading skeleton component
const SectionSkeleton = () => (
  <div className="animate-pulse">
    <div className="h-32 bg-gray-800 rounded-lg mb-8"></div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-64 bg-gray-800 rounded-lg"></div>
      ))}
    </div>
  </div>
);

// Lazy loaded section wrapper
export function createLazySection<T extends Record<string, any>>(
  importFunc: () => Promise<{ default: React.ComponentType<T> }>,
  componentName: string
) {
  const LazyComponent = dynamic(importFunc, {
    loading: () => <SectionSkeleton />,
    ssr: false, // Disable server-side rendering for better performance
  });
  
  return LazyComponent;
}

// Predefined lazy sections
export const LazyStatement = dynamic(
  () => import("../sections/Statement"),
  { 
    loading: () => <SectionSkeleton />,
    ssr: false 
  }
);

export const LazyProjects = dynamic(
  () => import("../sections/Projects"),
  { 
    loading: () => <SectionSkeleton />,
    ssr: false 
  }
);

export const LazyHorizontalScroll = dynamic(
  () => import("../sections/HorizontalScroll"),
  { 
    loading: () => <SectionSkeleton />,
    ssr: false 
  }
);

export const LazyStickyStory = dynamic(
  () => import("../sections/StickyStory"),
  { 
    loading: () => <SectionSkeleton />,
    ssr: false 
  }
);
