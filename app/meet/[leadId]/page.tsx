"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { db, Lead, Meeting } from "../../lib/database";

export default function MeetingRoom() {
  const { leadId } = useParams();
  const [lead, setLead] = useState<Lead | null>(null);
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (leadId) {
      loadMeeting();
    }
  }, [leadId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  function scrollToBottom() {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  async function loadMeeting() {
    try {
      const leadData = await db.leads.getById(leadId as string);
      if (leadData) {
        setLead(leadData);
        const meetings = await db.meetings.getByLead(leadId as string);
        const upcoming = meetings.find(m => m.status === "scheduled");
        if (upcoming) {
          setMeeting(upcoming);
          // Initial AI greeting
          setMessages([
            {
              role: "assistant",
              content: `Hi ${leadData.name}! I'm Exile, your AI Expert Agent from Exilence. ${upcoming.ai_notes ? "I've reviewed your business information and I'm ready to discuss your AI strategy." : "I'd love to learn more about your business and how we can help."}\n\nHow are you doing today?`,
            },
          ]);
        }
      }
    } catch (error) {
      console.error("Failed to load meeting:", error);
    } finally {
      setLoading(false);
    }
  }

  async function sendMessage() {
    if (!input.trim() || !lead) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsAiTyping(true);

    try {
      // Call AI for response
      const response = await fetch("/api/strategist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, { role: "user", content: userMessage }],
          leadId: lead.id,
          stage: "meeting",
        }),
      });

      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.response || data.strategy || "I'm here to help with your AI needs." },
      ]);

      // Log conversation
      await db.activityLog.logLeadEvent(lead.id, "meeting_message", {
        user_message: userMessage,
        ai_response: data.response,
      });
    } catch (error) {
      console.error("AI response error:", error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "I'm sorry, I had trouble processing that. Could you repeat?" },
      ]);
    } finally {
      setIsAiTyping(false);
    }
  }

  async function endMeeting() {
    if (!meeting) return;
    
    try {
      // Complete the meeting
      await fetch("/api/meetings/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          meetingId: meeting.id,
          transcript: messages.map(m => `${m.role}: ${m.content}`).join("\n"),
        }),
      });

      setMessages((prev) => [
        ...prev,
        { 
          role: "assistant", 
          content: "Thank you for your time! I've captured everything we discussed. You'll receive a follow-up email with next steps and a detailed quote shortly. Have a great day!" 
        },
      ]);
    } catch (error) {
      console.error("Failed to end meeting:", error);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  if (!lead || !meeting) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-center">
          <h1 className="text-2xl font-semibold mb-4">Meeting Not Found</h1>
          <p className="text-white/60">This meeting link may be invalid or expired.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/80 backdrop-blur-sm p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-white font-semibold">Exilence AI Meeting</h1>
            <p className="text-white/60 text-sm">{lead.name} from {lead.company || "Unknown Company"}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-white/60 text-sm">AI Active</span>
            </div>
            <button
              onClick={endMeeting}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors"
            >
              End Meeting
            </button>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-5 py-3 ${
                  message.role === "user"
                    ? "bg-white text-black"
                    : "bg-white/10 text-white"
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ))}
          {isAiTyping && (
            <div className="flex justify-start">
              <div className="bg-white/10 rounded-2xl px-5 py-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: "0ms" }}></div>
                  <div className="w-2 h-2 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: "150ms" }}></div>
                  <div className="w-2 h-2 rounded-full bg-white/60 animate-bounce" style={{ animationDelay: "300ms" }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="border-t border-white/10 p-4">
        <div className="max-w-4xl mx-auto flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type your message..."
            className="flex-1 bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-white/40 focus:outline-none focus:border-white/20"
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isAiTyping}
            className="px-6 py-3 bg-white text-black rounded-lg font-medium hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </div>
      </footer>
    </div>
  );
}
