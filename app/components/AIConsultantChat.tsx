"use client";

import { useState, useRef, useEffect } from "react";
import { useAIConsultant } from "../context/AIConsultantContext";
import { calculateLeadScore } from "../utils/leadScoring";
import { MessageSquare, X, Send, Loader2, RefreshCw, Calendar, Bot, ChevronDown, ChevronUp } from "lucide-react";

interface Message {
  role: "user" | "assistant" | "case_study";
  content: string;
}


interface ReferrerContext {
  page: string;
  service: string | null;
}

export default function AIConsultantChat() {
  const { memory, updateMemory, resetMemory } = useAIConsultant();
  const [isOpen, setIsOpen] = useState(false);
  const [referrerContext, setReferrerContext] = useState<ReferrerContext | null>(null);
  const CHAT_VERSION = "v3-dynamic-conversation";

  const [messages, setMessages] = useState<Message[]>(() => {
    if (typeof window !== "undefined") {
      // Check version to bust cache
      const savedVersion = sessionStorage.getItem("aiChatVersion");
      if (savedVersion !== CHAT_VERSION) {
        sessionStorage.removeItem("aiConsultantMessages");
        sessionStorage.setItem("aiChatVersion", CHAT_VERSION);
        return [];
      }
      const saved = sessionStorage.getItem("aiConsultantMessages");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showStrategy, setShowStrategy] = useState(false);
  const [strategy, setStrategy] = useState<any>(null);
  const [isGeneratingStrategy, setIsGeneratingStrategy] = useState(false);
  const [showEmailInput, setShowEmailInput] = useState(false);
  const [isFormExpanded, setIsFormExpanded] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [projectType, setProjectType] = useState("");
  const [timeline, setTimeline] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Parse markdown for proper formatting
  const parseMarkdown = (text: string) => {
    // Bold: **text** or __text__
    let parsed = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    parsed = parsed.replace(/__(.*?)__/g, '<strong>$1</strong>');
    
    // Italic: *text* or _text_
    parsed = parsed.replace(/\*(?!\*)(.*?)\*/g, '<em>$1</em>');
    parsed = parsed.replace(/_(?!_)(.*?)_/g, '<em>$1</em>');
    
    // Code: `text`
    parsed = parsed.replace(/`(.*?)`/g, '<code class="bg-white/10 px-1 rounded text-xs">$1</code>');
    
    // Line breaks
    parsed = parsed.replace(/\n/g, '<br />');
    
    return parsed;
  };

  // Parse implementation plan from message content
  const parseImplementationPlan = (content: string) => {
    const lines = content.split('\n');
    const plan: any = { title: '', phases: [], expectedResults: [], startIndex: -1, endIndex: -1 };
    let currentPhase: any = null;
    let inExpectedResults = false;
    let inPlan = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();
      
      // Detect start of implementation plan
      if (trimmed.includes('Implementation Plan') && !inPlan) {
        inPlan = true;
        plan.startIndex = i;
        plan.title = trimmed.replace(':', '');
        continue;
      }

      if (!inPlan) continue;

      // Detect expected results section
      if (trimmed.includes('Expected Results')) {
        inExpectedResults = true;
        continue;
      }

      // Detect phase
      const phaseMatch = trimmed.match(/^Phase\s+\d+\s*[-:]\s*(.+)/i);
      if (phaseMatch && !inExpectedResults) {
        if (currentPhase) plan.phases.push(currentPhase);
        currentPhase = { title: phaseMatch[1], items: [] };
        continue;
      }

      // Add items to current phase
      if (currentPhase && trimmed.startsWith('-') && !inExpectedResults) {
        currentPhase.items.push(trimmed.substring(1).trim());
        continue;
      }

      // Add expected results
      if (inExpectedResults && trimmed.startsWith('-')) {
        plan.expectedResults.push(trimmed.substring(1).trim());
        continue;
      }

      // Detect end of plan (next major section)
      if (inPlan && trimmed.length > 0 && !trimmed.startsWith('-') && !phaseMatch && !inExpectedResults && !trimmed.includes('Phase') && plan.phases.length > 0) {
        plan.endIndex = i;
        break;
      }
    }

    if (currentPhase) plan.phases.push(currentPhase);
    if (plan.endIndex === -1) plan.endIndex = lines.length;
    
    return plan.phases.length > 0 ? plan : null;
  };

  const ImplementationPlanRenderer = ({ plan }: { plan: any }) => {
    if (!plan) return null;

    return (
      <div className="mt-3 space-y-3">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h4 className="text-white font-semibold text-sm">{plan.title}</h4>
        </div>

        <div className="space-y-2">
          {plan.phases.map((phase: any, index: number) => (
            <div key={index} className="bg-white/5 rounded-lg p-3 border border-white/10">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-purple-500/20 rounded-full flex items-center justify-center text-xs font-bold text-purple-300">
                  {index + 1}
                </div>
                <h5 className="text-white/90 font-medium text-xs">{phase.title}</h5>
              </div>
              <ul className="space-y-1 ml-8">
                {phase.items.map((item: string, i: number) => (
                  <li key={i} className="text-white/60 text-xs flex items-start gap-2">
                    <span className="text-purple-400 mt-1">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {plan.expectedResults.length > 0 && (
          <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg p-3 border border-green-500/20">
            <div className="flex items-center gap-2 mb-2">
              <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h5 className="text-green-300 font-semibold text-xs">Expected Results</h5>
            </div>
            <ul className="space-y-1">
              {plan.expectedResults.map((result: string, i: number) => (
                <li key={i} className="text-green-200/80 text-xs flex items-start gap-2">
                  <span className="text-green-400 mt-1">✓</span>
                  <span>{result}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  // Service page mapping for context-aware greeting
  const serviceContextMap: Record<string, { service: string; focus: string[] }> = {
    "revenue-acceleration": { service: "Revenue Systems", focus: ["Conversions", "AOV", "Retention"] },
    "autonomous-agent-systems": { service: "Agent Systems", focus: ["Support", "Operations", "Marketing"] },
    "intelligence-decision-systems": { service: "Intelligence Systems", focus: ["Analytics", "Predictions", "Insights"] },
    "autonomous-growth-systems": { service: "Growth Systems", focus: ["Lead Gen", "Funnel", "Acquisition"] },
    "ai-product-architecture": { service: "Product Systems", focus: ["Development", "Scale", "Innovation"] },
    "ai-brand-digital-experience": { service: "Brand Systems", focus: ["Identity", "Experience", "Presence"] },
  };

  const badgeMessages = [
    "AI Expert Ready",
    "Ask Me Anything",
    "Your AI Assistant",
    "Let's Chat",
    "AI Solutions",
    "Grow Your Business"
  ];

  const [currentBadgeMessage, setCurrentBadgeMessage] = useState(badgeMessages[0]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      // Scroll to bottom when chat opens
      setTimeout(() => scrollToBottom(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("aiConsultantMessages", JSON.stringify(messages));
    }
  }, [messages]);

  // Cycle through badge messages randomly
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBadgeMessage(badgeMessages[Math.floor(Math.random() * badgeMessages.length)]);
    }, 4000); // Change every 4 seconds

    return () => clearInterval(interval);
  }, []);

  // Listen for custom event to open chat
  useEffect(() => {
    const handleOpenChat = () => setIsOpen(true);
    window.addEventListener("openAIChat", handleOpenChat);
    return () => window.removeEventListener("openAIChat", handleOpenChat);
  }, []);

  // Detect referrer context on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const path = window.location.pathname;
      const serviceMatch = path.match(/\/services\/([^/]+)/);
      if (serviceMatch && serviceContextMap[serviceMatch[1]]) {
        setReferrerContext({
          page: path,
          service: serviceMatch[1],
        });
      }
    }
  }, []);

  // Initialize greeting based on context
  useEffect(() => {
    if (messages.length === 0) {
      const greeting = getContextAwareGreeting();
      setMessages([{ role: "assistant", content: greeting }]);
    }
  }, [referrerContext]);

  const getContextAwareGreeting = (): string => {
    if (referrerContext?.service && serviceContextMap[referrerContext.service]) {
      const context = serviceContextMap[referrerContext.service];
      return `Hi, I'm Exile - AI Expert Agent. I see you're interested in ${context.service}. Tell me about your business or what challenge you're facing.`;
    }
    return "Hi, I'm Exile - AI Expert Agent. I help businesses understand how AI can solve their specific challenges. What brings you here today?";
  };




  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    console.log("[AI Chat] Sending message:", userMessage);
    setInput("");
    
    // Hide email form if user sends a message
    if (showEmailInput) {
      console.log("[AI Chat] Hiding email form due to new user message");
      setShowEmailInput(false);
      setIsFormExpanded(false);
    }
    
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);
    setIsTyping(true);

    try {
      // Filter out case_study messages from history
      const historyForAPI = messages.filter(m => m.role !== "case_study");

      // Call consultant API with streaming
      const response = await fetch("/api/consultant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          history: historyForAPI,
          memory,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => "Unknown error");
        console.error("[AI Chat] API error:", response.status, errorText);
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }

      // Add empty assistant message for streaming
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
      
      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      let fullContent = "";
      let hasContent = false;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              try {
                const parsed = JSON.parse(data);
                if (parsed.content) {
                  if (!hasContent) {
                    hasContent = true;
                    setIsTyping(false);
                  }
                  fullContent += parsed.content;
                  setMessages((prev) => {
                    const updated = [...prev];
                    updated[updated.length - 1] = { role: "assistant", content: fullContent };
                    return updated;
                  });
                }
              } catch (e) {
                // Skip invalid JSON but log it
                console.warn("[AI Chat] Invalid JSON in stream:", data, e);
              }
            }
          }
        }
        // Flush decoder to get remaining content
        const remaining = decoder.decode();
        if (remaining) {
          const lines = remaining.split("\n");
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6);
              try {
                const parsed = JSON.parse(data);
                if (parsed.content) {
                  fullContent += parsed.content;
                  setMessages((prev) => {
                    const updated = [...prev];
                    updated[updated.length - 1] = { role: "assistant", content: fullContent };
                    return updated;
                  });
                }
              } catch (e) {
                // Skip invalid JSON but log it
                console.warn("[AI Chat] Invalid JSON in remaining stream:", data, e);
              }
            }
          }
        }
        console.log("[AI Chat] Streaming complete, full content length:", fullContent.length);
      }

      // Update memory based on conversation (simple extraction)
      const hadMeaningfulInfo = updateMemoryBasedOnMessage(userMessage);

      // Update intent score only if meaningful information was provided
      if (hadMeaningfulInfo) {
        updateMemory({ intentScore: Math.min(memory.intentScore + 1, 10) });
      }

      // Check if AI is asking for contact details - wrap in try-catch to isolate errors
      try {
        if (fullContent.toLowerCase().includes("details") || 
            fullContent.toLowerCase().includes("email") || 
            fullContent.toLowerCase().includes("name") || 
            fullContent.toLowerCase().includes("company") ||
            fullContent.toLowerCase().includes("personalized strategy") ||
            fullContent.toLowerCase().includes("get your")) {
          console.log("[AI Chat] Showing email form - detected request for details");
          setShowEmailInput(true);
          setIsFormExpanded(true); // Auto-expand form when AI asks for details
        }
      } catch (formError) {
        console.error("[AI Chat] Error showing form:", formError);
      }
    } catch (error) {
      console.error("[AI Chat] Error in handleSend:", error);
      let errorMessage = "Sorry, something went wrong. Please try again.";
      
      // Provide more specific error messages based on the error
      if (error instanceof TypeError && error.message.includes("fetch")) {
        errorMessage = "Network error. Please check your connection and try again.";
      } else if (error instanceof SyntaxError) {
        errorMessage = "Error parsing response. Please try again.";
      }
      
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: errorMessage },
      ]);
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  };

  const handleStarterClick = (starter: string) => {
    // Send message directly without using input field
    const newMessages: Message[] = [...messages, { role: "user", content: starter }];
    setMessages(newMessages);
    setIsLoading(true);
    setIsTyping(true);

    // Call the API directly with the starter message
    (async () => {
      try {
        // Filter out case_study messages from history, include the new message
        const historyForAPI = newMessages.filter(m => m.role !== "case_study");

        const response = await fetch("/api/consultant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: starter,
            history: historyForAPI,
            memory,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to get response");
        }

        setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";
        let hasContent = false;

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split("\n");

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6);
                try {
                  const parsed = JSON.parse(data);
                  if (parsed.content) {
                    if (!hasContent) {
                      hasContent = true;
                      setIsTyping(false);
                    }
                    fullContent += parsed.content;
                    setMessages((prev) => {
                      const updated = [...prev];
                      updated[updated.length - 1] = { role: "assistant", content: fullContent };
                      return updated;
                    });
                  }
                } catch (e) {
                  // Skip invalid JSON
                }
              }
            }
          }
          // Flush decoder to get any remaining content
        const remaining = decoder.decode();
          if (remaining) {
            const lines = remaining.split("\n");
            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6);
                try {
                  const parsed = JSON.parse(data);
                  if (parsed.content) {
                    fullContent += parsed.content;
                    setMessages((prev) => {
                      const updated = [...prev];
                      updated[updated.length - 1] = { role: "assistant", content: fullContent };
                      return updated;
                    });
                  }
                } catch (e) {
                  // Skip invalid JSON
                }
              }
            }
          }
        }

        const hadMeaningfulInfo = updateMemoryBasedOnMessage(starter);
        if (hadMeaningfulInfo) {
          updateMemory({ intentScore: Math.min(memory.intentScore + 1, 10) });
        }
      } catch (error) {
        console.error("Error:", error);
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Sorry, something went wrong. Please try again." },
        ]);
      } finally {
        setIsLoading(false);
        setIsTyping(false);
      }
    })();
  };

  const updateMemoryBasedOnMessage = (message: string): boolean => {
    const lower = message.toLowerCase();
    let updated = false;
    
    // Revenue extraction - parse numeric value
    if (lower.includes("revenue") || lower.includes("₹") || lower.includes("$") || lower.includes("income") || lower.includes("turnover")) {
      // Extract numeric value from message
      const numberMatch = message.match(/[\d,]+(?:\.\d+)?/g);
      if (numberMatch) {
        const numStr = numberMatch[0].replace(/,/g, "");
        const num = parseFloat(numStr);
        
        // Convert to standard format
        let revenueValue = "";
        if (lower.includes("lakh") || lower.includes("lac")) {
          revenueValue = `${Math.floor(num * 100000)}`; // Convert lakh to absolute
        } else if (lower.includes("k") || lower.includes("thousand")) {
          revenueValue = `${Math.floor(num * 1000)}`;
        } else if (lower.includes("million") || lower.includes("m")) {
          revenueValue = `${Math.floor(num * 1000000)}`;
        } else {
          revenueValue = `${Math.floor(num)}`;
        }
        
        updateMemory({ revenue: revenueValue });
        updated = true;
      } else {
        updateMemory({ revenue: message }); // Fallback to full message
        updated = true;
      }
    }
    
    // Problem extraction
    if (lower.includes("problem") || lower.includes("challenge") || lower.includes("issue") || lower.includes("struggle") || lower.includes("stuck")) {
      // Extract the actual problem (after the keyword)
      const keywords = ["problem", "challenge", "issue", "struggle", "stuck"];
      for (const keyword of keywords) {
        const index = lower.indexOf(keyword);
        if (index !== -1) {
          const problem = message.substring(index + keyword.length).trim();
          if (problem.length > 5) {
            updateMemory({ mainProblem: problem });
            updated = true;
            break;
          }
        }
      }
    }
    
    // Industry extraction - expanded list
    if (!memory.industry) {
      const industries = [
        "ecommerce", "e-commerce", "e commerce",
        "saas", "software", "software as a service",
        "startup", "start-up",
        "agency", "agency",
        "enterprise", "corporate",
        "retail", "fashion", "clothing",
        "healthcare", "medical", "health",
        "fintech", "finance", "financial",
        "education", "edtech", "learning",
        "real estate", "property",
        "manufacturing", "factory",
        "logistics", "shipping", "transport",
        "food", "restaurant", "hospitality",
        "media", "entertainment",
        "consulting", "professional services"
      ];
      
      for (const industry of industries) {
        if (lower.includes(industry)) {
          // Capitalize first letter
          const formattedIndustry = industry.charAt(0).toUpperCase() + industry.slice(1);
          updateMemory({ industry: formattedIndustry });
          updated = true;
          break;
        }
      }
    }
    
    // Goal extraction
    if (lower.includes("goal") || lower.includes("objective") || lower.includes("aim") || lower.includes("want to")) {
      const keywords = ["goal", "objective", "aim", "want to"];
      for (const keyword of keywords) {
        const index = lower.indexOf(keyword);
        if (index !== -1) {
          const goal = message.substring(index + keyword.length).trim();
          if (goal.length > 5) {
            updateMemory({ goal: goal });
            updated = true;
            break;
          }
        }
      }
    }
    
    return updated;
  };

  const handleGenerateStrategy = async () => {
    setIsGeneratingStrategy(true);
    setIsLoading(true);
    
    try {
      const score = calculateLeadScore(memory);
      
      // Call strategist API
      const response = await fetch("/api/strategist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memory }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate strategy");
      }

      const data = await response.json();
      
      // Validate response has required fields
      if (!data || typeof data !== 'object') {
        throw new Error("Invalid strategy response");
      }

      setStrategy(data);
      setShowStrategy(true);

      // Store follow-up data
      try {
        await fetch("/api/followup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ memory, score, plan_summary: data.business_summary || "Strategy generated" }),
        });
      } catch (followupError) {
        console.error("Follow-up storage failed:", followupError);
        // Don't block the flow if follow-up fails
      }

      // Call closer API
      try {
        const closerResponse = await fetch("/api/closer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ memory, score }),
        });

        if (closerResponse.ok) {
          const closerData = await closerResponse.json();
          if (closerData.response) {
            setMessages((prev) => [...prev, { role: "assistant", content: closerData.response }]);
          }
        }
      } catch (closerError) {
        console.error("Closer API failed:", closerError);
        // Don't block the flow if closer fails
      }
    } catch (error) {
      console.error("Error:", error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I had trouble generating the strategy. Please try again." },
      ]);
    } finally {
      setIsLoading(false);
      setIsGeneratingStrategy(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleDownloadPDF = async () => {
    try {
      const jsPDF = (await import("jspdf")).default;
      const html2canvas = (await import("html2canvas")).default;

      // Create a temporary div to render the HTML
      const tempDiv = document.createElement("div");
      tempDiv.style.position = "absolute";
      tempDiv.style.left = "-9999px";
      tempDiv.style.top = "0";
      tempDiv.style.width = "210mm";
      tempDiv.style.padding = "20px";
      tempDiv.style.backgroundColor = "white";
      tempDiv.style.color = "#333";
      tempDiv.style.fontFamily = "Arial, sans-serif";
      tempDiv.innerHTML = `
        <h1 style="color: #7C3AED; border-bottom: 3px solid #7C3AED; padding-bottom: 10px;">Exilence Growth Blueprint</h1>
        <p>Prepared by Exile - AI Expert Agent</p>
        <div style="margin: 30px 0;">
          <h2 style="color: #2563EB; margin-top: 30px;">1. Business Summary</h2>
          <p>${strategy.business_summary}</p>
        </div>
        <div style="margin: 30px 0;">
          <h2 style="color: #2563EB; margin-top: 30px;">2. Problems Identified</h2>
          <ul style="margin: 10px 0; padding-left: 20px;">
            ${strategy.key_problems.map((p: string) => `<li style="margin: 8px 0;">${p}</li>`).join('')}
          </ul>
        </div>
        <div style="margin: 30px 0;">
          <h2 style="color: #2563EB; margin-top: 30px;">3. Exilence Services Recommended</h2>
          <ul style="margin: 10px 0; padding-left: 20px;">
            ${strategy.recommended_systems.map((s: string) => `<li style="margin: 8px 0;">${s}</li>`).join('')}
          </ul>
        </div>
        <div style="margin: 30px 0;">
          <h2 style="color: #2563EB; margin-top: 30px;">4. Expected Outcomes</h2>
          <ul style="margin: 10px 0; padding-left: 20px;">
            ${strategy.expected_outcomes.map((o: string) => `<li style="margin: 8px 0;">${o}</li>`).join('')}
          </ul>
        </div>
        <div style="margin: 30px 0;">
          <h2 style="color: #2563EB; margin-top: 30px;">5. Implementation Phases</h2>
          <ul style="margin: 10px 0; padding-left: 20px;">
            ${strategy.implementation_phases.map((p: string, i: number) => `<li style="margin: 8px 0;">Phase ${i + 1}: ${p}</li>`).join('')}
          </ul>
        </div>
        <div style="margin: 30px 0;">
          <h2 style="color: #2563EB; margin-top: 30px;">6. Technical Approach</h2>
          <ul style="margin: 10px 0; padding-left: 20px;">
            ${strategy.technical_approach.map((a: string) => `<li style="margin: 8px 0;">${a}</li>`).join('')}
          </ul>
        </div>
        <div style="margin: 30px 0;">
          <h2 style="color: #2563EB; margin-top: 30px;">7. Success Metrics</h2>
          <ul style="margin: 10px 0; padding-left: 20px;">
            ${strategy.success_metrics.map((m: string) => `<li style="margin: 8px 0;">${m}</li>`).join('')}
          </ul>
        </div>
        <div style="margin-top: 50px; padding-top: 20px; border-top: 1px solid #ccc; text-align: center; color: #666; font-size: 12px;">
          <p>© ${new Date().getFullYear()} Exilence. All rights reserved.</p>
          <p>exilencegroup@gmail.com | https://exilence.tech</p>
        </div>
      `;
      document.body.appendChild(tempDiv);

      // Convert to canvas
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        logging: false,
      });

      // Create PDF
      const pdf = new jsPDF("p", "mm", "a4");
      const imgData = canvas.toDataURL("image/png");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 30;

      pdf.addImage(imgData, "PNG", imgX, imgY, imgWidth * ratio, imgHeight * ratio);
      pdf.save("exilence-growth-blueprint.pdf");

      // Clean up
      document.body.removeChild(tempDiv);
    } catch (error) {
      console.error("Error downloading PDF:", error);
    }
  };

  const handleEmailSubmit = async () => {
    if (!email.includes("@")) return;

    try {
      const response = await fetch("/api/crm/saveLead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone_number: phone,
          company,
          industry: memory.industry,
          revenue: memory.revenue,
          intentScore: memory.intentScore,
          messages: messages,
          product_type: projectType,
          main_problem: timeline ? `Timeline: ${timeline}. Website: ${website || 'Not provided'}` : undefined,
        }),
      });
    } catch (error) {
      console.error("Failed to save lead to CRM:", error);
    }

    // Auto-generate strategy after email submission
    handleGenerateStrategy();
    
    // Collapse form after submission
    setIsFormExpanded(false);
  };

  const handleResetConversation = () => {
    resetMemory();
    const greeting = getContextAwareGreeting();
    setMessages([{ role: "assistant", content: greeting }]);
    setShowStrategy(false);
    setStrategy(null);
    setShowEmailInput(false);
    setIsFormExpanded(false);
    setEmail("");
    setName("");
    setPhone("");
    setCompany("");
    setWebsite("");
    setProjectType("");
    setTimeline("");
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("aiConsultantMessages");
      sessionStorage.setItem("aiChatVersion", CHAT_VERSION);
    }
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-[1000] flex flex-col items-end gap-2">
        <div className="bg-[#1A1A1A] border border-purple-500/30 text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-lg">
          {currentBadgeMessage}
        </div>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-br from-purple-600 to-blue-600 text-white p-4 rounded-lg shadow-2xl hover:scale-110 transition-transform duration-300"
          aria-label="Open AI Consultant"
        >
          <Bot className="w-6 h-6" />
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-[1000] w-[400px] max-w-[calc(100vw-3rem)] lg:w-[400px] lg:max-w-none bg-[#1A1A1A] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 border-b border-white/10 p-4 flex items-center justify-between">
        <div>
          <h3 className="text-white font-semibold">Exile - AI Expert Agent</h3>
          <p className="text-white/80 text-xs">Sales Assistant, Exilence</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleResetConversation}
            className="text-white/80 hover:text-white transition-colors"
            title="Reset conversation"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white/80 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      {showStrategy && strategy ? (
        <div className="h-[500px] overflow-y-auto p-4 space-y-4 custom-scrollbar">
          <div className="text-center mb-6">
            <h4 className="text-white font-bold text-xl mb-2">Your Exilence Strategy Plan</h4>
            <p className="text-white/80 text-sm">Prepared by Exile - AI Expert Agent</p>
          </div>

          {/* Executive Summary Card */}
          {strategy.business_summary && (
            <div className="bg-gradient-to-br from-purple-600/20 to-blue-600/20 border border-purple-500/30 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">📋</span>
                <h5 className="text-white font-semibold text-sm">Executive Summary</h5>
              </div>
              <div className="space-y-2">
                {strategy.business_summary
                  .split(/(?<=[.!?])\s+/)
                  .filter((para: string) => para.trim().length > 0)
                  .map((para: string, i: number) => (
                    <p key={i} className="text-white/80 text-xs leading-relaxed">{para.trim()}</p>
                  ))}
              </div>
            </div>
          )}

          <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-4">
            {strategy.key_problems && strategy.key_problems.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm">🎯</span>
                  <h5 className="text-white/80 font-semibold text-sm">Key Problems</h5>
                </div>
                <ul className="text-white/80 text-xs space-y-1">
                  {strategy.key_problems.map((problem: string, i: number) => (
                    <li key={i}>• {problem}</li>
                  ))}
                </ul>
              </div>
            )}

            {strategy.recommended_systems && strategy.recommended_systems.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm">⚡</span>
                  <h5 className="text-white/80 font-semibold text-sm">Exilence Services Recommended</h5>
                </div>
                <ul className="text-white/80 text-xs space-y-1">
                  {strategy.recommended_systems.map((system: string, i: number) => (
                    <li key={i}>• {system}</li>
                  ))}
                </ul>
              </div>
            )}

            {strategy.expected_outcomes && strategy.expected_outcomes.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm">📈</span>
                  <h5 className="text-white/80 font-semibold text-sm">Expected Outcomes (ROI)</h5>
                </div>
                <div className="space-y-2">
                  {strategy.expected_outcomes.map((outcome: string, i: number) => {
                    // Extract percentage if present
                    const percentMatch = outcome.match(/(\d+)%/);
                    const percent = percentMatch ? parseInt(percentMatch[1]) : 50;
                    return (
                      <div key={i}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-white/80">{outcome}</span>
                          <span className="text-white/80 font-semibold">{percent}%</span>
                        </div>
                        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all duration-1000"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {strategy.implementation_phases && strategy.implementation_phases.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm">🗓️</span>
                  <h5 className="text-white/80 font-semibold text-sm">Implementation Phases</h5>
                </div>
                <ul className="text-white/80 text-xs space-y-1">
                  {strategy.implementation_phases.map((phase: string, i: number) => (
                    <li key={i}>{i + 1}. {phase}</li>
                  ))}
                </ul>
              </div>
            )}

            {strategy.technical_approach && strategy.technical_approach.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm">🔧</span>
                  <h5 className="text-white/80 font-semibold text-sm">Technical Approach</h5>
                </div>
                <ul className="text-white/80 text-xs space-y-1">
                  {strategy.technical_approach.map((approach: string, i: number) => (
                    <li key={i}>• {approach}</li>
                  ))}
                </ul>
              </div>
            )}

            {strategy.success_metrics && strategy.success_metrics.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm">✅</span>
                  <h5 className="text-white/80 font-semibold text-sm">Success Metrics</h5>
                </div>
                <ul className="text-white/80 text-xs space-y-1">
                  {strategy.success_metrics.map((metric: string, i: number) => (
                    <li key={i}>• {metric}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <button
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.open(process.env.NEXT_PUBLIC_CALENDLY_URL || "https://calendly.com/exilence", "_blank");
                }
              }}
              className="block w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 rounded-lg font-semibold hover:opacity-90 transition-opacity text-center"
            >
              Book Your Free Consultation
              <span className="block text-xs font-normal opacity-80 mt-1">Only 3 slots remaining this month</span>
            </button>
            <button
              onClick={handleDownloadPDF}
              className="w-full bg-white/10 text-white py-3 rounded-lg font-medium hover:bg-white/20 transition-colors text-sm"
            >
              Download Blueprint (PDF)
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="h-[400px] overflow-y-auto p-4 space-y-4 custom-scrollbar">
            {messages.map((message, index) => {
              if (message.role === "case_study") {
                return (
                  <div key={index} className="bg-gradient-to-br from-purple-500/10 to-blue-500/10 border border-purple-500/30 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                        <span className="text-white text-xs font-bold">CS</span>
                      </div>
                      <div>
                        <h4 className="text-white font-semibold text-sm">Relevant Case Study</h4>
                        <p className="text-white/80 text-xs">Similar to your industry</p>
                      </div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-3">
                      <p className="text-white/80 text-xs leading-relaxed">
                        We've helped similar businesses in {memory.industry} achieve significant results with AI solutions. Would you like to hear about a specific success story?
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleStarterClick("Tell me about a case study")}
                        className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-2 rounded-lg text-xs font-medium hover:opacity-90 transition-opacity"
                      >
                        Yes, tell me
                      </button>
                      <button
                        onClick={() => handleStarterClick("No thanks, let's continue")}
                        className="flex-1 bg-white/10 hover:bg-white/20 text-white/80 hover:text-white py-2 rounded-lg text-xs font-medium transition-colors"
                      >
                        Thanks, I'm good
                      </button>
                    </div>
                  </div>
                );
              }
              return (
                <div
                  key={index}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${
                      message.role === "user"
                        ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white"
                        : "bg-white/10 text-white"
                    }`}
                  >
                    <div className="text-sm space-y-2">
                      {(() => {
                        const plan = parseImplementationPlan(message.content);
                        if (plan && message.role === "assistant") {
                          const lines = message.content.split('\n');
                          const beforePlan = lines.slice(0, plan.startIndex).join('\n').trim();
                          const afterPlan = lines.slice(plan.endIndex).join('\n').trim();
                          
                          return (
                            <>
                              {beforePlan && <p dangerouslySetInnerHTML={{ __html: parseMarkdown(beforePlan) }} />}
                              <ImplementationPlanRenderer plan={plan} />
                              {afterPlan && <p className="mt-3" dangerouslySetInnerHTML={{ __html: parseMarkdown(afterPlan) }} />}
                            </>
                          );
                        }
                        return message.content.split('\n\n').map((para, i) => (
                          <p key={i} dangerouslySetInnerHTML={{ __html: parseMarkdown(para) }} />
                        ));
                      })()}
                    </div>
                  </div>
                </div>
              );
            })}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white/10 p-3 rounded-2xl">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}

            {isGeneratingStrategy && (
              <div className="flex justify-start">
                <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/30 p-4 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <div className="text-white/80 text-sm">
                      <p className="font-medium">Analyzing your business context...</p>
                      <p className="text-xs text-white/60 mt-1">Creating personalized strategy</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>


          {/* Collapsible Contact Form - Shown when AI asks for details */}
          {showEmailInput && (
            <div className="border-t border-white/10 mx-4">
              {/* Collapsible Header */}
              <button
                onClick={() => setIsFormExpanded(!isFormExpanded)}
                className="w-full py-3 flex items-center justify-between text-left hover:bg-white/5 transition-colors rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                    <span className="text-white text-sm">✨</span>
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">Get Your Personalized Strategy</p>
                    <p className="text-white/60 text-xs">
                      {isFormExpanded ? "Click to collapse" : "Click to fill your details"}
                    </p>
                  </div>
                </div>
                {isFormExpanded ? (
                  <ChevronUp className="w-5 h-5 text-white/60" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-white/60" />
                )}
              </button>

              {/* Expandable Form Fields */}
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  isFormExpanded ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
                }`}
              >
                <div className="pb-3 pt-2 space-y-2">
                  <p className="text-white/60 text-xs mb-2">Fill in your details to receive your custom AI strategy blueprint.</p>
                  <div>
                    <label className="text-white/60 text-xs block mb-1">Your Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white text-sm placeholder-white/40 focus:outline-none focus:border-purple-500/50"
                    />
                  </div>
                  <div>
                    <label className="text-white/60 text-xs block mb-1">Company Name</label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Acme Inc."
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white text-sm placeholder-white/40 focus:outline-none focus:border-purple-500/50"
                    />
                  </div>
                  <div>
                    <label className="text-white/60 text-xs block mb-1">Phone (optional)</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 9313020476"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white text-sm placeholder-white/40 focus:outline-none focus:border-purple-500/50"
                    />
                  </div>
                  <div>
                    <label className="text-white/60 text-xs block mb-1">Website (optional)</label>
                    <input
                      type="url"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                      placeholder="https://yourcompany.com"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white text-sm placeholder-white/40 focus:outline-none focus:border-purple-500/50"
                    />
                  </div>
                  <div>
                    <label className="text-white/60 text-xs block mb-1">Project Type</label>
                    <select
                      value={projectType}
                      onChange={(e) => setProjectType(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-purple-500/50 appearance-none cursor-pointer"
                    >
                      <option value="" className="bg-[#1a1a1a]">Select project type</option>
                      <option value="ai-product" className="bg-[#1a1a1a]">AI Product</option>
                      <option value="ai-automation" className="bg-[#1a1a1a]">AI Automation</option>
                      <option value="ai-agents" className="bg-[#1a1a1a]">AI Agents</option>
                      <option value="ai-growth" className="bg-[#1a1a1a]">AI Growth System</option>
                      <option value="branding-website" className="bg-[#1a1a1a]">Branding & Website</option>
                      <option value="other" className="bg-[#1a1a1a]">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-white/60 text-xs block mb-1">Timeline</label>
                    <select
                      value={timeline}
                      onChange={(e) => setTimeline(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-purple-500/50 appearance-none cursor-pointer"
                    >
                      <option value="" className="bg-[#1a1a1a]">Select timeline</option>
                      <option value="asap" className="bg-[#1a1a1a]">ASAP</option>
                      <option value="1-3-months" className="bg-[#1a1a1a]">1-3 months</option>
                      <option value="3-6-months" className="bg-[#1a1a1a]">3-6 months</option>
                      <option value="6-plus-months" className="bg-[#1a1a1a]">6+ months</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-white/60 text-xs block mb-1">Email Address *</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john@company.com"
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white text-sm placeholder-white/40 focus:outline-none focus:border-purple-500/50"
                      onKeyPress={(e) => e.key === "Enter" && handleEmailSubmit()}
                    />
                  </div>
                  <button
                    onClick={handleEmailSubmit}
                    disabled={!email.includes("@")}
                    className="w-full mt-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Generate My Strategy
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-white/10">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1 bg-white/10 text-white placeholder:text-white/40 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.open(process.env.NEXT_PUBLIC_CALENDLY_URL || "https://calendly.com/exilence", "_blank");
                  }
                }}
                className="bg-white/10 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-white/20 transition-colors"
                title="Book a call"
              >
                <Calendar className="w-4 h-4" />
              </button>
            </div>
          </div>

        </>
      )}
    </div>
  );
}
