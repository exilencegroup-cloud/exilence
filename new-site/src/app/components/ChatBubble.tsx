"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef, useCallback } from "react";

interface ChatBubbleProps {
  messages: string[];
  onComplete: () => void;
  isVisible: boolean;
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full"
          style={{ background: "rgba(108, 92, 231, 0.6)" }}
          animate={{
            y: [0, -6, 0],
            opacity: [0.4, 1, 0.4],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.15,
          }}
        />
      ))}
    </div>
  );
}

export default function ChatBubble({
  messages,
  onComplete,
  isVisible,
}: ChatBubbleProps) {
  const [displayedMessages, setDisplayedMessages] = useState<string[]>([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [showTypingIndicator, setShowTypingIndicator] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messageIndexRef = useRef(0);
  const charIndexRef = useRef(0);
  const hasStartedRef = useRef(false);

  const startNextMessage = useCallback(() => {
    if (messageIndexRef.current >= messages.length) {
      setTimeout(onComplete, 600);
      return;
    }
    setShowTypingIndicator(true);
    setTimeout(() => {
      setShowTypingIndicator(false);
      setIsTyping(true);
      charIndexRef.current = 0;
      setCurrentMessage("");
    }, 800);
  }, [messages.length, onComplete]);

  useEffect(() => {
    if (!isVisible || hasStartedRef.current) return;
    hasStartedRef.current = true;
    startNextMessage();
  }, [isVisible, startNextMessage]);

  useEffect(() => {
    if (!isTyping) return;

    const currentFullMessage = messages[messageIndexRef.current];
    if (!currentFullMessage) return;

    if (charIndexRef.current < currentFullMessage.length) {
      const timeout = setTimeout(() => {
        charIndexRef.current += 1;
        setCurrentMessage(
          currentFullMessage.slice(0, charIndexRef.current)
        );
      }, 30 + Math.random() * 20);
      return () => clearTimeout(timeout);
    } else {
      const timeout = setTimeout(() => {
        setDisplayedMessages((prev) => [...prev, currentFullMessage]);
        setCurrentMessage("");
        setIsTyping(false);
        messageIndexRef.current += 1;
        startNextMessage();
      }, 400);
      return () => clearTimeout(timeout);
    }
  }, [isTyping, currentMessage, messages, startNextMessage]);

  if (!isVisible) return null;

  return (
    <motion.div
      className="w-full max-w-md"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div
        className="rounded-2xl overflow-hidden backdrop-blur-xl"
        style={{
          background: "rgba(255, 255, 255, 0.03)",
          border: "1px solid rgba(108, 92, 231, 0.2)",
          boxShadow:
            "0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05)",
        }}
      >
        {/* Chat header */}
        <div
          className="flex items-center gap-3 px-4 py-3"
          style={{
            borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
            background: "rgba(255, 255, 255, 0.02)",
          }}
        >
          <div
            className="w-3 h-3 rounded-full"
            style={{ background: "#00b894" }}
          />
          <span
            className="text-xs font-medium tracking-wider uppercase"
            style={{ color: "rgba(255, 255, 255, 0.5)" }}
          >
            Nishant is typing...
          </span>
        </div>

        {/* Messages */}
        <div className="p-4 space-y-3 min-h-[120px]">
          <AnimatePresence>
            {displayedMessages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start"
              >
                <div
                  className="px-4 py-2.5 rounded-2xl rounded-bl-sm max-w-[90%] text-sm leading-relaxed"
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(108, 92, 231, 0.15), rgba(108, 92, 231, 0.08))",
                    border: "1px solid rgba(108, 92, 231, 0.15)",
                    color: "rgba(255, 255, 255, 0.9)",
                  }}
                >
                  {msg}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && currentMessage && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-start"
            >
              <div
                className="px-4 py-2.5 rounded-2xl rounded-bl-sm max-w-[90%] text-sm leading-relaxed"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(108, 92, 231, 0.15), rgba(108, 92, 231, 0.08))",
                  border: "1px solid rgba(108, 92, 231, 0.15)",
                  color: "rgba(255, 255, 255, 0.9)",
                }}
              >
                {currentMessage}
                <motion.span
                  className="inline-block w-0.5 h-4 ml-0.5 align-middle"
                  style={{ background: "rgba(108, 92, 231, 0.8)" }}
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity }}
                />
              </div>
            </motion.div>
          )}

          {showTypingIndicator && <TypingIndicator />}
        </div>
      </div>
    </motion.div>
  );
}
