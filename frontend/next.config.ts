import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Replaced on 2026-12-20; the old address was live for two days.
  redirects: async () => [
    { source: "/blog/agentes-e-testes", destination: "/blog/ia-como-pipeline", permanent: true },
    { source: "/:locale(pt-BR|es)/blog/agentes-e-testes", destination: "/:locale/blog/ia-como-pipeline", permanent: true },
    { source: "/agora", destination: "/now", permanent: true },
    { source: "/:locale(pt-BR|es)/agora", destination: "/:locale/now", permanent: true },
    { source: "/ahora", destination: "/now", permanent: true },
    { source: "/:locale(pt-BR|es)/ahora", destination: "/:locale/now", permanent: true },
  ],
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default withNextIntl(nextConfig);
