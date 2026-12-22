# [v1torres.dev](https://v1torres.dev)

I’m Vinícius Torres, an AI engineer and economist. This is where I write about the systems I build, the decisions behind them and what I could measure.

[Projects](https://v1torres.dev/lab) · [Writing](https://v1torres.dev/blog) · [Português](https://v1torres.dev/pt-BR) · [Español](https://v1torres.dev/es)

[![The v1torres.dev homepage, with a dotted globe tracing the route from João Pessoa to Alicante and a strip of project illustrations](docs/home.png)](https://v1torres.dev)

## From the page to the code

| On the site | In this repository |
| --- | --- |
| [Which comments need a language model?](https://v1torres.dev/lab/sip-stance) | The [case study in MDX](frontend/src/content/projects/sip-stance.en.mdx) walks through a production classifier, its escalation rules and its cost limits. |
| [Compare 23 industrial subsectors in Manaus](https://v1torres.dev/lab/tcc-pim) | The [comparison tool](frontend/src/components/lab/pim-comparison.tsx) lets you put electronics next to textiles. Its [tests](frontend/src/components/lab/pim-scores.test.ts) distinguish a missing score from a zero. |
| [Try the timbr notch](https://v1torres.dev/lab/timbr) | A [browser model](frontend/src/components/lab/timbr-notch.tsx) shows how the macOS mixer changes state. The [native app](https://github.com/v1nometrics/timbr) handles audio. |

The [project sequence](frontend/src/v3/story.ts) gives each piece a place, a colour and a next step. The [canvas drawings](frontend/src/v3/client/painters.ts) and [design system](frontend/DESIGN_SYSTEM.md) give each one its own cover.

Press **⌘K** or **Ctrl+K** on the site to search. Try `econometria` in Portuguese or a book author’s name. The [search tests](frontend/src/lib/search.test.ts) cover accents, translations and unpublished drafts.

## Run locally

The Next.js app lives in `frontend/`. Use Node.js 22 and Bun 1.2.22, the versions used in [CI](.github/workflows/verify.yml).

```sh
cd frontend
bun install --frozen-lockfile
bun run dev
```

Open [localhost:3000](http://localhost:3000). English uses the root path, Portuguese uses `/pt-BR` and Spanish uses `/es`. On the first visit, [the proxy](frontend/src/proxy.ts) can redirect to a language based on the visitor’s country.

[Guia de desenvolvimento](docs/desenvolvimento.md) · [Arquitetura editorial](docs/v3-design.md) · [Sistema de design](frontend/DESIGN_SYSTEM.md)
