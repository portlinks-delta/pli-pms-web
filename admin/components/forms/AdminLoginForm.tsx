"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import { MdAdminPanelSettings } from "react-icons/md";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import Link from "next/link";
import { useSession } from "@/providers/SessionProvider";
import { loginSchema } from "@/lib/validation/auth.schema";
import { validateForm } from "@/lib/validation/validate";
import { generateSignature } from "@/lib/signature";
declare global {
  interface Window {
    grecaptcha: any;
  }
}
interface FieldErrors {
  email?: string[];
  password?: string[];
}

const SITE_KEY = process.env.NEXT_PUBLIC_CAPTCHA_SITE_KEY!

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touchedPassword, setTouchedPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") ?? "/";

  const router = useRouter();
  const { setSession, session } = useSession();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { success, errors } = validateForm(loginSchema, {
        email,
        password,
      });

      if (!success) {
        setErrors(errors ?? {});
        return;
      }

      const token = await window.grecaptcha.execute(SITE_KEY, {
        action: "login",
      });

      if (!token) {
        toast.error("reCAPTCHA failed");
        return;
      }

      const payload = { email, password, token };
      const signature = generateSignature(payload);

      const res = await fetch(`/api/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify({ email, password, token }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error);
        return;
      }
      setSession(data.session);
      toast.success(data.message || "Logged in successfully");
      router.replace(redirectPath);
    } catch (err: any) {
      console.log("admin login error: ", err)
      toast.error(err.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border flex mx-5 flex-col justify-center gap-5 w-full rounded-md p-5 max-w-md "
    >
      <h1 className="text-2xl flex flex-col font-bold items-center gap-1">
        <MdAdminPanelSettings className="w-10 h-10 text-primary" /> Admin Login
        <span className="opacity-70 font-medium text-sm">
          Please login to continue
        </span>
      </h1>
      <div className="flex flex-col gap-2">
        <label htmlFor="email">Email</label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
        />
        {errors.email && (
          <p className="text-red-500 text-sm mt-2">{errors.email[0]}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="password">Password</label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (!touchedPassword) setTouchedPassword(true);
            }}
            className="pr-10"
            placeholder="Enter your password"
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 cursor-pointer"
          >
            {showPassword ? (
              <FaRegEyeSlash size={18} />
            ) : (
              <FaRegEye size={18} />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-red-500 text-sm mt-2">{errors.password[0]}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Loading..." : "Login"}
      </Button>
      <span>
        Don&apos;t have an account?{" "}
        <Link
          href="/admin-signup"
          className="text-primary hover:underline cursor-pointer"
        >
          Sign up
        </Link>
      </span>
    </form>
  );
}
