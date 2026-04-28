import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getClientIp(req: Request) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0] ||
    req.headers.get("x-real-ip") ||
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("true-client-ip") ||
    "0.0.0.0"
  );
}

export const formatDate = (date: string) => {
  return new Date(date).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export const generateSlug = (text: string) =>
  text
    .trim()
    .replace(/:\s*=>/g, "-")
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .toLowerCase();

export const getReadTime = (content: string) => {
  const WORDS_PER_MINUTE = 170;
  const totalWords = content?.trim().split(/\s+/).length;
  return Math.ceil(totalWords / WORDS_PER_MINUTE);
};

export function stripHtml(html: string) {
  return html?.replace(/<[^>]*>/g, "");
}
