import createMiddleware from "next-intl/middleware";
import { locales, defaultLocale } from "./i18n";

export default createMiddleware({
  locales,
  defaultLocale,
  localePrefix: "as-needed",
  // URL is the source of truth. English is the unprefixed entrance.
  // Do not redirect / or /blog/... from Accept-Language or the NEXT_LOCALE cookie.
  localeDetection: false,
});

export const config = {
  matcher: [
    // Match all pathnames except for
    // - The standalone English studio and API routes
    // - Static files (images, fonts, etc.)
    // - Next.js internals
    "/((?!brothers-in-arms(?:/|$)|api|_next|_vercel|.*\\..*).*)",
  ],
};
