import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "v1 torres",
    template: "%s — v1 torres",
  },
  description:
    "Economista, mestrando em Economics with Data Science (Universidad de Alicante). Machine learning em produção, engenharia de dados, econometria e system design.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://v1torres.dev"),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
