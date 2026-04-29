"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface Memory {
  industry: string;
  goal: string;
  revenue: string;
  mainProblem: string;
  automationLevel: string;
  intentScore: number;
  conversationSummary: string;
  name?: string;
  email?: string;
  company?: string;
}

interface AIConsultantContextType {
  memory: Memory;
  updateMemory: (updates: Partial<Memory>) => void;
  resetMemory: () => void;
  openChat: () => void;
}

const defaultMemory: Memory = {
  industry: "",
  goal: "",
  revenue: "",
  mainProblem: "",
  automationLevel: "",
  intentScore: 0,
  conversationSummary: "",
};

const AIConsultantContext = createContext<AIConsultantContextType | undefined>(undefined);

export function AIConsultantProvider({ children }: { children: ReactNode }) {
  const [memory, setMemory] = useState<Memory>(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("aiConsultantMemory");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          return defaultMemory;
        }
      }
    }
    return defaultMemory;
  });

  const updateMemory = (updates: Partial<Memory>) => {
    setMemory((prev) => ({ ...prev, ...updates }));
  };

  const resetMemory = () => {
    setMemory(defaultMemory);
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("aiConsultantMemory");
    }
  };

  const openChat = () => {
    // Dispatch custom event to open chat
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("openAIChat"));
    }
  };

  // Save memory to sessionStorage on changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("aiConsultantMemory", JSON.stringify(memory));
    }
  }, [memory]);

  return (
    <AIConsultantContext.Provider value={{ memory, updateMemory, resetMemory, openChat }}>
      {children}
    </AIConsultantContext.Provider>
  );
}

export function useAIConsultant() {
  const context = useContext(AIConsultantContext);
  if (!context) {
    throw new Error("useAIConsultant must be used within AIConsultantProvider");
  }
  return context;
}
