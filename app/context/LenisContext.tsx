"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

interface LenisContextType {
  isScrollingEnabled: boolean;
  disableScrolling: () => void;
  enableScrolling: () => void;
}

const LenisContext = createContext<LenisContextType | undefined>(undefined);

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const [isScrollingEnabled, setIsScrollingEnabled] = useState(true);
  const lenisInstancesRef = useRef<any[]>([]);

  const disableScrolling = () => {
    setIsScrollingEnabled(false);
    // Aggressively disable all Lenis instances
    lenisInstancesRef.current.forEach(lenis => {
      if (lenis) {
        lenis.stop();
        // Also destroy touch event handling
        if (lenis.destroy) {
          lenis.destroy();
        }
      }
    });
    
    // Add global touch event prevention
    document.addEventListener('touchmove', preventTouchMove, { passive: false });
    document.addEventListener('touchstart', preventTouchStart, { passive: false });
  };

  const enableScrolling = () => {
    setIsScrollingEnabled(true);
    // Re-enable all Lenis instances (they'll be re-created by pages)
    lenisInstancesRef.current.forEach(lenis => {
      if (lenis && lenis.start) {
        lenis.start();
      }
    });
    
    // Remove global touch event prevention
    document.removeEventListener('touchmove', preventTouchMove);
    document.removeEventListener('touchstart', preventTouchStart);
  };
  
  const preventTouchMove = (e: TouchEvent) => {
    e.preventDefault();
    return false;
  };
  
  const preventTouchStart = (e: TouchEvent) => {
    // Allow touch events on menu elements
    const target = e.target as HTMLElement;
    if (target.closest('[data-allow-touch]') || target.closest('a') || target.closest('button')) {
      return;
    }
    e.preventDefault();
    return false;
  };

  const registerLenis = (lenis: any) => {
    lenisInstancesRef.current.push(lenis);
    if (!isScrollingEnabled) {
      lenis.stop();
    }
  };

  const unregisterLenis = (lenis: any) => {
    const index = lenisInstancesRef.current.indexOf(lenis);
    if (index > -1) {
      lenisInstancesRef.current.splice(index, 1);
    }
  };

  return (
    <LenisContext.Provider
      value={{
        isScrollingEnabled,
        disableScrolling,
        enableScrolling,
      }}
    >
      <LenisManager registerLenis={registerLenis} unregisterLenis={unregisterLenis} />
      {children}
    </LenisContext.Provider>
  );
}

function LenisManager({ 
  registerLenis, 
  unregisterLenis 
}: { 
  registerLenis: (lenis: any) => void;
  unregisterLenis: (lenis: any) => void;
}) {
  // This component will be used by pages to register their Lenis instances
  useEffect(() => {
    // Store the registration functions globally for pages to use
    (window as any).__lenisManager = {
      registerLenis,
      unregisterLenis,
    };
    
    return () => {
      delete (window as any).__lenisManager;
    };
  }, [registerLenis, unregisterLenis]);

  return null;
}

export function useLenis() {
  const context = useContext(LenisContext);
  if (context === undefined) {
    throw new Error("useLenis must be used within a LenisProvider");
  }
  return context;
}

// Hook for pages to easily register their Lenis instances
export function useRegisterLenis(lenis: any | null) {
  useEffect(() => {
    if (!lenis) return;
    
    const manager = (window as any).__lenisManager;
    if (manager) {
      manager.registerLenis(lenis);
    }
    
    return () => {
      if (manager) {
        manager.unregisterLenis(lenis);
      }
    };
  }, [lenis]);
}
