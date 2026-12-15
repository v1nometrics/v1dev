"use client";

import { T } from "./t";

export function PageIntro({
  page,
  count,
}: {
  page: "blog" | "lab" | "refs" | "readme";
  count?: number;
}) {
  return (
    <header className="page-intro">
      <h1 className="page-title">
        <T k={page + ".title"} />
        {count !== undefined && <sup>{String(count).padStart(2, "0")}</sup>}
      </h1>
      <p>
        <T k={page + ".description"} />
      </p>
    </header>
  );
}
