# v1torres.dev

**Manual de identidade e interface · v4.1 · dezembro de 2026**

![Vinícius Torres, de João Pessoa a Alicante](public/v1torres.png)

## O que identifica a página

A assinatura `›v1_`, a tipografia de terminal e as linhas pontilhadas vêm da primeira versão. A edição de 2027 acrescenta uma imagem que só faz sentido aqui. Um arco sobre o Atlântico liga João Pessoa, de onde Vinícius veio, a Alicante, para onde se mudou pelo mestrado. As horas locais explicam como as duas cidades continuam presentes na rotina de quem estuda na Espanha e lidera o time da SIP no Brasil.

O nome abre a leitura, no peso 300, para não competir com o globo. Apresentar Vinícius como engenheiro de IA e economista. A liderança aparece no contexto da equipe e dos projetos. A biografia cabe em poucas linhas e dá acesso direto à trajetória e ao trabalho na SIP. O fato central da SIP é sustentar 9 grandes campanhas políticas no Brasil. Os relatórios e as rondas chegam a 9 equipes de candidatos. No Readme, o gráfico “no github” repete o ano público de contribuições de `v1nometrics`. O arquivo [github-2026.json](src/data/github-2026.json) entra se o GitHub não responder na geração da página. Cada projeto selecionado traz um pequeno desenho próprio e uma informação concreta. A pessoa que chega pelo currículo deve poder ir direto ao Readme. Quem deseja entender uma decisão técnica deve encontrá-la no Lab ou no Blog.

### Voz

- Escrever na primeira pessoa, em minúsculas na interface e na apresentação. Preservar a grafia de títulos publicados, nomes próprios, referências, siglas, tecnologias, unidades e código.
- Apresentar um trabalho pelo problema, pelas decisões e pelo resultado. Manter datas, fontes, denominadores e recortes junto dos números que os exigem.
- A seção `agora` admite um tom mais pessoal. Atualizar seu mês quando o conteúdo mudar.
- Escrever em português brasileiro, inglês e espanhol da Espanha. Conservar os mesmos fatos e a ordem das seções nas três versões.

## Assinatura

| Peça | Aplicação | Fonte |
| --- | --- | --- |
| `›v1_` | Retorno à página inicial. Geist Mono 400 em 18 px (17 px no celular, 16 px até 360 px), em uma linha, com a seta `›` e o cursor `_` em `--fg-muted`. | [v3-shell.tsx](src/v3/components/v3-shell.tsx) |
| `v1_` | Versão para o espaço reduzido da aba do navegador. | [Ícone SVG](src/app/icon.svg) |
| vinícius torres | Nome em texto selecionável, com acento e em uma linha quando houver largura. Peso 300. | [home-page.tsx](src/v3/pages/home-page.tsx) |
| Retrato | Fotografia real em preto e branco, fundo recortado, sobre um degradê cinza próprio de cada tema. Fica no topo da coluna direita do Readme (no celular, acima da biografia). Não pontilhar nem inverter. | [WebP](public/portrait.webp) |
| Marcas da trajetória | 22 px. O desenho fica centrado no quadrado e a caixa fica no centro da primeira linha do nome, com o mesmo deslocamento em todas. Preto sobre transparência; nos tons escuros (atlântico, grafite), inverter. | [readme-page.tsx](src/v3/pages/readme-page.tsx) |
| Atlântico | Ilustração principal: globo em tinta pontilhada sobre papel, com joão pessoa e alicante e o arco entre elas. | [painters.ts](src/v3/client/painters.ts) |
| Imagem de compartilhamento | 1200 × 630 px. O quadrado central preserva o nome na capa principal e a arte nas capas dos projetos. | [PNG](public/share/v3/index.png) |

Usar fundo sólido, elementos planos e traço fino. Manter espaço livre em torno da assinatura. Evitar molduras, gradientes, brilhos, sombras, cartões arredondados, emojis e bibliotecas de ícones. O contraste vem da escala do texto, da densidade dos pontos, da espessura das linhas e do espaço em branco.

## Tipografia

A família **Geist Mono** é a voz da interface. **Geist** dá escala ao nome e facilita a leitura contínua. Ambas são servidas pelo próprio site via `next/font`. O nome na home usa o peso 300, mais leve que o restante. Nos outros títulos, usar pesos de 400 a 500. Evitar negrito pesado e caixa alta como recurso de hierarquia.

| Uso | Família | Escala | Entrelinha |
| --- | --- | --- | --- |
| Nome na home | Geist 300 | 40–85 px | 1,04 |
| Índices e títulos dos artigos | Geist 400 | 33–74 px | 1,08–1,12 |
| Títulos de projetos e textos | Geist 480–500 | 18–24 px | 1,24–1,4 |
| Leitura longa | Geist 400 | 17–19 px | 1,74 |
| Apresentação | Geist Mono 400 | 14–16 px | 1,7–1,82 |
| Navegação e seções recolhíveis | Geist Mono 400–500 | 12–17 px | 1,35–1,625 |
| Datas, horários, legendas e metadados | Geist Mono 400 | 11–14 px | 1,5–1,7 |

Usar algarismos tabulares nos relógios e comparações. Respeitar o tamanho base de texto do navegador. O conteúdo de uma tabela larga deve poder rolar na horizontal dentro de sua própria área.

## Cor e contraste

Não existe tema claro ou escuro nem seletor de tema: a direção de arte fixa a cor de cada tela (ver o roteiro de cor em [docs/v3-design.md](../docs/v3-design.md)), e a página declara `color-scheme: only light`. As variáveis em [globals.css](src/app/globals.css) alimentam as classes do Tailwind usadas nos gráficos e no MDX; a tabela abaixo é o registro histórico das duas paletas da v2.

| Variável | Escuro | Claro | Uso |
| --- | --- | --- | --- |
| `--bg-primary` | `#0c0c0c` | `#ffffff` | Página |
| `--bg-secondary` | `#181818` | `#f7f7f7` | Destaque discreto |
| `--bg-tertiary` | `#282828` | `#efefef` | Seleção na busca |
| `--fg-primary` | `#f7f7f7` | `#0c0c0c` | Títulos, links e foco |
| `--fg-secondary` | `#d4d4d4` | `#282828` | Corpo do texto |
| `--fg-muted` | `#a9a9a9` | `#595959` | Contexto |
| `--fg-subtle` | `#999999` | `#656565` | Legendas e datas |
| `--border-default` | `#373737` | `#d4d4d4` | Separação de seções |
| `--border-dotted` | `#515151` | `#a9a9a9` | Linhas internas |
| `--border-strong` | `#595959` | `#777777` | Controles e sublinhados |

Para texto comum, buscar contraste de pelo menos 4,5 para 1. Em controles e gráficos, reforçar estados com forma, posição ou rótulo. Os ícones de estado do Lab aparecem com sua legenda em texto.

| Símbolo | Significado |
| --- | --- |
| `●` | Em produção |
| `◉` | Em piloto |
| `◐` | Em desenvolvimento |
| `○` | Concluído |
| `□` | Arquivado |
| `›` | Comando, seção atual ou título recolhível |
| `→` e `←` | Avanço e retorno entre índices |
| `↗` | Abrir um item ou recurso |
| `↓` e `↑` | Baixar ou voltar ao topo, conforme o rótulo |

## Composição

A largura útil máxima é **1120 px**. A margem lateral varia entre 20 e 72 px, com 15 px nas telas de até 360 px. O espaçamento parte de 4 px. Uma linha contínua de 1 px separa níveis de informação. A linha pontilhada mantém itens de uma coleção visualmente próximos.

- **Home.** Nome e apresentação à esquerda, globo à direita. Abaixo, projetos selecionados ocupam a coluna maior. A coluna menor reúne `agora` e a publicação recente. Em largura intermediária, as duas seções passam para baixo dos projetos. Até 740 px, apresentação e globo se empilham.
- **Lab.** Filtros por grupo e contagem, na mesma ordem narrativa da trajetória (`sip`, `innovatis`, `pesquisa`, `independente` e `colaborações`). Na coluna esquerda de cada etapa, a marca institucional de 22 px alinha-se à primeira linha do título, seguida de função, período e um briefing editorial que apresenta a instituição, o contexto de negócio e a atuação de Vinícius para quem chega sem contexto prévio. A página de um projeto oferece resumo, atribuições, tecnologia, links e métricas antes da leitura aprofundada.
- **Blog.** Artigos e notas têm entradas distintas e datas localizadas. Textos com dois ou mais títulos de segundo nível ganham sumário. A coluna de leitura chega a 755 px. Até 940 px, o sumário fica recolhido acima do texto.
- **Refs.** Busca por título, autor ou assunto, filtro, ordenação e exportação XML do conjunto visível. O link direto para uma referência revela e realça o item.
- **Readme.** Biografia à esquerda. À direita, de cima para baixo: retrato, agora, contato, idiomas e como trabalho (`#workflow`). Mostrar critérios de decisão com exemplos verificáveis. A biografia leva ao classificador no Lab e a seção de trabalho aponta para o artigo sobre agentes e testes. A trajetória lista cada instituição com a marca alinhada ao nome. Abaixo da trajetória ficam a stack e o ano público do GitHub. Em idiomas, o inglês é B2 e o certificado Cambridge fica no cartão logo abaixo da lista. Manter a lista completa das tecnologias em [profile.ts](src/lib/profile.ts).

Os pontos de quebra seguem a largura do conteúdo. Conferir os três idiomas, especialmente nas transições de 740, 780, 850 e 940 px. Os estilos da v3 ficam em [v3.css](src/v3/v3.css); miniaturas e notch em [marks.css](src/app/marks.css) e [notch.css](src/app/notch.css).

## Ilustrações e dados

As [marcas dos projetos](src/components/identity/project-mark.tsx) usam uma área de 96 × 56, traço fino, fundo transparente e `currentColor`. A forma segue o assunto. A rede é o classificador de comentários. As curvas são a simulação eleitoral. O timbr é a ilha do notch do ícone do app, com o olho e as três barras, e não um equalizador. O SAEP são três nuvens irregulares de registros, com pontos soltos ao redor. O TCC usa as observações reais. O mapa interativo do estudo usa a PCA dos 23 subsetores em [pim-dea.json](src/data/pim-dea.json) e as 137 observações anuais em [pim-obs.json](src/data/pim-obs.json), calculadas do painel público com a mesma padronização das médias. A projeção das médias tem de continuar batendo com os 23 pontos publicados. No mapa, os pontos alternam entre as projeções das 137 observações anuais e as 23 médias usadas para formar os clusters. Cada estado usa as coordenadas reais, inclusive para razões maiores que 1. O hover preserva a escolha de vista. Na miniatura, os mesmos pontos alternam entre espalhados e agrupados. Em gráfico de pesquisa, todo ponto é observação real. O [estudo de tópicos](src/components/lab/cluster-study.tsx) usa pontos sintéticos e a figura diz isso. Para consultar valores, usar os gráficos interativos.

A ilustração do Atlântico usa uma projeção ortográfica e uma malha de pontos sobre [Natural Earth Land em escala 1:50 milhões](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/), em [domínio público](https://www.naturalearthdata.com/about/terms-of-use/). Os pontos de [João Pessoa](https://www.geonames.org/3397277/joao-pessoa.html) e [Alicante](https://www.geonames.org/2521978/alicante.html) usam a mesma projeção do mapa. O arco representa a mudança de cidade. Os relógios usam `America/Fortaleza` e `Europe/Madrid`. O horário do dispositivo do visitante só é comparado com eles, sem geolocalização e sem IP, então VPN e proxy não interferem e nada afirma onde a pessoa está. Se o horário coincidir com uma das cidades, o terceiro relógio some: o relógio da cidade ganha o subtítulo `seu horário` (`your time`, `tu hora`) logo abaixo — sem fundo sólido sobre o globo — e o pino recebe um anel pulsante. Se for diferente, aparece o relógio `você` com a linha pontilhada. Os separadores dos relógios e o anel do pino piscam em fase com o cursor da marca, num ciclo de 1,22 s. A faixa de marcas externa tem um brilho que avança de marca em marca (passos de 3°, 60 s por volta), com a mesma espessura e o mesmo comprimento das marcas estáticas, para ficar em harmonia com elas. Os horários se atualizam a cada minuto com a página visível.

### Produtos para clientes

Na capa, um verbo indica o que o leitor pode experimentar. A ação reaparece ao lado da marca em `/now#products`. A figura `#demo` recebe o foco abaixo da navegação fixa. Preservar a ordem do Lab e os nomes dos produtos nos três idiomas.

No **Owner Outreach**, o filtro muda o universo exibido nos dois grupos. O primeiro conta anúncios. A barra proporcional se refere apenas aos imóveis da planilha. A área cheia indica os verificados e a pontilhada mostra os prováveis. As duas partes trazem o total por escrito.

No **Property Onboarding**, as ilustrações e as horas se movem juntas. O leitor pode deixar a limpeza sem registro ou situá-la antes ou depois da sessão de fotos. As opções de horário funcionam com teclado e toque. A legenda explica o efeito da escolha mesmo sem as ilustrações.

### Door Hanger Tracker

O nome do produto se mantém nos três idiomas. A capa usa “porta a porta”, “door to door” e “puerta a puerta”. A pergunta trata da decisão de assumir a distribuição que a empresa terceirizava. Os números da simulação ficam junto ao mapa no artigo, onde o marcador com 2 permite abrir os recibos 03 e 07. As ilustrações substituem as fotos da operação. Cada marcador tem uma área de toque de 44 px e aceita teclado. O filtro inclui a pessoa com zero registros. A busca pelo número do recibo respeita a pessoa selecionada e mantém os totais do dia. O estado `pilot` e a legenda da simulação devem continuar visíveis até que novas evidências justifiquem uma atualização.

### Nota sobre a Selic

A trajetória da UFPB no Readme leva à [nota](src/content/notes/selic.mdx). Ela abre em névoa, volta ao papel na leitura e segue para a nota sobre o estimando. A pesquisa de Manaus e o exercício da Selic são trabalhos distintos. A nota não ocupa uma posição nova no Lab.

O [gráfico](src/components/lab/selic-scores.tsx) e a figura gerada no R usam a mesma tinta da comparação de Manaus. O ponto cheio identifica o menor erro. A escala começa em zero e permanece fixa ao trocar a medida na mesma amostra. Os meses com e sem mudança são recortes conhecidos só depois do resultado. “Decisão no mês” usa a data do anúncio e o início de vigência, apurados depois de gerar as previsões. Uma decisão que mantém os juros também entra no recorte.

Para atualizar, exportar o repositório do estudo com `git archive --prefix=selic/ --format=zip -o selic.zip HEAD`, substituir `public/blog/selic/selic.zip` e extrair `selic/results/predictions.csv` para a mesma pasta do site. O CSV alimenta o gráfico e o download. Com Playwright para Python, `python3 brand/selic.py` gera as três capas de compartilhamento a partir de `results/fit.csv` do ZIP. Conferir os URLs versionados em `src/lib/metadata.ts` ao trocar as capas. Para a edição portátil em português, com o build de produção local e Playwright para Python, executar `python3 scripts/selic-offline.py http://localhost:3000 /tmp/Selic.html`. O exportador usa a página, as fontes licenciadas do pacote e os estados reais do gráfico. Ele recusa um CSV diferente do que acompanha o código.

### Movimento do Atlântico

O [motor de projeção](src/components/identity/orbit.ts) usa os mesmos pontos da imagem estática. O cursor desloca a câmera até 3° na horizontal e 1,9° na vertical. Ao sair, ela volta ao enquadramento original. As legendas permanecem fixas. Um pequeno trecho do anel graduado percorre uma volta em 54 s. A cada 12 s visíveis, uma oscilação de meio grau acompanha uma seta que vai de João Pessoa a Alicante. A passagem termina em quatro segundos. Manter a rolagem nativa e o mapa orientado para o Atlântico.

Passar o cursor, tocar ou ativar cada cidade pelo teclado revela as coordenadas. Esc fecha a seleção. Com movimento reduzido ou falha no carregamento da malha, o mapa usa a imagem estática e preserva a consulta das cidades.

### Desenhos vivos dos projetos

Cada projeto tem um desenho próprio em SVG ([`ProjectMark`](src/components/identity/project-mark.tsx)) e o movimento fica em [`marks.css`](src/app/marks.css). A personalidade vem do assunto: a rede da SIP pulsa e recebe um sinal, as curvas da central de pesquisas respiram como um intervalo de confiança, os subsetores do TCC flutuam em camadas de profundidade, o timbr mostra a ilha do notch e na cena abre como o app, o SAEP junta registros soltos em três nuvens irregulares e os demais traçam o desenho uma vez e passam um sinal por ele.

- **Entrada:** o desenho se traça uma vez, quando entra na tela. Sem JavaScript, ou se a hidratação falhar, aparece inteiro após 2,5 s.
- **Repouso:** laços lentos, só com `transform` e `opacity`, pausados fora da tela e com a aba oculta.
- **Cena:** passar o cursor, focar com o teclado ou tocar dispara uma cena de 2,4 s do começo. O desenho reage, não apenas realça. Enquanto o cursor fica, a cena se repete; ao sair, a volta em curso termina antes de parar, sem salto. O timbr é a exceção: abre e fecha a ilha como o app.
  - Agrupamentos (TCC, SAEP): os grupos explodem e se remontam em sequência.
  - Classificador (SIP): as arestas se ligam coluna a coluna e um sinal atravessa os nós.
  - Previsão eleitoral: as simulações se juntam numa linha e abrem de novo.
  - Demais desenhos: reconstruídos parte a parte; barras crescem nos relatórios, camadas caem na infraestrutura, anúncios e permissões saltam.
- **Cursor:** as camadas deslocam até 3,4 unidades do desenho, as mais próximas mais que as distantes.
- **Diagramas dos textos:** `Flow`, `Compare`, `Delta` e `Diagram` entram em sequência ao serem lidos. `Flow`, `Compare` e `Delta` repetem a sequência no hover. O estudo de tópicos solta e reagrupa os pontos quando o cursor chega. O mapa do TCC não se desfaz sozinho no hover, para não atrapalhar a leitura; usa o botão.
- **Movimento reduzido:** os desenhos ficam estáticos e completos.

### Regenerar as peças

Os arquivos finais estão em `public/`. Para atualizar a arte, executar os geradores em uma pasta temporária com as ferramentas indicadas abaixo. O site funciona sem elas. Executar os comandos a partir de `frontend/`, com o site local disponível para a captura.

```sh
studio="$(mktemp -d)"
cp brand/atlas.mjs brand/share.mjs "$studio/"
(
  cd "$studio" || exit 1
  npm install --no-save d3-geo@3.1.1 topojson-client@3.1.0 world-atlas@2.0.2 sharp@0.35.6 playwright@1.58.2
  npx playwright install chromium
  node atlas.mjs
)
```

Conferir os dois AVIF, a amostra de terra `atlantic-land.bin` e os pontos impressos pelo [gerador do mapa](brand/atlas.mjs). Se mudar a projeção, atualizar também os pontos, a curva e as linhas de chamada em `Atlantic`. Depois de substituir as imagens em `public/` e atualizar o site local, usar o [gerador de compartilhamento](brand/share.mjs).

```sh
(cd "$studio" && node share.mjs http://localhost:3000/)
# Gerar só as três versões da capa de Manaus, com o gráfico SVG do estudo
(cd "$studio" && node share.mjs http://localhost:3000/ tcc-pim)
```

Ao alterar a ordem ou a quantidade de projetos, regenerar todas as capas numeradas. Conferir as 15 capas em formato panorâmico e no recorte quadrado central. Copiar os PNGs de `$studio/public/share/v3/` para `public/share/v3/`. Os artigos e notas usam a capa do projeto associado em `reads`. Ao substituir uma edição publicada, versionar também os URLs em `src/lib/metadata.ts` para renovar o cache.

## Interação e movimento

| Interação | Comportamento |
| --- | --- |
| Entrada | O arco aparece uma vez em 800 ms. |
| Cursor da marca | O `_` de `›v1_` pisca sem parar: ciclo de 1,22 s em passos secos (`step-end`), metade visível. É o ritmo da primeira versão, escolhido depois de testar outros; não limitar as repetições nem mudar o tempo. Com movimento reduzido, fica fixo. |
| Seções | Botão com `aria-expanded` e `aria-controls`. Indicador em 170 ms e abertura em 220 ms. Conteúdo fechado recebe `inert`. |
| Idioma | `pt / en / es` no desktop e o idioma atual com seletor nativo em telas estreitas. A troca de idioma embaralha e decodifica o texto anterior para o novo em 900 ms (curva cúbica *ease-out*), preservando espaços e pontuação, em títulos, descrições, trajetória e listagens. O texto final fica sempre acessível via `sr-only` e a animação é desativada com `prefers-reduced-motion`. |
| Busca geral | Lupa, ⌘ K ou Ctrl K. Setas percorrem resultados, Enter abre, Esc fecha e devolve o foco. A busca ignora diferenças de acentuação e caixa. |
| Leitura | O sumário acompanha a posição de leitura e os títulos podem ser compartilhados como âncoras. |
| Gráficos | A lista de subsetores complementa o apontamento no gráfico. As séries temporais aceitam as setas do teclado. |

Respeitar `prefers-reduced-motion`. Preservar foco visível, link para saltar a navegação e ordem de leitura. Toda informação essencial deve continuar disponível no toque, no teclado e sem movimento.

## Manutenção editorial

- A URL determina o idioma. Inglês é o padrão universal e usa a raiz. Português usa `/pt-BR` e espanhol da Espanha usa `/es`. A única exceção é a primeira visita a um endereço sem prefixo: o país da pessoa escolhe o idioma (lusófonos → `/pt-BR`, Espanha e América Latina hispânica → `/es`, o resto → inglês), uma vez por navegador, guardada no cookie `v1-lang`. Robôs e prévias de link nunca são redirecionados. Regras completas no [README](../README.md#idioma). A chave `v1-locale` registra a escolha local. A troca preserva a página, a consulta e a seção equivalente quando disponível.
- Siglas por extenso na primeira menção (SAEP, SIP, UFPB). No TCC, sempre "cluster" e "clusterização por k-means", nunca "grupo".
- Ao trocar uma imagem de prévia, atualizar a `SHARE_VERSION` dos projetos ou a versão da nota da Selic em [metadata.ts](src/lib/metadata.ts). A medição de visitas e leituras está em [site-analytics.tsx](src/components/site-analytics.tsx); para não contar as próprias visitas, abrir `?owner=on` em cada navegador.
- As mensagens vivem em [pt-BR.json](src/locales/pt-BR.json), [en.json](src/locales/en.json) e [es.json](src/locales/es.json). Manter a ordem das seções nos três arquivos MDX para preservar a posição na troca de idioma. Os dados de perfil que aparecem em mais de um lugar vêm de [profile.ts](src/lib/profile.ts).
- Ao selecionar um projeto para a home, revisar o título curto e a métrica nos três idiomas. Guardar o valor numérico com o projeto, na abertura do MDX.
- SIP: o time sustenta 9 grandes campanhas políticas no Brasil. Relatórios e rondas chegam a 9 equipes de candidatos, não a “pessoas”.
- Innovatis: na bio, contar como Vinícius entrou como primeiro cientista de dados, formou a equipe com o aumento da demanda e assumiu a liderança técnica. Na trajetória e no Lab, manter a progressão de cientista de dados a tech lead. Apresentar a consultoria e o setor de dados antes do SAEP. O link da trajetória abre o grupo no Lab (`/lab#lab-innovatis`), não o projeto isolado.
- CINEP: companhia estadual vinculada à secretaria de desenvolvimento econômico, que administra o fundo industrial e os distritos. O cargo é estágio como economista. O nome abre a apresentação oficial. Não citar o número da lei na interface.
- Inglês: B2, Cambridge English First. O cartão em idiomas mostra miniatura, emissor, data e código, e abre [cambridge-fce-b2.webp](public/cambridge-fce-b2.webp). A miniatura fica em tons de cinza e ganha cor no hover.
- Trajetória: cada instituição tem marca em `public/marks/`. Ao trocar um arquivo, recentrar o desenho no quadrado. A marca de 22 px fica no centro da primeira linha de 24 px. Definir a fonte no h3 para que links e nomes simples mantenham o mesmo eixo. Data e marcador compartilham esse eixo no desktop e ficam juntos acima do nome no celular.
- Preservar a mesma ordem dos títulos nas traduções MDX para que os links de capítulos continuem correspondentes. Usar `Callout`, `Diagram`, `Flow`, `Compare` e `Delta` para notas e figuras. O sumário usa os próprios títulos gerados na compilação. Declarar a linguagem de cada bloco de código para exibir a sintaxe em tons de cinza e a opção de copiar.
- A busca e o mapa do site listam somente páginas públicas. As referências têm identificadores permanentes e URLs próprias na biblioteca. Rascunhos e propostas comerciais ficam fora desses índices.

Antes de publicar, rodar `bun run lint`, `bun test`, `bun run build` e `./node_modules/.bin/tsc --noEmit`. Conferir telas pequenas (320 e 390 px, Chromium e WebKit: nada rola para o lado, alvos de toque com pelo menos 36 px, nenhum texto abaixo de 11 px), navegação pelo teclado, histórico nos três idiomas, filtros, artigos, gráficos, RSS, prévias de link e acessibilidade. Após publicar, repetir os fluxos críticos no domínio público.

### Notch do timbr

A miniatura mostra o ícone em repouso e, no hover, foco ou toque, abre como o app: a mesma forma cresce, o olho e as barras vão para as asas e os faders aparecem. A página do projeto traz um estudo interativo ([timbr-notch.tsx](src/components/lab/timbr-notch.tsx), [notch.css](src/app/notch.css)) com os cinco estados e os tempos do design system do timbr: pop imediato, espiada após 150 ms, abertura com mola de 420 ms e fechamento sem rebote. A ilha é preto puro nos dois temas. O estudo não toca áudio e precisa dizer isso.

### Comparação e auditoria de Manaus

A capa compara a eficiência de escala do Eletroeletrônico e do Têxtil com os seis anos recalculados. Em `pim-verified.json` o Eletroeletrônico tem 17,64% em 2020 e média de 14,5%. O comparador permite consultar também o arquivo (`pim-scores.json`), com uma lacuna em 2020 e média de 13,8%. A versão acompanha o link ao painel. As médias sempre excluem ausências por indicador. Os nomes do painel em português são as chaves dos dados nos três idiomas.

Confira os três idiomas em 320 × 568 e 844 × 390. Em paisagem, a gravura precisa de 320 px ou da largura da coluna inteira se ela for menor. Os seis anos devem ficar separados. Selecione 2020 por toque e pelas setas do teclado. A capa mostra 17,6% e 100,0%. No comparador, confira 2020 em ambas as versões. Letras e marcadores distinguem as séries mesmo sem cor.

A pergunta da capa é sobre a eficiência relativa dos 23 subsetores do Polo Industrial de Manaus. O estudo compara faturamento e emprego dados o investimento e a restituição de ICMS. O primeiro capítulo (`#eficiencia`) identifica a referência de cada escore. Para conferir o exemplo do Ótico, selecionar “Hiato tecnológico” no [comparador](src/components/lab/pim-comparison.tsx) em `#comparar`. Na média de 2018 a 2023, o escore é 1 no cluster e 0,383 diante do polo. Em 2023, o segundo valor é 0,371. Manter a distinção entre o ano e a média nas três traduções.

A capa dá acesso ao debate sobre a política pública em `#debate` e à trajetória da pesquisa em `#trajetoria`. Antes dos seis capítulos, a abertura confronta os argumentos a favor e contra os incentivos e distingue o impacto da política da eficiência relativa das indústrias. “Painel de dados” e “Apresentação” abrem o site da pesquisa. O experimento em `#revisoes` fixa os quatro valores de Couros em 2023 e alterna duas edições de 2024. Trocar só o ICMS de Diversos aciona uma simulação e deixa de preservar o total de ICMS. Ao mudar de edição a simulação é desfeita. As tabelas `pim-revisions.json` e `pim-trial.json` guardam separadamente as edições e as simulações. A versão impressa e a leitura sem JavaScript mostram os quatro resultados em tabela.

O gráfico de pares (`PimGap`) mostra, na mesma escala de 0 a 1, o TGR no cluster do estudo e a média entre as 15.504 escolhas de cinco pares para cada subsetor. Os seis registros de `pim-peers.json` vêm de `pos_artigo/resultados/colegas.csv`, via `scripts/pim-scores.mjs`. Os números ficam em texto na tabela mesmo sem a representação gráfica.

Gere todas as séries a partir de uma mesma revisão do [repositório da pesquisa](https://github.com/v1nometrics/tcc-pim-resultados/tree/projeto-dedicado-tcc). A partir de `frontend/`, use o ambiente Python do projeto de pesquisa. A ordem importa. Para atualizar os arquivos depois de conferir as fontes, omita `--check` nas duas primeiras linhas.

```sh
node scripts/pim-scores.mjs ../../tcc-pim-resultados/docs/painel.json --check
python scripts/pim-profiles.py ../../tcc-pim-resultados/data/processed/painel_com_cluster.csv --check
bun test
```

Os 23 perfis e as 137 projeções por ano vêm de `data/processed/painel_com_cluster.csv`. O ajuste do PCA e a padronização usam as 23 médias. Projete cada observação anual com o mesmo ajuste e só então arredonde os valores para exibição. O mapa mostra o ano selecionado na vista anual e o período disponível na vista de médias.

A decomposição por período vem de `pos_artigo/resultados/tabela4.csv`, do recálculo. O gráfico que compara o TCC com o artigo preserva as duas versões históricas. Esse gráfico é compartilhado pelo estudo e pela nota de econometria. Ao revisar os valores em `pim-audit.tsx`, conferir a [auditoria das transições](https://github.com/v1nometrics/tcc-pim-resultados/blob/3a9fbed4869b816ed3aece2da73d8eb1837ba3cc/verificacao/transicoes.md) e os textos nos três idiomas. A linha vertical representa M = 1.

O TCC usa `layout: "study"` no frontmatter. Em vez da coluna de leitura com sumário, cada capítulo (`Chapter`) abre com uma pergunta e responde em uma frase (`Lede`). O texto fica à esquerda e o gráfico à direita (`Split`, `Side`, `Visual`). Cada capítulo termina com as páginas do TCC e do artigo (`Sources`). A metodologia completa fica recolhida em `Method`, no capítulo final. Os componentes estão em [pim-study.tsx](src/components/lab/pim-study.tsx). Não usar a classe `group` do Tailwind nos gráficos. Ela colide com `.group` da faixa de projetos da v3.

O estudo e o [painel de dados](https://v1nometrics.github.io/tcc-pim-resultados/) têm papéis distintos. O estudo, em três idiomas, explica os resultados com perguntas, gráficos explicativos, auditoria, conclusão e método. O painel, em português, guarda os números: consulta por indicador, subsetor e ano, CSV, apresentação, PDF e reprodução. Não repetir no estudo a consulta de dados do painel, nem a narrativa no painel. `PimPanel` abre o painel na seleção certa. No painel, cada indicador aponta para o capítulo do estudo que o interpreta (`#eficiencia`, `#perfis`, `#produtividade` e `#dados`). O parâmetro `lang=en` ou `lang=es` mantém o idioma do estudo ao voltar do painel, dos slides ou da [nota de pesquisa](https://v1nometrics.github.io/tcc-pim-resultados/revisoes.html), cujo link principal de retorno leva a `#revisoes`. Na nota há atalhos de cada experimento para seu capítulo. Por exemplo, `#grupos` volta a `#perfis`, `#rateio` a `#dados` e `#extensao` a `#produtividade`. Os links de estudo e os de consulta preservam o idioma com `researchUrl` e `pesquisa-nav.js`. Ao renomear um desses ids, atualizar `chapter` em `docs/app.js` do repositório do TCC.
