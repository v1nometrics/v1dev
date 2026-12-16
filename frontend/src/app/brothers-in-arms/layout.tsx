import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./studio.css";

const sans = Geist({ subsets: ["latin"], variable: "--studio-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--studio-mono", weight: "400" });
const display = Instrument_Serif({
  subsets: ["latin"],
  variable: "--studio-display",
  weight: "400",
  style: "italic",
});

const title = "Brothers in Arms — Independent Software & AI Engineering Studio";
const description =
  "Two brothers and a close friend building custom software, AI systems and automations between Spain and Brazil.";
const url = "https://v1torres.dev/brothers-in-arms";
const image = {
  url: url + "/cover.jpg",
  width: 1200,
  height: 630,
  alt: "Brothers in Arms. Engineering, in good company.",
};

export const viewport: Viewport = { themeColor: "#090a0a", colorScheme: "dark" };

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  robots: { index: false, follow: false },
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "website", siteName: "Brothers in Arms", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`bia ${sans.variable} ${mono.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
