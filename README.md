# v1torres.dev

Site pessoal e blog de Vinícius Torres, engenheiro de IA e economista. Projetos e textos sobre econometria, aprendizado de máquina e infraestrutura de produção.

## Stack

- **Framework:** Next.js 16 (App Router)
- **Runtime:** Bun
- **Styling:** CSS próprio (`identity.css`, `indexes.css`, `reader.css`, `marks.css`, `notch.css`) e variáveis em `globals.css`
- **Conteúdo:** MDX + frontmatter Zod
- **i18n:** next-intl. Inglês na raiz. Português em `/pt-BR` e espanhol da Espanha em `/es`
- **Tema:** next-themes (dark/light/system)
- **Font:** Geist nos títulos, Geist Mono na interface
- **Highlight:** Shiki via `rehype-pretty-code`

## Estrutura

```
frontend/src/
├── app/
│   ├── globals.css              # Tokens
│   ├── identity.css             # Home, marca, globo
│   ├── indexes.css              # Lab, blog, readme, trajetória
│   ├── reader.css               # Artigos e páginas de projeto
│   ├── marks.css                # Cenas das miniaturas
│   ├── notch.css                # Estudo do notch na página do timbr
│   ├── rss.xml/route.ts         # Feed em inglês. Acrescentar `?lang=es` ou `?lang=pt-BR` para os outros idiomas
│   └── [locale]/
│       ├── page.tsx             # Home
│       ├── blog/
│       ├── lab/                 # Índice e página de cada projeto
│       ├── refs/
│       └── readme/
├── components/
│   ├── blog/                    # UI da listagem
│   ├── home/                    # UI da home
│   ├── mdx/                     # Callout, Diagram, Flow, Compare, Delta
│   ├── layout/                  # Header, Footer
│   ├── ui/                      # Theme/Language toggle, T
│   └── providers/
├── content/
│   ├── blog/                    # Artigos: slug.mdx (pt-BR) + slug.en.mdx + slug.es.mdx
│   ├── notes/                   # Notas (mesmo padrão trilíngue)
│   └── projects/                # Cases (MDX; lab ainda usa dados embutidos)
├── i18n/
├── locales/
│   ├── pt-BR.json
│   ├── en.json
│   └── es.json
└── lib/
    ├── content.ts               # Loader MDX + draft + locale
    └── utils.ts
```

## Rotas

| Rota | Descrição |
|------|-----------|
| `/` | Home em inglês, o padrão de quem entra |
| `/pt-BR` | A mesma home em português |
| `/es` | Home em espanhol da Espanha |
| `/blog`, `/lab`, `/refs`, `/readme` | Índices e leitura em inglês |
| `/pt-BR/blog`, `/pt-BR/lab`, `/pt-BR/refs`, `/pt-BR/readme` | Os mesmos índices em português |
| `/es/blog`, `/es/lab`, `/es/refs`, `/es/readme` | Os mesmos índices em espanhol |
| `/en/...` | Redireciona para a rota inglesa sem prefixo |
| `/rss.xml` | Feed em inglês. Acrescentar `?lang=es` ou `?lang=pt-BR` para os outros idiomas |

## Conteúdo (MDX)

- Arquivos em `frontend/src/content/{blog,notes,projects}/`
- **pt-BR:** `slug.mdx` (arquivo base; se faltar a tradução, o site usa este)
- **EN:** `slug.en.mdx` (fallback para pt-BR se faltar tradução)
- **ES:** `slug.es.mdx` (espanhol da Espanha). Preservar a ordem das seções e localizar links internos.
- Frontmatter validado com Zod: `title`, `date`, `tags`, `summary`, `draft?`, `readingTime?`
- `draft: true` oculta de listagem, home, slug (404), RSS e `generateStaticParams`
- Componentes MDX: `Callout`, `Diagram`, `Flow`, `Compare`, `Delta`

### Posts publicados agora

- [O que fica no repositório depois de uma sessão com IA](https://v1torres.dev/pt-BR/blog/agentes-e-testes) (PT + EN + ES)
- `llms-nao-tornam-pipelines-obsoletos` (PT + EN + ES)

### Em draft (no repo, ocultos na UI)

- `cache-hierarquico-swr`
- `embeddings-producao`

## Features

### i18n
- Inglês é o padrão universal e não tem prefixo. Entrar em `v1torres.dev` abre inglês
- Português fica em `/pt-BR` e espanhol em `/es`
- `/en/...` redireciona para a rota inglesa sem prefixo
- O endereço decide o idioma. O navegador não escolhe
- A troca embaralha o texto anterior até o novo, em 900 ms
- O manual completo é [frontend/DESIGN_SYSTEM.md](./frontend/DESIGN_SYSTEM.md)

### Design System
- Monocromático: preto, branco, cinza
- Geist nos títulos, Geist Mono na interface, em minúsculas
- Bordas pontilhadas
- Miniaturas reagem com uma cena ao passar o mouse, não só com um realce
- Detalhes, movimento, notch, clusters e trajetória: [frontend/DESIGN_SYSTEM.md](./frontend/DESIGN_SYSTEM.md)

### Blog
- Pipeline MDX real (não placeholder)
- Artigos + notas
- Diagramas tipográficos no artigo (box-drawing)
- Metadata/OG por post
- Data de calendário sem drift de fuso; `readingTime` opcional no frontmatter

### RSS
- Agrega posts e notes **publicados**
- Ordenado por data
- Cache: 1h + stale-while-revalidate 24h

## Desenvolvimento

```bash
cd frontend

# Instalar dependências
bun install

# Dev server
bun run dev

# Build
bun run build

# Lint
bun run lint
```

App em `frontend/` (não na raiz do monorepo).
