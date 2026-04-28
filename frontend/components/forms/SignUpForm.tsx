"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import Link from "next/link";
import { generateSignature } from "@/lib/signature";

export default function SignUpForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touchedPassword, setTouchedPassword] = useState(false);
  const router = useRouter();

  const validate = () => {
    if (!name || !email || !password) {
      toast.error("Please fill all the required fields!");
      return false;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      const payload = { email, password, name };
      const signature = generateSignature(payload);

      const res = await fetch("/api/signup", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "x-signature": signature?.signature || "",
        },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error);
        return;
      } else {
        toast.success("Account created successfully!");
        router.push("/");
      }
    } catch (err) {
      toast.error("Something went wrong. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form
        action="#"
        onSubmit={handleSubmit}
        className="border flex mx-5 flex-col justify-center gap-5 w-full rounded-md p-5 max-w-md "
      >
        <h1 className="text-2xl flex flex-col font-bold items-center gap-1">
          <img src="/logo.svg" alt="logo" className="w-52 mb-5" /> Create
          Account
          <span className="text-center opacity-70 font-normal text-sm">
            Create an account to continue
          </span>
        </h1>
        <div className="flex flex-col gap-2">
          <label htmlFor="email">Username</label>
          <Input
            id="username"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your username"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="email">Email</label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
          />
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
        </div>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Loading..." : "Create Account"}
        </Button>
        <span>
          Already have an account?{" "}
          <Link href="/admin-login" className="text-primary">
            Login
          </Link>
        </span>
      </form>
    </>
  );
}
