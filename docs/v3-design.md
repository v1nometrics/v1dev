# v3 · edições

Design system e arquitetura editorial de `v1torres.dev`, integrados diretamente no Next.js em três idiomas (`en` em `/`, `pt-BR` em `/pt-BR`, `es` em `/es`).

## a história

"a economia me ensinou / a perguntar como as coisas funcionam. / a curiosidade fez o resto." A frase abre a home, presa na tela enquanto as palavras acendem com a rolagem, e é o fio de tudo. São quinze trabalhos, de joão pessoa a alicante, sempre contados do mesmo jeito: **a pergunta, o trabalho e o critério**.

A ordem editorial, os tons, as ligações laterais e os caminhos moram em `frontend/src/v3/story.ts`; os textos localizados em `frontend/src/v3/copy/{pt,en,es}.ts`. Para mudar a história, muda-se só essa camada.

| área | trabalhos, na ordem | por que vem aqui |
|---|---|---|
| sip | monitoramento, comentários, pesquisas, relatórios | o trabalho atual, da coleta à entrega |
| innovatis | emendas (saep), rotas, acesso, nuvem | a formação da equipe de dados e a infraestrutura |
| pesquisa | manaus | a análise de eficiência relativa no polo industrial, de 2018 a 2023, e a extensão até 2025 |
| independente | timbr, prospecção, onboarding, porta a porta | produtos próprios e trabalho para duas empresas nos EUA, ambas anônimas |
| colaborações | trecho, rasc | ferramentas criadas por outras pessoas |

## leitura dos capítulos da home

Até 820 px de largura, pergunta, trabalho e critério ocupam linhas próprias e permanecem legíveis juntos. As setas pousam no começo do capítulo. Em telas maiores, o destaque do trabalho entra após 44% do percurso fixado e o critério após 78%. A arte começa a se formar durante a aproximação. Com movimento reduzido ou menos de 580 px de altura, a leitura segue o fluxo normal.

## os caminhos

- **uma ordem só**: a fileira de miniaturas, os capítulos, o lab, o índice e as setas seguem o roteiro.
- **quinze trabalhos iguais**: todos têm imagem própria, miniatura no verso, pergunta na capa, critério e ligações no fim.
- **um par de setas**, sempre no mesmo lugar do cabeçalho e também no teclado (← →). Na home, passa pelas nove paradas; num trabalho, segue os quinze e termina em agora; num texto, segue os textos e termina em refs; nas páginas, segue o menu.
- **nenhum fim de linha**: toda página termina com uma frase que explica por que a próxima vem agora. Esse convite e a seta → levam ao mesmo lugar.
- **ligações com motivo**: cada trabalho aponta para textos e trabalhos relacionados e diz qual é a relação. A trajetória no readme leva aos trabalhos de cada lugar; cada texto leva ao trabalho de onde saiu. `/lab#innovatis`, `/lab#sip` etc. abrem o lab já filtrado na área.

## trajetória e conteúdo

- **readme**: a linha do tempo completa, com logo, papel e descrição de cada lugar; no alto dela há um quadro horizontal em oito faixas, um lugar por linha, mostrando o que rodou em paralelo. Também estão aqui os quatro parágrafos de apresentação, contato com whatsapp, stack agrupada por categoria, github, idiomas e certificado Cambridge B2.
- **datas exatas**: definidas em `frontend/src/lib/dates.ts` e compartilhadas por `profile.ts`, `lab-shared.ts` e o quadro horizontal do readme (UFPB mar 2021 – mar 2026; Infocus 2021 – out 2021; Nacional Media out 2021 – fev 2023; Independente fev 2023 – hoje; Cinep fev 2024 – fev 2025; Innovatis fev 2025 – jan 2026; SIP jan 2026 – hoje; Universidad de Alicante set 2026 – set 2027).
- **lab**: resumo, número principal, situação, período e stack de cada trabalho; logo e história de cada lugar.
- **cabeçalhos**: na capa de cada trabalho e em cada capítulo da home, a marca da organização (18 px) vem antes do nome da área. Nos tons escuros, inverte para branco.
- **home**: projetos selecionados com número, situação e origem. **blog**: tempo de leitura real do MDX. **refs**: exportar xml, busca, ordenação e filtros. **rodapé**: código-fonte, relógios ao vivo e rss.

## agora (`/now`)

As quatro frases vêm de `nowItems` em `frontend/src/lib/profile.ts` (mestrado, time da SIP, três produtos para duas empresas nos EUA, timbr) e aparecem também no boletim da home, cada uma com sua marca centrada na mesma moldura. O link do boletim leva a `/now#products`. Ali cada marca vem com o nome do produto e uma ação que abre a demonstração em `#demo`. A home também destaca o total de imóveis verificados do Owner Outreach. Os relógios ao vivo ficam só no rodapé. Os módulos do mestrado, os sistemas da SIP em produção, a ficha do timbr e os textos recentes acompanham os três idiomas. `/agora`, `/pt-BR/agora` e `/es/ahora` redirecionam permanentemente para `/now`.

## a forma

Cada trabalho é uma edição, com uma palavra, uma cor e uma imagem. A influência é a edição independente: capas sem explicação, muito papel em branco e dados impressos como arte.

- **doze colunas** em todas as páginas: trilho nas três primeiras, conteúdo a partir da quarta.
- **Geist** para ler, **Geist Mono** para informar.
- **movimento** só quando explica: a imagem do capítulo se forma com a rolagem; a miniatura reage por mola ao ponteiro; os relógios e o cursor `›v1_` do cabeçalho respeitam `prefers-reduced-motion`.

## roteiro de cor

Não existe tema claro ou escuro. A cor faz parte da leitura, é decidida pela direção de arte e é igual para todo mundo, em qualquer aparelho ou horário. A página declara `color-scheme: only light` e não reage a `prefers-color-scheme: dark`.

| tom | significado | telas |
|---|---|---|
| papel `#eeede6` | onde se lê | início, readme, abertura do lab, todo texto corrido |
| titânio `#c5c8ca` | santana inteligência política | comentários, pesquisas, monitoramento, relatórios |
| sálvia `#b5bfae` | innovatis | emendas (saep), rotas, acesso, nuvem |
| névoa `#adbfcd` | pesquisa e escrita | manaus, blog, abertura dos textos |
| grafite `#19191b` | trabalho independente | timbr, prospecção, onboarding, porta a porta |
| areia `#d9d6ca` | o que é de outras pessoas | trecho, rasc, refs |
| atlântico `#132c51` | onde estou | agora, contato |

Em cada projeto, a capa e a ficha têm a cor do trabalho; o texto volta ao papel; a chamada final já traz a cor do próximo. A cor de cada área e de cada página é definida em `frontend/src/v3/story.ts`; os tokens, em `frontend/src/v3/v3.css`.

## o que cada imagem mostra

Feitas com dados ou números reais:

- **atlântico**: globo em tinta pontilhada sobre papel, no estilo das miniaturas; mesmos pontos de terra (`public/atlantic-land.bin`); joão pessoa e alicante nas coordenadas reais, com país ao lado.
- **manaus** mostra na home a eficiência técnica relativa dos 23 subsetores (DEA, VRS, média de 2018 a 2023). A linha tracejada marca a média de 81,7% e cinco subsetores atingem a fronteira nos seis anos. As cores indicam os clusters do k-means. Na capa do estudo, o gráfico compara a eficiência de escala do Eletroeletrônico e do Têxtil, dois desses cinco subsetores.
- **comentários**: 1.000 pontos, 23 em destaque (2,3%). A posição é decorativa.
- **relatórios**: 679 folhas, uma por relatório ou ronda entregue. No corpo, `ReportSnapshots` simula três perfis com o mesmo saldo semanal e trajetórias diferentes. Os dados do exercício são fictícios. Toque, clique ou use as setas com foco no gráfico para comparar dias.

Desenhos da ideia, com dados inventados:

- **saep**: textos que se agrupam por sentido; a busca liga os mais próximos do ponteiro.
- **rotas**: o território só acende onde alguém passou. O trajeto é calculado de verdade, sobre pontos fictícios.
- **acesso**: pessoas por sistemas; o ponteiro responde "quem pode ver isso?".
- **nuvem**: redes dentro de redes, com uma porta em cada camada.
- **monitoramento** (arte `coleta`): simulação da recuperação por fila em 4,6 s. Três fluxos retomam o trabalho e preenchem as lacunas enquanto os demais continuam. Uma coluna de círculos vazios indica a pendência que restou. As quantidades do desenho são ilustrativas.
- **pesquisas**: o passado em pontos, hoje em uma linha e o futuro em muitos caminhos. Não representa candidato nem pesquisa real.
- **timbr**: três ondas; só a do meio aumenta.
- **onboarding** (arte `anuncios`) · Property Onboarding. As janelas acendem conforme a casa fica pronta. No exemplo, o leitor muda o horário da limpeza e confere a sequência das visitas.
- **prospecção** (arte `leads`) · Owner Outreach. Cada ponto é um anúncio. Os anéis percorrem os lotes vizinhos e um traço leva o imóvel à planilha. O filtro por nota atualiza as contagens de anúncios e de imóveis. Cada grupo tem sua unidade e seu horário de apuração.
- **porta a porta** (`door-hanger-tracker`) · Door Hanger Tracker. A pergunta da capa trata da decisão de assumir a distribuição com a própria equipe. O mapa impresso no anúncio pendurado na porta antecipa a demonstração. O leitor pode abrir as fotos ilustradas, combinar o número do recibo com o filtro por pessoa e testar o reenvio em `DoorHangerMap`. Reservar as contagens do ensaio para a demonstração.
- **trecho**: uma página lida linha a linha; cinco colunas, uma por rede.
- **rasc**: a fala vira escrita.

## arquivos principais

- `frontend/src/lib/dates.ts`: datas mensais da trajetória e formatação localizada.
- `frontend/src/lib/profile.ts`: apresentação, trajetória, stack, idiomas, certificado e "agora" nos 3 idiomas.
- `frontend/src/v3/story.ts`: roteiro, ordem dos 15 trabalhos, tons e ligações laterais.
- `frontend/src/v3/copy/{pt,en,es}.ts`: textos editoriais da v3 nos três idiomas.
- `frontend/src/v3/v3.css`: sistema visual completo (grid de 12 colunas, tons, perfil, agora, física das miniaturas, MDX).
- `frontend/src/v3/client/painters.ts`: as 15 imagens vivas em `<canvas>`.
- `frontend/src/v3/client/marks.ts`: resposta por mola das miniaturas `.project-mark`.
- `frontend/src/v3/components/{v3-shell,living-print,pieces,reading-section}.tsx`: casca, navegação, busca ⌘K, troca de idioma e leitura.
- `frontend/src/v3/pages/{home,readme,lab,work,blog,post,refs,now}-page.tsx`: todas as páginas em Next.js App Router.

## idioma, medição e prévias

O idioma da primeira visita vem do país (`frontend/src/proxy.ts`), a medição de visitas e leituras de `frontend/src/components/site-analytics.tsx`, e as prévias de link de `public/share/v3/` com a versão em `frontend/src/lib/metadata.ts`. As regras estão no [README](../README.md).

## palavras

- **siglas** aparecem por extenso na primeira menção: saep (sistema de análises de emendas parlamentares), sip (santana inteligência política), ufpb (universidade federal da paraíba).
- **clusters**: no TCC é sempre "cluster" e "clusterização por k-means", um modelo de aprendizado de máquina não supervisionado. Nunca "grupo".
- **clientes nos EUA** · Uma gestora de imóveis e uma empresa de lavagem sob pressão. Manter as duas anônimas e separadas. Não incluir nomes de clientes, links de operação, fotos de campo ou coordenadas. Identificar o piloto e distinguir os ensaios simulados do uso em rota real.
