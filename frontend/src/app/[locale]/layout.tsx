import type { Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { locales, type Locale } from "@/i18n";
import { LocaleProvider } from "@/components/providers/locale-provider";
import { getAllNotes, getAllPosts, getAllProjects } from "@/lib/content";
import { V3Shell } from "@/v3/components/v3-shell";
import { SiteAnalytics } from "@/components/site-analytics";

import "../marks.css";
import "../notch.css";
import "@/v3/v3.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#eeede6",
  colorScheme: "only light",
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  const loc = locale as Locale;
  setRequestLocale(loc);
  const messages = await getMessages();
  const projects = getAllProjects(loc);
  const writing = [...getAllPosts(loc), ...getAllNotes(loc)];

  return (
    <html lang={loc} className={`${geistMono.variable} ${geist.variable}`}>
      <body>
        <NextIntlClientProvider messages={messages}>
          <LocaleProvider initialLocale={loc}>
            <V3Shell locale={loc} data={{ projects, writing }}>
              {children}
            </V3Shell>
          </LocaleProvider>
        </NextIntlClientProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
