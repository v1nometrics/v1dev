import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { locales, type Locale } from "@/i18n";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { LocaleProvider } from "@/components/providers/locale-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { getSearchIndex } from "@/lib/content";

import "../identity.css";
import "../indexes.css";
import "../reader.css";
import "../marks.css";
import "../notch.css";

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

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning className={`${geistMono.variable} ${geist.variable}`}>
      <body className="min-h-screen bg-bg-primary text-fg-primary antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem storageKey="v1-theme">
          <NextIntlClientProvider messages={messages}>
            <LocaleProvider initialLocale={locale as Locale}>
              <div className="flex min-h-screen flex-col">
                <Header index={{ "pt-BR": getSearchIndex("pt-BR"), en: getSearchIndex("en"), es: getSearchIndex("es") }} />
                <main id="main" tabIndex={-1} className="flex-1">
                  {children}
                </main>
                <Footer />
              </div>
            </LocaleProvider>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
