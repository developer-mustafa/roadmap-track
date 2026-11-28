import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Inter, Noto_Sans_Bengali } from "next/font/google";
import { LocaleProvider } from "@/lib/i18n/context";
import { LOCALE_COOKIE_NAME, normalizeLocale } from "@/lib/i18n/types";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-bengali",
});

export const metadata: Metadata = {
  title: "DevPath — ওয়েব ডেভেলপমেন্ট রোডম্যাপ ও লার্নিং ট্র্যাকার",
  description:
    "HTML, CSS, JavaScript, TypeScript, Git, React, Next.js, Databases এবং Deployment সহ ধাপে ধাপে বাংলা ও ইংরেজি ফুল-স্ট্যাক ওয়েব ডেভেলপমেন্ট রোডম্যাপ।",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const initialLocale = normalizeLocale(
    cookieStore.get(LOCALE_COOKIE_NAME)?.value
  );

  return (
    <html
      lang={initialLocale}
      className={`${inter.variable} ${notoBengali.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 min-h-screen antialiased"
      >
        <LocaleProvider initialLocale={initialLocale}>
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
