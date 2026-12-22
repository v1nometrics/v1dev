import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "@/i18n";
import { readMonths } from "./selic";
import { SelicScores } from "./selic-scores";

export function SelicFigure({ locale }: { locale: Locale }) {
  const csv = readFileSync(join(process.cwd(), "public/blog/selic/predictions.csv"), "utf8");
  return <SelicScores locale={locale} months={readMonths(csv)} />;
}
