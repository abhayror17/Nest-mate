import type { Metadata } from "next";
import { DM_Sans, Sora } from "next/font/google";
import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Providers } from "@/components/providers/Providers";
import { AuthProvider } from "@/components/providers/AuthProvider";
import "./globals.css";

const NestMateChat = dynamic(
  () => import("@/components/ai/NestMateChat").then((mod) => mod.NestMateChat),
  { ssr: false },
);

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "NestMate - Your home, away from home",
    template: "%s | NestMate",
  },
  description:
    "Geo-aware PG, hostel, and bachelor flat discovery for students and working professionals in Indian cities.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sora.variable} ${dmSans.variable}`}>
      <body>
        <Providers>
          <AuthProvider>
            <Navbar />
            <main>{children}</main>
            <Footer />
            <NestMateChat />
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}
