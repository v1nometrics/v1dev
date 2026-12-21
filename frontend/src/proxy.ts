import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { locales, defaultLocale, type Locale } from "./i18n";

const intl = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: "as-needed",
  // The URL stays the source of truth: next-intl itself never redirects from Accept-Language or its cookie.
  // The one exception is the first visit, handled below from the visitor's country.
  localeDetection: false,
});

// Set once, on the first page a browser opens. After that the URL and the language switcher decide.
const CHOSEN = "v1-lang";
const YEAR = 60 * 60 * 24 * 365;

const portuguese = new Set(["BR", "PT", "AO", "MZ", "CV", "GW", "ST", "TL"]);
const spanish = new Set([
  "ES", "MX", "AR", "CO", "CL", "PE", "VE", "EC", "GT", "CU", "BO", "DO",
  "HN", "PY", "SV", "NI", "CR", "PA", "UY", "PR", "GQ",
]);

function localeForCountry(country: string | null): Locale {
  if (!country) return defaultLocale;
  if (portuguese.has(country)) return "pt-BR";
  if (spanish.has(country)) return "es";
  return "en";
}

// Crawlers and link previews (WhatsApp, LinkedIn, Slack…) must see the URL they asked for.
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|discord|embedly|vercel/i;

function prefixed(pathname: string) {
  return locales.some((l) => l !== defaultLocale && (pathname === `/${l}` || pathname.startsWith(`/${l}/`)));
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const decided = request.cookies.get(CHOSEN)?.value;
  const isPage =
    request.method === "GET" &&
    !request.headers.get("rsc") &&
    !request.headers.get("next-router-prefetch") &&
    request.headers.get("sec-fetch-dest") !== "empty" &&
    (request.headers.get("accept") ?? "").includes("text/html");

  if (!decided && isPage && !prefixed(pathname) && !BOT.test(request.headers.get("user-agent") ?? "")) {
    const target = localeForCountry(request.headers.get("x-vercel-ip-country"));
    if (target !== defaultLocale) {
      const url = request.nextUrl.clone();
      url.pathname = `/${target}${pathname === "/" ? "" : pathname}`;
      const response = NextResponse.redirect(url, 307);
      response.cookies.set(CHOSEN, target, { path: "/", maxAge: YEAR, sameSite: "lax" });
      return response;
    }
  }

  const response = intl(request);
  if (!decided && isPage) {
    const current = locales.find((l) => l !== defaultLocale && (pathname === `/${l}` || pathname.startsWith(`/${l}/`)));
    response.cookies.set(CHOSEN, current ?? defaultLocale, { path: "/", maxAge: YEAR, sameSite: "lax" });
  }
  return response;
}

export const config = {
  matcher: [
    // Match all pathnames except for
    // - The standalone English studio and API routes
    // - Static files (images, fonts, etc.)
    // - Next.js internals
    "/((?!brothers-in-arms(?:/|$)|api|_next|_vercel|.*\\..*).*)",
  ],
};
