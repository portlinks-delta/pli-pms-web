"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { contactSchema } from "@/lib/validation/contact";
import { validateForm } from "@/lib/validation/validate";
import PhoneInput from "react-phone-number-input";
// @ts-ignore
import "react-phone-number-input/style.css";
import { generateSignature } from "@/lib/signature";
import { MessageSquare } from "lucide-react";
import { User, Mail, Phone, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type FieldErrors = {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
};

export default function ContactForm({
  className,
  isFloating,
  size,
}: {
  className?: string;
  isFloating?: boolean;
  size?:
    | "sm"
    | "lg"
    | "default"
    | "icon"
    | "icon-sm"
    | "icon-lg"
    | null
    | undefined;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { success, errors: validationErrors } = validateForm(
        contactSchema,
        form,
      );

      if (!success) {
        setErrors(validationErrors ?? {});
        return;
      }

      const signature = generateSignature(form);

      const res = await apiClient("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error();

      toast.success("Message sent successfully!");
      setForm({ name: "", email: "", phone: "", message: "" });
      setErrors({});
    } catch {
      toast.error("Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = form.name && form.email && form.phone && form.message;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          size={isFloating ? "icon-sm" : "default"}
          className={cn(
            "bg-brand-500 hover:bg-brand-600 text-white transition-all duration-300 hover:shadow-lg text-xs px-2 xl:px-3 py-1 xl:py-2 whitespace-nowrap",
            className,
          )}
        >
          Send Inquiry
        </Button>
      </DialogTrigger>
      <DialogContent
        className="z-50 p-0 gap-0 border-0 overflow-hidden rounded-3xl shadow-2xl max-w-md w-full"
        style={{ background: "white" }}
      >
        <div
          className="relative px-8 py-6 text-white overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg, #415AA9 0%, #324976 55%, #38518E 100%)",
          }}
        >
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                <MessageSquare className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold text-white">
                  Send Inquiry
                </DialogTitle>
                <p className="text-xs opacity-80 mt-0.5">
                  Get in touch with us
                </p>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={submit} className="p-8 space-y-5">
          {/* Name */}
          <div className="space-y-3">
            <span className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-700" />
              <Label>Full Name</Label>
            </span>
            <Input
              placeholder="Enter your name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          {/* Phone */}
          <div className="space-y-3">
            <span className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-700" />
              <Label>Phone</Label>
            </span>
            <PhoneInput
              placeholder="Enter phone number"
              defaultCountry="IN"
              className="border border-gray-300 rounded-md px-4 py-1.5 bg-input/50 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-brand-500 w-full"
              value={form.phone}
              onChange={(v) => setForm({ ...form, phone: v || "" })}
            />
          </div>

          {/* Email */}
          <div className="space-y-3">
            <span className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-gray-700" />
              <Label>Email</Label>
            </span>
            <Input
              placeholder="Enter your email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          {/* Message */}
          <div className="space-y-3">
            <span className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-gray-700" />
              <Label>Message</Label>
            </span>
            <Textarea
              placeholder="Enter your message"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </div>

          <Button type="submit" disabled={!isFormValid || loading}>
            {loading ? "Sending..." : "Send Message"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
