import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "DevPath — Web Development Roadmap & Learning Journey Tracker",
  description:
    "Step-by-step full-stack web development roadmap covering HTML, CSS, JavaScript, TypeScript, Git, React, Next.js, Databases, and Deployment.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body
        suppressHydrationWarning
        className="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 min-h-screen antialiased"
      >
        {children}
      </body>
    </html>
  );
}
