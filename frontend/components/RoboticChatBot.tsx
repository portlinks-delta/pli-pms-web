"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import AnimatedRobot from "@/components/AnimatedRobot";
import { useFloatingComponents } from "@/context/FloatingComponentsContext";
import { X, Bot, Brain, CircuitBoard } from "lucide-react";

export default function RoboticChatbot() {
  const { isChatbotOpen: isOpen, setIsChatbotOpen: setIsOpen } =
    useFloatingComponents();
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const [messages, setMessages] = useState([
    {
      id: Date.now() - 1000, // Use timestamp for consistent ID format
      text: "🤖 Hello! I'm PORTLINKS INDIA AI Assistant. How can I help optimize your maritime operations today?",
      isBot: true,
      timestamp: new Date(),
    },
  ]);

  const quickReplies = [
    "�� Track Shipment",
    "📊 View Analytics",
    "⚡ System Status",
    "🔧 Technical Support",
  ];

  useEffect(() => {
    setIsMobile("ontouchstart" in window);
  }, []);

  const handleSendMessage = () => {
    if (!message.trim()) return;

    const newMessage = {
      id: Date.now(), // Use timestamp for unique ID
      text: message,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setMessage("");
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const botResponse = {
        id: Date.now() + Math.random(), // Ensure unique ID with timestamp + random
        text: "🤖 Processing your request... Our AI systems are analyzing your query to provide optimal maritime solutions.",
        isBot: true,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 2000);
  };

  const handleQuickReply = (reply: string) => {
    const newMessage = {
      id: Date.now(),
      text: reply,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newMessage]);
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const botResponse = {
        id: Date.now() + Math.random(),
        text: "🤖 Processing your request... Our AI systems are analyzing your query to provide optimal maritime solutions.",
        isBot: true,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 2000);
  };

  return (
    <>
      {/* Floating Chat Button */}
      <div
        className="z-50"
        style={{
          position: "fixed",
          bottom: isMobile ? "1.5rem" : "1.5rem",
          right: isMobile ? "1rem" : "1.5rem",
        }}
      >
        <Button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close chat" : "Open chat"}
          className={`rounded-full bg-gradient-to-r from-brand-500 via-brand-600 to-cyber-600 text-white shadow-2xl transition-all duration-700 ease-in-out group relative overflow-hidden active:scale-95 ${
            isOpen
              ? "w-12 h-12 hover:scale-105" // Half size when open
              : "w-24 h-24 hover:scale-110" // Full size when closed
          }`}
          style={{
            background:
              "linear-gradient(135deg, #415AA9 0%, #324976 50%, #38518E 100%)",
            boxShadow:
              "0 4px 20px rgba(65, 90, 169, 0.3), inset 0 1px 0 rgba(255,255,255,0.2)",
          }}
        >
          {/* Circuit pattern background */}
          <div className="absolute inset-0 opacity-20">
            <CircuitBoard className="w-full h-full animate-pulse" />
          </div>

          {isOpen ? (
            <X
              className={`relative z-10 transition-all duration-300 ${isOpen ? "w-4 h-4" : "w-8 h-8"}`}
            />
          ) : (
            <div className="relative z-10 flex items-center justify-center">
              <AnimatedRobot />
            </div>
          )}

          {/* Box-shadow ripple effect - only when robot is showing */}
          {!isOpen && <div className="circle-ripple"></div>}
        </Button>

        <style>{`
          .circle-ripple {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 1em;
            height: 1em;
            border-radius: 50%;
            background-color: transparent;
            animation: ripple 0.7s linear infinite;
          }

          @keyframes ripple {
            0% {
              box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.64),
                          0 0 0 1em rgba(255, 255, 255, 0.48),
                          0 0 0 3em rgba(255, 255, 255, 0.32),
                          0 0 0 5em rgba(255, 255, 255, 0.16);
            }
            100% {
              box-shadow: 0 0 0 1em rgba(255, 255, 255, 0.48),
                          0 0 0 3em rgba(255, 255, 255, 0.32),
                          0 0 0 5em rgba(255, 255, 255, 0.16),
                          0 0 0 8em rgba(255, 255, 255, 0);
            }
          }
        `}</style>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div
          className={`bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900 shadow-2xl z-40 flex flex-col overflow-hidden border border-blue-500/30 animate-scale-in ${
            isMobile
              ? "w-[calc(100vw-32px)] max-w-sm h-[85vh] max-h-[600px] rounded-xl"
              : "w-96 h-[500px] rounded-2xl"
          }`}
          style={{
            position: "fixed",
            bottom: isMobile ? "1rem" : "6rem",
            right: isMobile ? "1rem" : "1.5rem",
            zIndex: 40,
          }}
        >
          {/* Header */}
          <div
            className={`bg-gradient-to-br from-brand-500 via-cyber-500 to-electric-500 text-white relative overflow-hidden ${
              isMobile ? "p-3" : "p-4"
            }`}
          >
            <div className="absolute inset-0 bg-circuit-pattern opacity-10"></div>
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <div
                  className={`bg-white/20 rounded-full flex items-center justify-center relative ${
                    isMobile ? "w-8 h-8" : "w-10 h-10"
                  }`}
                >
                  <Brain
                    className={`animate-pulse ${isMobile ? "w-4 h-4" : "w-6 h-6"}`}
                  />
                  <div className="absolute inset-0 rounded-full border border-white/30 animate-spin-slow"></div>
                  {/* Corner accents matching header logo */}
                  <div className="absolute top-0 right-0 w-1.5 h-1.5 bg-electric-400 rounded-full animate-pulse"></div>
                  <div
                    className="absolute bottom-0 left-0 w-1.5 h-1.5 bg-neon-400 rounded-full animate-pulse"
                    style={{ animationDelay: "0.5s" }}
                  ></div>
                </div>
                <div>
                  <h3
                    className={`font-bold ${isMobile ? "text-base" : "text-lg"}`}
                  >
                    AI Assistant
                  </h3>
                  <div
                    className={`flex items-center space-x-1.5 opacity-90 ${isMobile ? "text-xs" : "text-xs"}`}
                  >
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping"></div>
                    <span className="hidden xs:inline">
                      Neural Network Active
                    </span>
                    <span className="xs:hidden">Online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-1.5 sm:space-x-2">
                <Button
                  onClick={() => setIsOpen(false)}
                  variant="ghost"
                  size="sm"
                  aria-label="Close chat window"
                  className="text-white hover:bg-white/20 p-1 h-auto rounded-full"
                >
                  <X className={`${isMobile ? "w-4 h-4" : "w-5 h-5"}`} />
                </Button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div
            className={`flex-1 overflow-y-auto space-y-3 bg-gradient-to-b from-slate-800/50 to-slate-900/50 ${
              isMobile ? "p-3" : "p-4"
            }`}
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.isBot ? "justify-start" : "justify-end"} animate-fade-in-up`}
              >
                <div
                  className={`${isMobile ? "max-w-[85%] p-2.5" : "max-w-[80%] p-3"} rounded-2xl ${
                    msg.isBot
                      ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 text-white"
                      : "bg-gradient-to-r from-cyan-500 to-blue-500 text-white"
                  } backdrop-blur-sm relative overflow-hidden`}
                >
                  {msg.isBot && (
                    <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent animate-shimmer"></div>
                  )}
                  <p
                    className={`relative z-10 ${isMobile ? "text-xs leading-relaxed" : "text-sm"}`}
                  >
                    {msg.text}
                  </p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start animate-fade-in-up">
                <div
                  className={`bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 text-white rounded-2xl backdrop-blur-sm ${
                    isMobile ? "p-2.5" : "p-3"
                  }`}
                >
                  <div className="flex space-x-1">
                    <div
                      className={`bg-blue-400 rounded-full animate-bounce ${isMobile ? "w-1.5 h-1.5" : "w-2 h-2"}`}
                    ></div>
                    <div
                      className={`bg-purple-400 rounded-full animate-bounce ${isMobile ? "w-1.5 h-1.5" : "w-2 h-2"}`}
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className={`bg-cyan-400 rounded-full animate-bounce ${isMobile ? "w-1.5 h-1.5" : "w-2 h-2"}`}
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Replies */}
          <div
            className={`border-t border-blue-500/30 ${isMobile ? "p-2" : "p-3"}`}
          >
            <div
              className={`grid gap-1.5 ${isMobile ? "grid-cols-1 mb-2" : "grid-cols-2 gap-2 mb-3"}`}
            >
              {quickReplies.map((reply, index) => (
                <Button
                  key={index}
                  onClick={() => handleQuickReply(reply)}
                  variant="outline"
                  size="sm"
                  className={`bg-brand-900/30 border-brand-500/50 text-brand-200 hover:bg-brand-800/50 hover:border-brand-400 transition-all duration-300 hover:scale-105 ${
                    isMobile ? "text-xs py-1.5 h-auto" : "text-xs"
                  }`}
                >
                  {reply}
                </Button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div
            className={`border-t border-blue-500/30 bg-slate-900/50 ${isMobile ? "p-3" : "p-4"}`}
          >
            <div className={`flex ${isMobile ? "space-x-1.5" : "space-x-2"}`}>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder={isMobile ? "Ask me..." : "Ask anything..."}
                className={`flex-1 bg-slate-800/50 border border-blue-500/30 rounded-xl text-white placeholder-blue-300/50 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-400/20 transition-all duration-300 ${
                  isMobile ? "px-3 py-2 text-sm" : "px-4 py-2"
                }`}
              />
              <Button
                onClick={handleSendMessage}
                size="sm"
                className={`bg-gradient-to-br from-brand-500 to-cyber-500 hover:from-brand-600 hover:to-cyber-600 text-white transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                  isMobile ? "px-2 min-w-[44px]" : "px-4"
                }`}
              >
                <Bot
                  className={`animate-pulse ${isMobile ? "w-5 h-5" : "w-6 h-6"}`}
                />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
