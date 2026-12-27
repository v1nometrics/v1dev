# Panfletos de porta em porta · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrar o estudo em três idiomas e permitir a conferência dos dez recibos no próprio Lab.

**Architecture:** O MDX recebe o componente local DoorHangerMap. O mapa deriva marcadores e filtros de uma lista de recibos fictícios, independente do aplicativo do cliente.

**Tech Stack:** Next.js 16, React 19, TypeScript, MDX, SVG, Canvas, CSS Modules e Bun.

**Spec:** [Proposta aprovada](../specs/2026-12-27-panfletos-design.md)

## Global Constraints

- Usar `/lab/door-hanger-tracker`, português brasileiro, inglês e espanhol da Espanha.
- Manter as cinco áreas e os destaques atuais.
- Sem nomes de clientes, endereços, fotos reais, links operacionais, serviços de mapa externos ou pedidos de acesso a câmera e GPS.
- Controles de teclado e toque, com foco visível e suporte a movimento reduzido.

## Review Focus

- O ponto duplo preserva 03 e 07 quando a equipe está selecionada.
- Filtrar a pessoa sem registros limpa a seleção e mantém o total.
- Repetir a tentativa não cria um décimo primeiro registro.
- O toque e o teclado permitem ler e operar o mapa mesmo em 320 px.
- A situação de piloto e a simulação ficam identificadas nos três idiomas.

---

Caminhos abaixo relativos a `frontend/`.

### Task 1. Mapa local

- [x] Em `src/components/lab/door-hangers.test.ts`, testar o modelo de `src/components/lab/door-hangers.ts`.

```ts
assert.equal(stops(receipts).length, 9);
assert.deepEqual(stops(receipts).find(s => s.length === 2)?.map(r => r.id), ["03", "07"]);
assert.deepEqual(people.map(p => receipts.filter(r => r.person === p).length), [6, 4, 0]);
assert.equal(replay(receipts, receipts[2]).length, 10);
```

- [x] Rodar `bun test src/components/lab/door-hangers.test.ts` e confirmar a falha pelo modelo ausente.
- [x] Exportar `receipts: Receipt[]`, `people`, `stops(rows: Receipt[]): Receipt[][]` por posição e `replay(rows: Receipt[], item: Receipt): Receipt[]` por identificador. Usar em `src/components/lab/door-hanger-map.tsx` e `door-hanger-map.module.css`. Expor `DoorHangerMap({locale}: {locale: Locale})` em `src/components/mdx/mdx-article.tsx`.
- [x] Repetir o teste com sucesso e registrar o mapa em commit próprio.

### Task 2. Publicação editorial e verificação

- [x] Atualizar `src/v3/v3.test.ts` e `src/lib/search.test.ts` e confirmar que `bun test` falha antes da inclusão.

```ts
assert.equal(trail[12].slug, "door-hanger-tracker");
assert.equal(getProjectBySlug(trail[12].slug, locale)?.status, "pilot");
assert.ok(searchItems("door hanger", getSearchIndex(locale), locale).some(i => i.path === "/lab/door-hanger-tracker"));
```

- [x] Escrever `src/content/projects/door-hanger-tracker{,.en,.es}.mdx` com `<DoorHangerMap />`. Ligar `src/v3/story.ts`, `src/v3/copy/{pt,en,es}.ts`, `src/v3/pages/readme-page.tsx`, `src/lib/profile.ts`, `src/components/lab/lab-shared.ts`, `src/lib/project-meta.ts` e `src/v3/helpers.ts`.
- [x] Criar a capa e a marca em `src/v3/client/painters.ts` e `src/components/identity/project-mark.tsx`. Gerar `public/share/v3/door-hanger-tracker.png` de 1200 × 630. Atualizar `DESIGN_SYSTEM.md`, `../docs/v3-design.md` e `../docs/desenvolvimento.md`.
- [x] Conferir `bun run lint && bun test && bun run build && bunx tsc --noEmit` sem falhas. Testar nos três idiomas a partir da home, Lab, busca e Readme. No desktop e em 320 e 390 px abrir 03 e 07, alternar os filtros, retornar do zero, reenviar duas vezes e conferir dez registros. Repetir por teclado, verificar foco e mídia reduzida. Conferir as prévias e o sitemap.
- [x] Revisar o diff e registrar apenas os arquivos e trechos deste trabalho.
