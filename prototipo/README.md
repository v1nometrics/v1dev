# v3 · edições

Protótipo completo do portfólio em um único arquivo: abra `index.html`, funciona sem internet. É em português e não altera o site publicado.

## a ideia

Cada trabalho é uma edição, com uma palavra, uma cor e uma imagem. A influência é a edição independente: capas sem explicação, muito papel em branco e dados impressos como arte. Não há nomes, imagens ou códigos de outras obras.

- **doze colunas** em todas as páginas: trilho nas três primeiras, conteúdo a partir da quarta.
- **tons**: papel, névoa (pesquisa), grafite (independente), titânio (sip), sálvia (innovatis), areia (colaborações) e azul atlântico (contato). Cada um tem a versão escura.
- **Geist** para ler, **Geist Mono** para informar.
- **movimento** só quando explica: a imagem dos três capítulos conta o projeto conforme a rolagem; a miniatura vira a capa ao abrir; as treze miniaturas seguem vivas e respondem ao ponteiro. Com movimento reduzido, tudo aparece no estado final.

## o que cada imagem mostra

- **atlântico**: mesma projeção e mesmos pontos de terra do globo publicado; as duas cidades estão nas coordenadas reais.
- **comentários**: 1.000 pontos, 23 em destaque (2,3%). A posição é decorativa.
- **manaus**: as 137 observações do tcc no plano dos componentes principais. A escala vertical foi comprimida para separar as trajetórias; os gráficos exatos estão dentro da pesquisa.
- **timbr**: desenho de ondas, sem áudio. Só o feixe do meio aumenta.

## arquivos

- `modelo.html`, `v3.css`, `artes.js`, `v3.js`: estrutura, estilo, imagens e comportamento.
- `dados.json`, `leituras.json`, `marcas.svg`, `estudos.*`: conteúdo extraído do site publicado.
- `python3 gerar.py` monta o `index.html`.

Para atualizar o conteúdo, a partir de um checkout do site com dependências e build:

```
cd FRONTEND && bun CAMINHO/prototipo/dados.ts > CAMINHO/prototipo/dados.json
uv run --with beautifulsoup4 python extrair.py FRONTEND/.next/server/app/pt-BR
```
