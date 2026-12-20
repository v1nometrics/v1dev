import type { Locale } from "@/i18n";

/** Start and end of each place, from the person and the published cv. null is today; a bare year has no recorded month. */
export const pathDates = {
  ua: ["2026-09", "2027-09"],
  sip: ["2026-01", null],
  innovatis: ["2025-02", "2026-01"],
  cinep: ["2024-02", "2025-02"],
  ufpb: ["2021-03", "2026-03"],
  v1: ["2023-02", null],
  nacional: ["2021-10", "2023-02"],
  infocus: ["2021", "2021-10"],
} as const satisfies Record<string, readonly [string, string | null]>;

export type PathMark = keyof typeof pathDates;

const months: Record<Locale, string[]> = {
  "pt-BR": "jan fev mar abr mai jun jul ago set out nov dez".split(" "),
  en: "jan feb mar apr may jun jul aug sep oct nov dec".split(" "),
  es: "ene feb mar abr may jun jul ago sep oct nov dic".split(" "),
};
const today: Record<Locale, string> = { "pt-BR": "hoje", en: "now", es: "actualidad" };

export const monthNames = (locale: Locale) => months[locale];

function moment(value: string | null, locale: Locale) {
  if (value === null) return today[locale];
  const [year, month] = value.split("-");
  return month ? `${months[locale][Number(month) - 1]} ${year}` : year;
}

export function period(mark: PathMark, locale: Locale) {
  const [from, to] = pathDates[mark];
  return `${moment(from, locale)} — ${moment(to, locale)}`;
}
