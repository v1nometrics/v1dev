"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { pageview } from "@vercel/analytics";
import { SpeedInsights } from "@vercel/speed-insights/next";

// Visiting any page with ?owner=on marks this browser as the owner's: its visits stop being counted.
// ?owner=off undoes it. The flag lives only in this browser's localStorage.
const OWNER_KEY = "v1:owner";
// A read is the end of the text on screen after this long on the page.
const READ_AFTER_MS = 30_000;

function isOwner() {
  try {
    return localStorage.getItem(OWNER_KEY) === "1";
  } catch {
    return false;
  }
}

function beforeSend(event: BeforeSendEvent) {
  return isOwner() ? null : event;
}

function useOwnerSwitch() {
  useEffect(() => {
    const flag = new URLSearchParams(location.search).get("owner");
    if (flag !== "on" && flag !== "off") return;
    try {
      if (flag === "on") localStorage.setItem(OWNER_KEY, "1");
      else localStorage.removeItem(OWNER_KEY);
    } catch {}
    const url = new URL(location.href);
    url.searchParams.delete("owner");
    history.replaceState(history.state, "", url);
  }, []);
}

// Opening a post is a visit; reaching its end after half a minute is a read.
// Reads are sent as a second page view on `<path>/read`, so they show up beside the visit in the dashboard.
function useReads(pathname: string) {
  useEffect(() => {
    if (!/\/(blog|lab)\/[^/]+$/.test(pathname)) return;
    const start = performance.now();
    let sent = false;
    const check = () => {
      if (sent) return;
      const article = document.querySelector("main article");
      if (!article) return;
      const atEnd = article.getBoundingClientRect().bottom <= innerHeight + 240;
      if (atEnd && performance.now() - start >= READ_AFTER_MS) {
        sent = true;
        if (!isOwner()) pageview({ path: `${pathname}/read`, route: `${pathname}/read` });
      }
    };
    const timer = window.setInterval(check, 5_000);
    addEventListener("scroll", check, { passive: true });
    return () => {
      clearInterval(timer);
      removeEventListener("scroll", check);
    };
  }, [pathname]);
}

export function SiteAnalytics() {
  const pathname = usePathname();
  useOwnerSwitch();
  useReads(pathname);
  return (
    <>
      <Analytics beforeSend={beforeSend} />
      <SpeedInsights />
    </>
  );
}
