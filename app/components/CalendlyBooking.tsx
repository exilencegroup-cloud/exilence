"use client";

import { useEffect, useState } from "react";
import { Calendar } from "lucide-react";

interface CalendlyBookingProps {
  leadEmail?: string;
  leadName?: string;
  leadCompany?: string;
  leadId?: string;
  buttonText?: string;
  className?: string;
  prefillData?: {
    name?: string;
    email?: string;
    company?: string;
    customAnswers?: Record<string, string>;
  };
}

export default function CalendlyBooking({
  leadEmail,
  leadName,
  leadCompany,
  leadId,
  buttonText = "Book a Strategy Call",
  className = "",
  prefillData,
}: CalendlyBookingProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load Calendly widget script
    const existingScript = document.getElementById("calendly-script");
    if (!existingScript) {
      const script = document.createElement("script");
      script.id = "calendly-script";
      script.src = "https://assets.calendly.com/assets/external/widget.js";
      script.async = true;
      script.onload = () => setIsLoaded(true);
      document.body.appendChild(script);
    } else {
      setIsLoaded(true);
    }
  }, []);

  const handleClick = () => {
    if (!isLoaded || !(window as any).Calendly) {
      // Fallback to direct link
      window.open("https://calendly.com/exilence", "_blank");
      return;
    }

    // Build prefill parameters
    const prefill: any = {};
    
    if (prefillData?.name || leadName) {
      prefill.name = prefillData?.name || leadName;
    }
    if (prefillData?.email || leadEmail) {
      prefill.email = prefillData?.email || leadEmail;
    }
    if (prefillData?.company || leadCompany) {
      prefill.customAnswers = {
        a1: prefillData?.company || leadCompany, // Company question
      };
    }

    // Add lead ID to UTM parameters for tracking
    const utm: any = {
      utmSource: "website",
      utmMedium: "calendly_button",
    };
    if (leadId) {
      utm.utmCampaign = `lead_${leadId}`;
    }

    (window as any).Calendly.initPopupWidget({
      url: "https://calendly.com/exilence",
      prefill,
      utm,
    });
  };

  return (
    <button
      onClick={handleClick}
      className={`inline-flex items-center gap-2 px-6 py-3 bg-white text-[#0B0B0C] font-semibold rounded-lg hover:bg-[#A1A1AA] transition-all duration-300 ${className}`}
    >
      <Calendar className="w-5 h-5" />
      {buttonText}
    </button>
  );
}

// Function to track Calendly booking completion
export async function trackCalendlyBooking(
  leadEmail: string,
  eventDetails: {
    eventType: string;
    scheduledAt: string;
    inviteeUri: string;
  }
) {
  try {
    const response = await fetch("/api/calendly/track-booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: leadEmail,
        ...eventDetails,
      }),
    });

    if (!response.ok) {
      console.error("Failed to track Calendly booking");
    }
  } catch (error) {
    console.error("Error tracking Calendly booking:", error);
  }
}
