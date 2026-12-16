import snapshot from "@/data/github-2026.json";

export type GithubDay = { date: string; level: number };
export type GithubYear = { login: string; year: number; total: number; days: GithubDay[] };

const fallback = snapshot as GithubYear;

/** The public contribution graph. Levels match the cells GitHub paints. */
export function parseGithubContributions(html: string, year: number): GithubYear | null {
  const totalMatch = html.match(/([\d,]+)\s*\n\s*contributions/);
  const days = [...html.matchAll(/<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="(\d)"[^>]*>/g)]
    .map((match) => ({ date: match[1], level: Number(match[2]) }))
    .filter((day) => day.date.startsWith(`${year}-`));
  if (!totalMatch || days.length < 300) return null;
  days.sort((a, b) => a.date.localeCompare(b.date));
  return { login: "v1nometrics", year, total: Number(totalMatch[1].replace(/,/g, "")), days };
}

export async function loadGithubYear(): Promise<GithubYear> {
  try {
    const response = await fetch(
      "https://github.com/users/v1nometrics/contributions?from=2026-01-01&to=2026-12-31",
      { next: { revalidate: 86_400 }, headers: { "User-Agent": "v1torres.dev" } },
    );
    if (!response.ok) return fallback;
    return parseGithubContributions(await response.text(), 2026) ?? fallback;
  } catch {
    return fallback;
  }
}
