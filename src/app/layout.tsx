import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CareAiWidget } from "@/components/ai/CareAiWidget";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { BackToTop } from "@/components/layout/BackToTop";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#071426",
};

export const metadata: Metadata = {
  title: {
    default: "XALVERIQ — Maharashtra Clinic & Hospital Healthcare Experience",
    template: "%s | XALVERIQ Healthcare Maharashtra",
  },
  description:
    "XALVERIQ — Maharashtra-focused Clinic & Hospital showcasing configurable departments, specialist schedules, appointment booking desk, integrated Pharmacy Discovery, multilingual EN/HI/MR support, and Care AI.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    title: "XALVERIQ — Healthcare, Reimagined for Maharashtra",
    description:
      "Modern Maharashtra healthcare experience with 3D medical intelligence, appointment enquiry desk, Pharmacy Discovery, multilingual EN/HI/MR support, and Care AI.",
    type: "website",
    locale: "en_IN",
    images: ["/images/hero-fallback.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@500;600;700&family=Mukta:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-navy-800 antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-navy-950 focus:font-semibold"
        >
          Skip to main content
        </a>
        <AppProviders>
          <Navbar />
          <main id="main-content" className="flex-1 w-full">
            {children}
          </main>
          <Footer />
          <CareAiWidget />
          <BackToTop />
          <CookieBanner />
        </AppProviders>
      </body>
    </html>
  );
}
