// src/app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthSessionProvider } from "@/components/AuthSessionProvider"; // 👈 Imported with correct path
import { SWRProvider } from "@/components/SWRProvider";
import { MobileAppShell } from "@/components/MobileAppShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FF6B00" },
    { media: "(prefers-color-scheme: dark)", color: "#FF6B00" },
  ],
};

export const metadata: Metadata = {
  applicationName: "OurMess",
  title: {
    default: "OurMess",
    template: "%s | OurMess",
  },
  description: "A smart mess management system",
  formatDetection: {
    telephone: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "OurMess",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn">
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-[100dvh] flex flex-col antialiased`}>
        {/* Wrapped entire body with SessionProvider and SWRProvider */}
        <AuthSessionProvider>
          <SWRProvider>
            {children}
            <MobileAppShell />
          </SWRProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}