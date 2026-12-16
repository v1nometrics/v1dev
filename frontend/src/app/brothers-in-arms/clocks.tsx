"use client";

import { useEffect, useState } from "react";

const hubs = [
  { city: "Alicante, Spain", role: "Studio · Europe", zone: "Europe/Madrid", code: "CET" },
  { city: "João Pessoa, Brazil", role: "Studio · Americas", zone: "America/Fortaleza", code: "BRT" },
  { city: "London, UK", role: "Client overlap", zone: "Europe/London", code: "GMT" },
  { city: "New York, US", role: "Client overlap", zone: "America/New_York", code: "EST" },
].map((hub) => ({
  ...hub,
  format: new Intl.DateTimeFormat("en-GB", {
    timeZone: hub.zone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }),
}));

export function Clocks() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const id = setInterval(update, 10000);
    return () => clearInterval(id);
  }, []);

  let visitorZone = "";
  if (now) {
    try {
      visitorZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch {
      visitorZone = "";
    }
  }

  const localFormat = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  return (
    <div className="bia-atlantic">
      <div className="bia-overlap-head">
        <span className="bia-mono">Atlantic Synchronous Coverage · 08:00 CET — 22:00 CET (07:00 GMT — 16:00 EST)</span>
        {now && (
          <span className="bia-visitor-time">
            Your local time{visitorZone ? ` (${visitorZone.split("/").pop()?.replace(/_/g, " ")})` : ""}:{" "}
            <strong>{localFormat.format(now)}</strong>
          </span>
        )}
      </div>

      <div className="bia-bars-timeline" aria-hidden="true">
        <div className="bia-timeline-row">
          <span>Spain Desk</span>
          <div className="bia-timeline-track">
            <i style={{ left: "12%", width: "54%" }} />
          </div>
          <span>09:00–19:00 CET</span>
        </div>
        <div className="bia-timeline-row">
          <span>Brazil Desk</span>
          <div className="bia-timeline-track">
            <i style={{ left: "34%", width: "56%" }} />
          </div>
          <span>08:00–18:00 BRT</span>
        </div>
      </div>

      <div className="bia-clocks">
        {hubs.map(({ city, role, code, format }) => (
          <div key={city} className="bia-clock-cell">
            <span className="bia-clock-role">{role}</span>
            <div className="bia-clock-main">
              <strong>{city}</strong>
              <span>
                {now ? format.format(now) : "12:00"} <em>{code}</em>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
