# v3 · edições

Protótipo completo do portfólio em um único arquivo: abra `index.html`, funciona sem internet. É em português e não altera o site publicado.

## a ideia

Cada trabalho é uma edição, com uma palavra, uma cor e uma imagem. A influência é a edição independente: capas sem explicação, muito papel em branco e dados impressos como arte. Não há nomes, imagens ou códigos de outras obras.

- **doze colunas** em todas as páginas: trilho nas três primeiras, conteúdo a partir da quarta.
- **Geist** para ler, **Geist Mono** para informar.
- **movimento** só quando explica: a imagem dos três capítulos conta o projeto conforme a rolagem; a miniatura vira a capa ao abrir; as treze miniaturas seguem vivas e respondem ao ponteiro. Com movimento reduzido, tudo aparece no estado final.

## roteiro de cor

Não existe tema claro ou escuro. A cor faz parte da leitura, é decidida pela direção de arte e é igual para todo mundo, em qualquer aparelho ou horário. O navegador é instruído a não escurecer a página por conta própria.

| tom | significado | telas |
|---|---|---|
| papel `#eeede6` | onde se lê | início, readme, abertura do lab, todo texto corrido |
| titânio `#c5c8ca` | santana inteligência política | comentários, pesquisas, coleta, relatórios |
| sálvia `#b5bfae` | innovatis | saep, rotas, acesso, nuvem |
| névoa `#adbfcd` | pesquisa e escrita | manaus, blog, abertura dos textos |
| grafite `#19191b` | trabalho independente | timbr, anúncios |
| areia `#d9d6ca` | o que é de outras pessoas | trecho, rasc, refs |
| atlântico `#132c51` | onde estou | agora, contato |

Em cada projeto, a capa e a ficha têm a cor do trabalho; o texto volta ao papel; a chamada final já traz a cor do próximo. Tela nova entra em `screens` ou `tones`, no começo de `v3.js`.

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
