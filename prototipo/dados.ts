// Run from ../frontend: bun ../prototipo/dados.ts > ../prototipo/dados.json
// Everything the prototype states comes from the published site's own sources.
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
const front = process.cwd();
const load = createRequire(front + "/package.json");
const matter = load("gray-matter");
const { stack, pathItems, nowItems } = await import(front + "/src/lib/profile.ts");
const { references } = await import(front + "/src/lib/references.ts");
const { groupCopy } = await import(front + "/src/components/lab/lab-shared.ts");
const { profiles } = await import(front + "/src/config/site.ts");
const copy = JSON.parse(readFileSync(front + "/src/locales/pt-BR.json", "utf8"));
const pt = "pt-BR";
const read = (dir: string) =>
  readdirSync(`${front}/src/content/${dir}`)
    .filter((f) => /^[^.]+\.mdx$/.test(f))
    .map((f) => ({ slug: f.slice(0, -4), ...matter(readFileSync(`${front}/src/content/${dir}/${f}`, "utf8")).data }))
    .filter((p: any) => !p.draft);
const day = (p: any) => ({ ...p, date: String(p.date instanceof Date ? p.date.toISOString() : p.date).slice(0, 10) });
const recent = (a: any, b: any) => b.date.localeCompare(a.date);
console.log(
  JSON.stringify({
    projects: read("projects"),
    posts: read("blog").map(day).sort(recent),
    notes: read("notes").map(day).sort(recent),
    stack: stack.map((s: any) => ({ label: s.label[pt], items: s.items })),
    path: pathItems[pt],
    now: nowItems[pt],
    groups: groupCopy[pt],
    refs: references.map((r: any) => ({ ...r, description: r.description[pt] })),
    profiles,
    copy: { readme: copy.readme, home: copy.home, refs: copy.refs, lab: copy.lab, blog: copy.blog },
  }),
);
