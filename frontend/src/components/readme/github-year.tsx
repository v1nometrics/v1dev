import type { Locale } from "@/i18n";
import type { GithubYear } from "@/lib/github";

/** Sunday-first columns, the same way the public GitHub year is drawn. */
function cellsFor(data: GithubYear) {
  const levels = new Map(data.days.map((day) => [day.date, day.level]));
  const start = new Date(Date.UTC(data.year, 0, 1));
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  const cells: { date: string; level: number }[] = [];
  for (let i = 0; i < 371; i++) {
    const day = new Date(start);
    day.setUTCDate(start.getUTCDate() + i);
    const date = day.toISOString().slice(0, 10);
    const inYear = day.getUTCFullYear() === data.year;
    cells.push({ date, level: inYear ? (levels.get(date) ?? 0) : -1 });
  }
  return cells;
}

export function GithubYearGraph({ data, locale }: { data: GithubYear; locale: Locale }) {
  const total = new Intl.NumberFormat(locale === "es" ? "es-ES" : locale === "en" ? "en-US" : "pt-BR").format(data.total);
  const label =
    locale === "es" ? `${total} contribuciones en ${data.year}` : locale === "en"
      ? `${total} contributions in ${data.year}`
      : `${total} contribuições em ${data.year}`;
  return (
    <div className="github-year">
      <a href={`https://github.com/${data.login}`} target="_blank" rel="noopener noreferrer">
        {label} <span aria-hidden="true">↗</span>
      </a>
      <div className="github-scroll">
        <div className="github-grid" aria-hidden="true">
          {cellsFor(data).map((cell) => (
            <span key={cell.date} data-level={cell.level} />
          ))}
        </div>
      </div>
    </div>
  );
}
