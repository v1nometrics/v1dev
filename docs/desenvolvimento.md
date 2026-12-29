# Desenvolvimento de [v1torres.dev](../README.md)

Site pessoal e blog de Vinícius Torres, engenheiro de IA e economista. Projetos e textos sobre econometria, aprendizado de máquina e infraestrutura de produção.

O desenho editorial (história, ordem dos trabalhos, cores e imagens) está em [docs/v3-design.md](./v3-design.md). As regras de identidade, movimento e manutenção estão em [frontend/DESIGN_SYSTEM.md](../frontend/DESIGN_SYSTEM.md).

## Stack

- **Framework:** Next.js 16 (App Router), React 19
- **Runtime:** Bun
- **Estilo:** CSS próprio. A v3 vive em `src/v3/v3.css`; `marks.css` e `notch.css` cuidam das miniaturas e do estudo do timbr
- **Conteúdo:** MDX + frontmatter validado com Zod
- **i18n:** next-intl. Inglês na raiz, português em `/pt-BR`, espanhol da Espanha em `/es`
- **Cor:** sem tema claro ou escuro. A direção de arte fixa a cor de cada tela (`color-scheme: only light`)
- **Fontes:** Geist para ler, Geist Mono para informar
- **Código:** Shiki via `rehype-pretty-code`
- **Medição:** Vercel Web Analytics e Speed Insights, sem cookies de rastreamento
- **Hospedagem:** Vercel, publicando a cada push em `main`

## Estrutura

```
frontend/src/
├── proxy.ts                     # Idioma da primeira visita pelo país e roteamento do next-intl
├── app/
│   ├── [locale]/                # Home, blog, lab, refs, readme, now
│   ├── rss.xml/route.ts         # Feed em inglês. `?lang=es` ou `?lang=pt-BR` para os outros idiomas
│   ├── sitemap.ts, robots.ts
│   ├── marks.css, notch.css
│   └── globals.css
├── v3/
│   ├── story.ts                 # Ordem dos 15 trabalhos, áreas, cores, ligações
│   ├── copy/{pt,en,es}.ts       # Textos editoriais nos três idiomas
│   ├── pages/                   # Uma página por rota
│   ├── components/              # Casca, navegação, imagens vivas, leitura
│   ├── client/                  # painters.ts (imagens em canvas), marks.ts (mola das miniaturas)
│   └── v3.css
├── components/
│   ├── site-analytics.tsx       # Visitas, leituras e exclusão do dono
│   ├── identity/                # Miniaturas dos projetos
│   ├── lab/                     # Gráficos interativos dos projetos
│   └── mdx/                     # Callout, Diagram, Flow, Compare, Delta
├── content/
│   ├── blog/                    # slug.mdx (pt-BR) + slug.en.mdx + slug.es.mdx
│   ├── notes/                   # Mesmo padrão
│   └── projects/                # Um MDX por trabalho, nos três idiomas
├── data/                        # Dados reais usados nos gráficos (TCC, GitHub)
├── lib/                         # profile.ts, dates.ts, content.ts, metadata.ts, search
└── locales/{pt-BR,en,es}.json
```

## Rotas

| Rota | Descrição |
|------|-----------|
| `/` | Home em inglês |
| `/pt-BR`, `/es` | A mesma home em português e em espanhol |
| `/blog`, `/lab`, `/refs`, `/readme`, `/now` | Índices e leitura em inglês; os mesmos caminhos existem sob `/pt-BR` e `/es` |
| `/lab/<slug>`, `/blog/<slug>` | Um trabalho ou um texto |
| `/en/...` | Redireciona para a rota inglesa sem prefixo |
| `/agora`, `/ahora` | Redirecionam para `/now` |
| `/rss.xml` | Feed em inglês. `?lang=es` ou `?lang=pt-BR` para os outros idiomas |

## Idioma

- **A URL decide o idioma.** Inglês na raiz, português em `/pt-BR`, espanhol em `/es`.
- **Primeira visita pelo país** (`src/proxy.ts`). Quem abre um endereço sem prefixo pela primeira vez vai para o idioma do país informado pela Vercel (`x-vercel-ip-country`):
  - Brasil, Portugal, Angola, Moçambique, Cabo Verde, Guiné-Bissau, São Tomé e Príncipe e Timor-Leste → `/pt-BR`
  - Espanha e América Latina hispânica → `/es`
  - Qualquer outro país → inglês
- **Decidido uma vez por navegador.** O cookie `v1-lang` guarda a escolha. Depois disso, o seletor de idioma e os links mandam, sem novo redirecionamento.
- **Nunca redireciona** robôs, prévias de link (WhatsApp, LinkedIn, Slack…), a navegação interna do Next.js nem endereços que já trazem `/pt-BR` ou `/es`. A página, a consulta e o caminho são preservados.
- A troca de idioma embaralha o texto anterior até o novo, em 900 ms.

## Medição de acessos

`src/components/site-analytics.tsx`, carregado no layout.

- **Visitas por página, país, origem, aparelho e navegador:** Vercel Web Analytics. Precisa estar ligado no painel do projeto (`v1dev` → Analytics); sem isso o script responde 404 e nada é contado.
- **Leituras:** quem chega ao fim de um texto ou trabalho depois de 30 s na página gera uma segunda visita em `<caminho>/read`. No painel, `/blog/x` são aberturas e `/blog/x/read` são leituras até o fim.
- **Desempenho real:** Speed Insights.
- **Sem contar o dono:** abrir qualquer página com `?owner=on` marca aquele navegador, e as visitas dele deixam de ser enviadas. `?owner=off` desfaz. Repetir em cada navegador e aparelho.
- Visitas anteriores à ativação não se recuperam.

## Prévias de link

Cada página aponta para uma imagem em `public/share/v3/` (o TCC tem uma por idioma). WhatsApp e outros guardam a prévia pelo endereço da imagem. Ao trocar uma imagem, aumentar `SHARE_VERSION` em `src/lib/metadata.ts`.

## Conteúdo (MDX)

- Arquivos em `frontend/src/content/{blog,notes,projects}/`
- **pt-BR:** `slug.mdx` (arquivo base; se faltar tradução, o site usa este)
- **EN:** `slug.en.mdx`. **ES:** `slug.es.mdx` (espanhol da Espanha)
- Preservar a ordem das seções entre idiomas. Links internos ficam no idioma do arquivo: `/lab/x` no inglês, `/pt-BR/lab/x` no português, `/es/lab/x` no espanhol. Nunca `/en/...`
- Frontmatter validado com Zod. `draft: true` oculta de listagens, home, busca, RSS, sitemap e da própria rota
- Componentes: `Callout`, `Diagram`, `Flow`, `Compare`, `Delta`, além dos gráficos de `components/lab`

### Publicado

- Artigos: `ia-como-pipeline`, `llms-nao-tornam-pipelines-obsoletos`
- Nota: `selic`
- Trabalhos: os 15 listados em `src/v3/story.ts`

## Conferência dos três produtos

Cada chamada `demo` no texto da capa em `src/v3/copy/` também aparece em `/now#products`. O destino é a figura `#demo` do projeto no mesmo idioma. As três demonstrações usam dados locais, sem credenciais, endereços ou chamadas aos sistemas dos clientes.

Um link direto para `#demo` pode abrir antes de o JavaScript carregar. O HTML inicial traz os resultados e os controles desabilitados. A figura passa de `aria-busy="true"` para `false` quando aceita comandos. Os testes de navegador aguardam esse sinal antes do primeiro toque.

O teste de anonimato em `src/lib/search.test.ts` confere os rótulos das empresas e detecta referências externas no conteúdo, nos metadados e no índice. A variável local opcional `PRIVATE_CASE_TERMS` permite conferir termos adicionais, um por linha, sem gravá-los no repositório.

No Owner Outreach, ao atualizar `src/components/lab/outreach.ts`, conferir a data e os horários em `outreach-inventory.tsx`, as métricas e os textos nas três versões do MDX. Contar anúncios distintos separadamente dos imóveis da planilha. Os imóveis recuperados do histórico já entram no total. Manter verificados e prováveis separados em cada faixa de nota.

No Property Onboarding, conferir que a ordem na linha do tempo muda com a hora da limpeza. A aprovação da galeria continua independente e a visita pode ocorrer no mesmo dia.

Com o build em execução em `localhost` e Playwright para Python, rodar em `frontend/` os comandos abaixo. Eles cobrem as nove páginas de projeto, seus metadados, as demonstrações e os caminhos pela home, Agora, Lab e Readme em 320, 390 e 1360 px.

```sh
python3 scripts/products-browser.py http://localhost:3000
python3 scripts/products-browser.py http://localhost:3000 --engine webkit
python3 scripts/products-browser.py http://localhost:3000 --engine firefox
```

## Conferência do Door Hanger Tracker

`/lab/door-hanger-tracker` aparece em Independente com o estado `pilot`. O título do produto é o mesmo nos três idiomas. O campo opcional `keywords` no MDX mantém a busca pelos nomes locais anteriores. Os dez recibos de demonstração ficam em `src/components/lab/door-hangers.ts`. O mapa e a capa usam a mesma distribuição fictícia. A página funciona sem acesso ao aplicativo de campo, à câmera ou ao GPS.

Com um build local em execução e Playwright para Python, rodar em `frontend/` os comandos abaixo. Eles verificam os três idiomas em 320, 390 e 1360 px, a seleção do ponto duplo, a busca por recibo, os filtros e os reenvios.

```sh
python3 scripts/door-hangers-browser.py http://localhost:3000
python3 scripts/door-hangers-browser.py http://localhost:3000 --engine webkit
python3 scripts/door-hangers-browser.py http://localhost:3000 --engine firefox
```

## Desenvolvimento

```bash
cd frontend
bun install --frozen-lockfile
bun run dev
```

A [verificação automática](../.github/workflows/verify.yml) roda com Node.js 22 e Bun 1.2.22. Para repeti-la em `frontend/`, depois da instalação, execute os comandos na ordem abaixo. O build gera os tipos das rotas do Next.js.

```bash
bun run lint
bun test
bun run build
bunx tsc --noEmit
```

Depois de publicar, repetir no domínio público os fluxos tocados, nos três idiomas e em tela estreita (320 e 390 px), em Chromium e WebKit.

App em `frontend/` (não na raiz do repositório).
