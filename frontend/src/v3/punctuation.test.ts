import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { locales } from "@/i18n";
import { nowItems, pathItems, stack } from "@/lib/profile";
import { references } from "@/lib/references";
import { copyFor } from "./copy";

function check(label: string, value: unknown) {
  if (typeof value === "string") {
    const prose = value.replace(/```[^]*?```|`[^`\n]+`/g, "CODE");
    const error = prose.match(/.{0,35}(?:[,;][ \t]*[,;]|(?<!\.)\.\.(?!\.)|[\p{L}\d][ \t]+[,;]).{0,35}/u);
    assert.ok(!error, label + " — " + error?.[0]);
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) check(label + "." + key, child);
  }
}

test("editorial punctuation in translated copy and published MDX", () => {
  for (const locale of locales) {
    check(locale, copyFor(locale));
    check(locale, JSON.parse(readFileSync(join("src/locales", locale + ".json"), "utf8")));
  }
  check("profile", { nowItems, pathItems, stack, references });
  for (const kind of ["blog", "notes", "projects"]) {
    const dir = join("src/content", kind);
    for (const file of readdirSync(dir).filter(name => name.endsWith(".mdx"))) {
      check(file, readFileSync(join(dir, file), "utf8"));
    }
  }
});
