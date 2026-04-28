import type { Metadata } from "next";
import { Poppins } from "next/font/google";
// @ts-ignore
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import ThemeWrapper from "../providers/ThemeProvider";
import ClientSessionProvider, { User } from "@/providers/SessionProvider";
import Providers from "../providers";
import Script from "next/script";
import { getAdminSession } from "@/lib/getAdminSession";


const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "Lead2Ledger Admin - PortLinks-India",
  icons: {
    icon: "/pli-logo-circle.png",
  },
  description: "Login to Proceed",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${poppins.className}`}>
        <ClientSessionProvider initialSession={session as User | null}>
          <ThemeWrapper>
            <Providers>
              <main>{children}</main>
            </Providers>
            <Toaster position="top-center" closeButton />
          </ThemeWrapper>
        </ClientSessionProvider>
      </body>
      <Script
        src={`https://www.google.com/recaptcha/api.js?render=${process.env.NEXT_PUBLIC_CAPTCHA_SITE_KEY}`}
        strategy="lazyOnload"
      />
    </html>
  );
}

