import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { BackgroundMusic } from "@/components/layout/BackgroundMusic";
import { ButtonSounds } from "@/components/layout/ButtonSounds";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SystemCraft — Full-Stack & System Design Game",
  description:
    "Learn full-stack development and system design by assembling a system on an interactive canvas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <BackgroundMusic />
        <ButtonSounds />
        {children}
      </body>
    </html>
  );
}
