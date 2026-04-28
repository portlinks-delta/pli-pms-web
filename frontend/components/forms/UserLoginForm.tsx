"use client";
import { useState } from "react";
import { setAccessToken, apiClient } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { MdAdminPanelSettings } from "react-icons/md";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import Link from "next/link";
import { useSession } from "@/providers/SessionProvider";
import { validateForm } from "@/lib/validation/validate";
import { loginSchema } from "@/lib/validation/auth.schema";
import { generateSignature } from "@/lib/signature";

declare global {
  interface Window {
    grecaptcha: any;
  }
}

type FieldErrors = {
  email?: string[];
  password?: string[];
};

const SITE_KEY = process.env.NEXT_PUBLIC_CAPTCHA_SITE_KEY!;
console.log("SITE_KEY", SITE_KEY);
export default function UserLoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touchedPassword, setTouchedPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const router = useRouter();
  const searchParams = useSearchParams();
  const { setSession } = useSession();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // ── 1. Validate ──────────────────────────────────────
      const { success, errors } = validateForm(loginSchema, {
        email,
        password,
      });
      if (!success) {
        setErrors(errors ?? {});
        return;
      }

      // ── 2. reCAPTCHA ─────────────────────────────────────
      const token = await window.grecaptcha.execute(SITE_KEY, {
        action: "login",
      });
      if (!token) {
        toast.error("reCAPTCHA failed. Try again.");
        return;
      }

      // ── 3. Request ───────────────────────────────────────
      const payload = { email, password, token };
      const signature = generateSignature(payload);

      const res = await apiClient("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      // ── 4. Check BEFORE navigating ───────────────────────
      if (!res.ok) {
        toast.error(data.error || "Login failed.");
        return; // stay on login page
      }

      // ── 5. Success → go back where they came from ────────
      setAccessToken(data.accessToken);
      setSession(data.session);
      toast.success("Login successful!");

      const returnUrl = searchParams?.get("returnUrl");
      router.push(returnUrl ? decodeURIComponent(returnUrl) : "/");
    } catch (err: any) {
      toast.error(err.message || "Something went wrong!");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full mx-auto flex items-center justify-center px-4">
      {/* Card */}
      <div className=" w-full backdrop-blur-xl border border-enterprise-200 rounded-3xl shadow-xl p-8 space-y-6">
        {/* Logo + Heading */}
        <div className="flex flex-col items-center gap-3 text-center">
          {/* Custom Logo */}
          <div className="w-32 h-auto pb-5 rounded-2xl flex items-center justify-center">
            <img src="/logo.svg" alt="pli-logo" className="w-full h-full" />
          </div>

          <h1 className="text-2xl font-semibold text-enterprise-800">
            Welcome Back
          </h1>

          <p className="text-sm text-enterprise-500">
            Login to your account to continue
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5 w-full">
          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-enterprise-700">
              Email
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 rounded-xl border-enterprise-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 transition-all"
            />
            {errors.email && (
              <span className="text-destructive text-xs">{errors.email}</span>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-enterprise-700">
              Password
            </label>

            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (!touchedPassword) setTouchedPassword(true);
                }}
                placeholder="Enter your password"
                className="h-11 pr-10 rounded-xl border-enterprise-300 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 transition-all"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-enterprise-500 hover:text-brand-600 transition-colors"
              >
                {showPassword ? (
                  <FaRegEyeSlash size={18} />
                ) : (
                  <FaRegEye size={18} />
                )}
              </button>
            </div>

            {errors.password && (
              <span className="text-destructive text-xs">
                {errors.password}
              </span>
            )}
          </div>

          {/* Forgot Password */}
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-xs text-brand-600 hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {/* Button */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-brand-500 to-cyber-600 hover:from-brand-600 hover:to-cyber-700 text-white font-medium transition-all duration-300 hover:shadow-lg hover:shadow-brand-500/20"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-enterprise-200" />
          <span className="text-xs text-enterprise-400">OR</span>
          <div className="flex-1 h-px bg-enterprise-200" />
        </div>

        {/* Signup */}
        <p className="text-center text-sm text-enterprise-500">
          Don’t have an account?{" "}
          <Link
            href="/signup"
            className="text-brand-600 font-medium hover:underline"
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
