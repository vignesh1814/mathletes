import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Mona_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { INTRO_SCRIPT, Intro } from "@/components/intro/Intro";
import { ToastHost } from "@/components/ui/ToastHost";

const mona = Mona_Sans({
  variable: "--font-mona",
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Mathletes · VNRVJIET",
  description: "The MATLAB Student Ambassador club at VNR Vignana Jyothi Institute of Engineering and Technology.",
};

export const viewport: Viewport = {
  themeColor: "#0a0b0d",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${mona.variable} ${mono.variable} flex min-h-svh flex-col antialiased`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--fg)] focus:px-3 focus:py-2 focus:text-[var(--ink)]">
          Skip to content
        </a>
        <Script id="intro-gate" strategy="beforeInteractive">
          {INTRO_SCRIPT}
        </Script>
        <Intro />
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <ToastHost />
      </body>
    </html>
  );
}
