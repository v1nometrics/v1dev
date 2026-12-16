"use client";

import { useEffect, useState } from "react";

const cities = [
  ["Alicante, Spain", "Europe/Madrid"],
  ["João Pessoa, Brazil", "America/Fortaleza"],
].map(([name, zone]) => ({
  name,
  format: new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit" }),
}));

export function Clocks() {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const id = setInterval(update, 10000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="bia-clocks">
      {cities.map(({ name, format }) => (
        <div key={name}>
          {name} <span>{now ? format.format(now) : "—"}</span>
        </div>
      ))}
    </div>
  );
}
