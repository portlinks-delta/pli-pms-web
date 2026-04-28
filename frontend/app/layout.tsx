import type { Metadata } from "next";
import { Poppins } from "next/font/google";
// @ts-ignore
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import ClientSessionProvider, { User } from "@/providers/SessionProvider";
import Providers from "../providers";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import PopupAdComponent from "@/components/ads/PopupAd";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import SmoothScroll from "../components/SmoothScroll";
import { FloatingComponentsProvider } from "@/context/FloatingComponentsContext";
import RoboticChatbot from "@/components/RoboticChatBot";
import FloatingInquiry from "@/components/FloatingInquiry";
import { BASE_URL } from "@/constants/url";
import Script from "next/script";
import { getFrontendSession } from "@/lib/getFrontendSession";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),

  title: {
    default: "PortLinks India — Maritime & Supply Chain Automation",
    template: "%s | PortLinks India",
  },
  description:
    "PortLinks India is the future of Maritime & Supply Chain management. Automate port operations, track cargo in real-time, and streamline logistics with our intelligent platform.",
  keywords: [
    "maritime automation",
    "supply chain India",
    "port logistics",
    "cargo tracking",
    "shipping management",
    "freight forwarding",
    "port operations",
    "logistics platform India",
    "maritime technology",
    "PortLinks India",
  ],
  authors: [{ name: "PortLinks India", url: BASE_URL }],
  creator: "PortLinks India",
  publisher: "PortLinks India",
  category: "Maritime & Logistics Technology",

  alternates: {
    canonical: BASE_URL,
    languages: {
      "en-IN": BASE_URL,
    },
  },

  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BASE_URL,
    siteName: "PortLinks India",
    title: "PortLinks India — Maritime & Supply Chain Automation",
    description:
      "Automate port operations, track cargo in real-time, and streamline logistics with PortLinks India — the intelligent maritime supply chain platform.",
    images: [
      {
        url: "/",
        width: 1200,
        height: 630,
        alt: "PortLinks India — Maritime & Supply Chain Automation Platform",
        type: "image/png",
      },
      {
        url: "/pli-favicon.png",
        width: 800,
        height: 800,
        alt: "PortLinks India",
        type: "image/png",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    site: "@PortLinksIndia",
    creator: "@PortLinksIndia",
    title: "PortLinks India — Maritime & Supply Chain Automation",
    description:
      "The future of Maritime & Supply Chain with automation. Track cargo, manage ports, and streamline freight — all in one platform.",
    images: ["pli-favicon.png"],
  },

  icons: {
    icon: [
      { url: "/pli-favicon.png", sizes: "any" },
      { url: "/pli-favicon.png", sizes: "16x16", type: "image/png" },
      { url: "/pli-favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/pli-favicon.png", sizes: "96x96", type: "image/png" },
    ],
    apple: [{ url: "/pli-favicon.png", sizes: "180x180", type: "image/png" }],
    other: [
      {
        rel: "mask-icon",
        url: "/pli-favicon.png",
      },
    ],
  },

  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "PortLinks India",
  },

  verification: {
    google: "",
  },

  referrer: "origin-when-cross-origin",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getFrontendSession();
  const GA_ID = process.env.GA_ID!;

  console.log("NEXT_PUBLIC_CAPTCHA_SITE_KEY", process.env.NEXT_PUBLIC_CAPTCHA_SITE_KEY);
  console.log("SECRET KEY", process.env.CAPTCHA_SECRET_KEY);
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "PortLinks India",
              url: BASE_URL,
              logo: `${BASE_URL}/logo.png`,
              description:
                "The future of Maritime & Supply Chain with automation. PortLinks India offers intelligent port operations, cargo tracking, and freight management.",
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "customer support",
                availableLanguage: ["English", "Hindi"],
              },
            }),
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className={`${poppins.className}`}>
        <ClientSessionProvider initialSession={session as User | null}>
          <Providers>
            <main>
              <FloatingComponentsProvider>
                <Navbar />
                <PopupAdComponent ads={[]} />
                <SmoothScroll>{children}</SmoothScroll>
                <Footer />
                <FloatingInquiry />
                <RoboticChatbot />
              </FloatingComponentsProvider>
            </main>
            <Analytics />
          </Providers>
          <Toaster position="top-center" closeButton />
        </ClientSessionProvider>
        <GoogleAnalytics gaId={GA_ID} />
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_CAPTCHA_SITE_KEY}`}
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
