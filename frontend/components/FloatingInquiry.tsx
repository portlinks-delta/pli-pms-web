"use client";
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useFloatingComponents } from "@/context/FloatingComponentsContext";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  MessageSquare,
  X,
  Send,
  User,
  Phone,
  Mail,
  FileText,
} from "lucide-react";

export default function FloatingInquiry() {
  const [isMobile, setIsMobile] = useState(false);

  const {
    isInquiryOpen: isOpen,
    setIsInquiryOpen: setIsOpen,
    isChatbotOpen,
  } = useFloatingComponents();

  useEffect(() => {
    setIsMobile("ontouchstart" in window);
  }, []);

  // Expose global method to trigger inquiry modal
  useEffect(() => {
    (window as any).triggerInquiryModal = () => {
      setIsOpen(true);
    };

    return () => {
      delete (window as any).triggerInquiryModal;
    };
  }, []);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    description: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 12, y: 128 }); // 12px from right, 128px from bottom
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const dragStartTime = useRef<number>(0);
  const hasMoved = useRef<boolean>(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Reset form and close modal
    setFormData({ fullName: "", phone: "", email: "", description: "" });
    setIsSubmitting(false);
    setIsOpen(false);

    // You could add a success toast here
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isOpen) return; // Don't allow dragging when modal is open

    // Check if this is a touch device
    const isTouchDevice = "ontouchstart" in window;

    if (isTouchDevice) {
      // On touch devices, just set up for click detection without dragging
      dragStartTime.current = Date.now();
      hasMoved.current = false;
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    dragStartTime.current = Date.now();
    hasMoved.current = false;

    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isOpen) return; // Don't allow dragging when modal is open

    // For mobile devices, don't enable dragging - just set up for click detection
    dragStartTime.current = Date.now();
    hasMoved.current = false;

    // Don't prevent default or add listeners for dragging on mobile
    // This makes clicks more reliable
  };

  const handleMouseMove = (e: MouseEvent) => {
    hasMoved.current = true;
    if (!isDragging) {
      setIsDragging(true);
    }

    e.preventDefault();

    const newX = window.innerWidth - (e.clientX - dragOffset.x) - 48; // 48px is button width
    const newY = window.innerHeight - (e.clientY - dragOffset.y) - 48; // 48px is button height

    // Constrain to viewport bounds
    const constrainedX = Math.max(12, Math.min(newX, window.innerWidth - 60));
    const constrainedY = Math.max(12, Math.min(newY, window.innerHeight - 60));

    setPosition({ x: constrainedX, y: constrainedY });
  };

  const handleTouchMove = (e: TouchEvent) => {
    hasMoved.current = true;
    if (!isDragging) {
      setIsDragging(true);
    }

    e.preventDefault();

    const touch = e.touches[0];
    const newX = window.innerWidth - (touch.clientX - dragOffset.x) - 48; // 48px is button width
    const newY = window.innerHeight - (touch.clientY - dragOffset.y) - 48; // 48px is button height

    // Constrain to viewport bounds
    const constrainedX = Math.max(12, Math.min(newX, window.innerWidth - 60));
    const constrainedY = Math.max(12, Math.min(newY, window.innerHeight - 60));

    setPosition({ x: constrainedX, y: constrainedY });
  };

  const handleMouseUp = () => {
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);

    // Small delay to let the drag state settle
    setTimeout(() => {
      setIsDragging(false);
    }, 100);
  };

  const handleTouchEnd = () => {
    document.removeEventListener("touchmove", handleTouchMove);
    document.removeEventListener("touchend", handleTouchEnd);

    // Small delay to let the drag state settle
    setTimeout(() => {
      setIsDragging(false);
    }, 100);
  };

  const isFormValid =
    formData.fullName &&
    formData.phone &&
    formData.email &&
    formData.description;

  return (
    <>
      {/* Floating Inquiry Button - Draggable */}
      <div
        className={`${isMobile ? "cursor-pointer" : "cursor-move"} ${isDragging ? "cursor-grabbing" : isMobile ? "cursor-pointer" : "cursor-grab"} ${isDragging ? "scale-110" : ""} transition-opacity duration-200`}
        style={{
          position: "fixed",
          right: isMobile ? "1rem" : `${position.x}px`,
          bottom: isMobile ? "8rem" : `${position.y}px`,
          zIndex: 30,
          opacity: isChatbotOpen ? 0.3 : 1,
          transition: "opacity 0.2s ease-out",
        }}
      >
        <Button
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();

            // For touch devices, be more permissive with click detection
            const clickDuration = Date.now() - dragStartTime.current;
            const isTouchDevice = "ontouchstart" in window;

            if (
              !hasMoved.current &&
              (clickDuration < 500 || (isTouchDevice && clickDuration < 1000))
            ) {
              setIsOpen(!isOpen);
            }
          }}
          aria-label={isOpen ? "Close inquiry form" : "Open inquiry form"}
          className={`relative w-12 h-12 rounded-full bg-gradient-to-r from-brand-500 via-brand-600 to-cyber-600 text-white shadow-xl hover:shadow-brand-500/30 transition-all duration-300 group overflow-hidden border-2 border-white ${!isDragging && !isOpen ? "hover:scale-110" : ""} ${isDragging ? "shadow-2xl ring-4 ring-brand-500/30" : ""}`}
          style={{
            background:
              "linear-gradient(135deg, #415AA9 0%, #324976 50%, #38518E 100%)",
            boxShadow: isDragging
              ? "0 8px 32px rgba(65, 90, 169, 0.5), inset 0 1px 0 rgba(255,255,255,0.2)"
              : "0 4px 20px rgba(65, 90, 169, 0.3), inset 0 1px 0 rgba(255,255,255,0.2)",
          }}
        >
          {/* Chat bubble tail */}
          <div className="absolute -bottom-2 right-3 w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-6 border-t-brand-600 transform rotate-12"></div>
          <div className="absolute -bottom-1.5 right-3.5 w-0 h-0 border-l-3 border-l-transparent border-r-3 border-r-transparent border-t-5 border-t-white transform rotate-12"></div>

          {/* Animated background glow */}
          <div className="absolute inset-0 bg-gradient-to-r from-brand-400/20 via-electric-400/20 to-brand-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"></div>

          <div className="relative z-10 flex items-center justify-center h-full">
            {isOpen ? (
              <X className="w-5 h-5" />
            ) : isDragging ? (
              <div className="relative">
                <div className="w-5 h-5 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                  <div className="w-1.5 h-1.5 bg-white rounded-full mx-0.5"></div>
                  <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                </div>
              </div>
            ) : (
              <div className="relative">
                <MessageSquare className="w-5 h-5 group-hover:scale-110 transition-transform duration-300" />
                <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-electric-300 rounded-full animate-pulse"></div>
              </div>
            )}
          </div>

          {/* Small floating particle */}
          {!isOpen && !isDragging && (
            <div className="absolute top-1 right-1 w-1 h-1 bg-white rounded-full animate-ping opacity-70"></div>
          )}
        </Button>
      </div>

      {/* Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in-up"
            onClick={() => setIsOpen(false)}
          ></div>

          {/* Modal */}
          <div className="relative w-full max-w-md max-h-[90vh] overflow-auto bg-white rounded-3xl shadow-2xl border border-gray-100 animate-scale-in transform-gpu">
            {/* Header */}
            <div className="relative px-8 py-6 bg-gradient-to-br from-brand-500 via-brand-600 to-cyber-600 rounded-t-3xl text-white overflow-hidden">
              <div className="absolute inset-0 bg-circuit-pattern opacity-10"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>

              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                    <MessageSquare className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">Send Inquiry</h3>
                    <p className="text-xs opacity-90">Get in touch with us</p>
                  </div>
                </div>
                <Button
                  onClick={() => setIsOpen(false)}
                  variant="ghost"
                  size="sm"
                  aria-label="Close form"
                  className="text-white hover:bg-white/20 w-8 h-8 p-0 rounded-full"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              {/* Full Name */}
              <div className="space-y-2 group">
                <Label
                  htmlFor="fullName"
                  className="text-sm font-medium text-gray-700 flex items-center space-x-2"
                >
                  <User className="w-4 h-4 text-brand-600 group-focus-within:scale-110 transition-transform duration-200" />
                  <span>Full Name</span>
                </Label>
                <Input
                  id="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={(e) =>
                    handleInputChange("fullName", e.target.value)
                  }
                  className="w-full border-gray-200 focus:border-brand-500 focus:ring-brand-500/20 rounded-xl transition-all duration-300 hover:border-brand-300"
                  placeholder="Enter your full name"
                  required
                />
              </div>

              {/* Phone Number */}
              <div className="space-y-2 group">
                <Label
                  htmlFor="phone"
                  className="text-sm font-medium text-gray-700 flex items-center space-x-2"
                >
                  <Phone className="w-4 h-4 text-brand-600 group-focus-within:scale-110 transition-transform duration-200" />
                  <span>Phone Number</span>
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  className="w-full border-gray-200 focus:border-brand-500 focus:ring-brand-500/20 rounded-xl transition-all duration-300 hover:border-brand-300"
                  placeholder="Enter your phone number"
                  required
                />
              </div>

              {/* Email */}
              <div className="space-y-2 group">
                <Label
                  htmlFor="email"
                  className="text-sm font-medium text-gray-700 flex items-center space-x-2"
                >
                  <Mail className="w-4 h-4 text-brand-600 group-focus-within:scale-110 transition-transform duration-200" />
                  <span>Email Address</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="w-full border-gray-200 focus:border-brand-500 focus:ring-brand-500/20 rounded-xl transition-all duration-300 hover:border-brand-300"
                  placeholder="Enter your email address"
                  required
                />
              </div>

              {/* Description */}
              <div className="space-y-2 group">
                <Label
                  htmlFor="description"
                  className="text-sm font-medium text-gray-700 flex items-center space-x-2"
                >
                  <FileText className="w-4 h-4 text-brand-600 group-focus-within:scale-110 transition-transform duration-200" />
                  <span>Description</span>
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    handleInputChange("description", e.target.value)
                  }
                  className="w-full min-h-[100px] border-gray-200 focus:border-brand-500 focus:ring-brand-500/20 rounded-xl transition-all duration-300 hover:border-brand-300 resize-none"
                  placeholder="Tell us about your inquiry..."
                  required
                />
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={!isFormValid || isSubmitting}
                className="w-full h-12 bg-gradient-to-r from-brand-500 to-cyber-600 hover:from-brand-600 hover:to-cyber-700 text-white font-semibold rounded-xl transition-all duration-300 hover:scale-[1.02] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 relative overflow-hidden group"
              >
                {isSubmitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Sending...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                    <span>Send Inquiry</span>
                  </div>
                )}

                {/* Button shimmer effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-700"></div>
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
