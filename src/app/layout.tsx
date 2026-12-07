import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });

export const metadata: Metadata = {
  title: "Pranav Krishna — Full-Stack Engineer",
  description:
    "Full-stack engineer and penetration tester with 4+ years of experience shipping web, mobile and AI products. Open to full-time roles, can join immediately.",
  openGraph: {
    title: "Pranav Krishna — Full-Stack Engineer",
    description: "Full-stack engineer and penetration tester shipping web, mobile and AI products.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f6f6f3",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${bricolage.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
