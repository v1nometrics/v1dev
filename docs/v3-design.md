# v3 · edições

Design system e arquitetura editorial de `v1torres.dev`, integrados diretamente no Next.js em três idiomas (`en` em `/`, `pt-BR` em `/pt-BR`, `es` em `/es`).

## a história

"a economia me ensinou a perguntar o que uma comparação de fato mede." A frase já estava no readme do site e virou o fio de tudo. São treze trabalhos, de joão pessoa a alicante, sempre contados do mesmo jeito: **a pergunta, o trabalho e o critério**.

A ordem editorial, os tons, as ligações laterais e os caminhos moram em `frontend/src/v3/story.ts`; os textos localizados em `frontend/src/v3/copy/{pt,en,es}.ts`. Para mudar a história, muda-se só essa camada.

| área | trabalhos, na ordem | por que vem aqui |
|---|---|---|
| pesquisa | manaus | a primeira pergunta veio do curso de economia |
| innovatis | saep, rotas, acesso, nuvem | a comparação passa a ser entre textos, todo dia |
| sip | coleta, comentários, pesquisas, relatórios | o caminho do dado: coletar, entender, projetar, entregar |
| independente | timbr, anúncios | a mesma regra, por conta própria |
| colaborações | trecho, rasc | ferramentas criadas por outras pessoas |

## os caminhos

- **uma ordem só**: a fileira de miniaturas, os capítulos, o lab, o índice e as setas seguem o roteiro.
- **treze trabalhos iguais**: todos têm imagem própria, miniatura no verso, pergunta na capa, critério e ligações no fim.
- **um par de setas**, sempre no mesmo lugar do cabeçalho e também no teclado (← →). Na home, passa pelas nove paradas; num trabalho, segue os treze e termina em agora; num texto, segue os textos e termina em refs; nas páginas, segue o menu.
- **nenhum fim de linha**: toda página termina com uma frase que explica por que a próxima vem agora. Esse convite e a seta → levam ao mesmo lugar.
- **ligações com motivo**: cada trabalho aponta para textos e trabalhos relacionados e diz qual é a relação. A trajetória no readme leva aos trabalhos de cada lugar; cada texto leva ao trabalho de onde saiu. `/lab#innovatis`, `/lab#sip` etc. abrem o lab já filtrado na área.

## trajetória e conteúdo

- **readme**: a linha do tempo completa, com logo, papel e descrição de cada lugar; no alto dela há um quadro horizontal em oito faixas, um lugar por linha, mostrando o que rodou em paralelo. Também estão aqui os quatro parágrafos de apresentação, contato com whatsapp, stack ligada aos trabalhos, github, idiomas e certificado Cambridge B2.
- **datas exatas**: definidas em `frontend/src/lib/dates.ts` e compartilhadas por `profile.ts`, `lab-shared.ts` e o quadro horizontal do readme (UFPB mar 2021 – mar 2026; Infocus 2021 – out 2021; Nacional Media out 2021 – fev 2023; Independente fev 2023 – hoje; Cinep fev 2024 – fev 2025; Innovatis fev 2025 – jan 2026; SIP jan 2026 – hoje; Universidad de Alicante set 2026 – set 2027).
- **lab**: resumo, número principal, situação, período e stack de cada trabalho; logo e história de cada lugar.
- **home**: projetos selecionados com número, situação e origem. **blog**: tempo de leitura real do MDX. **refs**: exportar xml, busca, ordenação e filtros. **rodapé**: código-fonte, relógios ao vivo e rss.

## agora (`/now`)

As três frases vêm de `frontend/src/lib/profile.ts`. Os horários e a luz real do dia são calculados para Alicante e João Pessoa no instante da visita. Os módulos do mestrado, os sistemas da SIP em produção, a ficha do timbr e os textos recentes acompanham os três idiomas. `/agora`, `/pt-BR/agora` e `/es/ahora` redirecionam permanentemente para `/now`.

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
| titânio `#c5c8ca` | santana inteligência política | comentários, pesquisas, coleta, relatórios |
| sálvia `#b5bfae` | innovatis | saep, rotas, acesso, nuvem |
| névoa `#adbfcd` | pesquisa e escrita | manaus, blog, abertura dos textos |
| grafite `#19191b` | trabalho independente | timbr, anúncios |
| areia `#d9d6ca` | o que é de outras pessoas | trecho, rasc, refs |
| atlântico `#132c51` | onde estou | agora, contato |

Em cada projeto, a capa e a ficha têm a cor do trabalho; o texto volta ao papel; a chamada final já traz a cor do próximo. A cor de cada área e de cada página é definida em `frontend/src/v3/story.ts`; os tokens, em `frontend/src/v3/v3.css`.

## o que cada imagem mostra

Feitas com dados ou números reais:

- **atlântico**: mesma projeção e mesmos pontos de terra (`public/atlantic-land.bin`); as duas cidades estão nas coordenadas reais.
- **manaus**: as 137 observações do tcc (`src/data/pim-obs.json`) no plano dos componentes principais. A escala vertical foi comprimida para separar as trajetórias; os gráficos exatos estão dentro da pesquisa.
- **comentários**: 1.000 pontos, 23 em destaque (2,3%). A posição é decorativa.
- **relatórios**: 679 folhas, uma por relatório ou ronda entregue.

Desenhos da ideia, com dados inventados:

- **saep**: textos que se agrupam por sentido; a busca liga os mais próximos do ponteiro.
- **rotas**: o território só acende onde alguém passou. O trajeto é calculado de verdade, sobre pontos fictícios.
- **acesso**: pessoas por sistemas; o ponteiro responde "quem pode ver isso?".
- **nuvem**: redes dentro de redes, com uma porta em cada camada.
- **coleta**: os círculos vazios são o que existe na plataforma e não veio.
- **pesquisas**: o passado em pontos, hoje em uma linha e o futuro em muitos caminhos. Não representa candidato nem pesquisa real.
- **timbr**: três ondas; só a do meio aumenta.
- **anúncios**: as janelas acendem quando a casa fica pronta; as casas pontilhadas esperam uma pessoa.
- **trecho**: uma página lida linha a linha; cinco colunas, uma por rede.
- **rasc**: a fala vira escrita.

## arquivos principais

- `frontend/src/lib/dates.ts`: datas mensais da trajetória e formatação localizada.
- `frontend/src/lib/profile.ts`: apresentação, trajetória, stack, idiomas, certificado e "agora" nos 3 idiomas.
- `frontend/src/v3/story.ts`: roteiro, ordem dos 13 trabalhos, tons e ligações laterais.
- `frontend/src/v3/copy/{pt,en,es}.ts`: textos editoriais da v3 nos três idiomas.
- `frontend/src/v3/v3.css`: sistema visual completo (grid de 12 colunas, tons, perfil, agora, física das miniaturas, MDX).
- `frontend/src/v3/client/painters.ts`: as 14 imagens vivas em `<canvas>`.
- `frontend/src/v3/client/marks.ts`: resposta por mola das miniaturas `.project-mark`.
- `frontend/src/v3/components/{v3-shell,living-print,pieces,reading-section}.tsx`: casca, navegação, busca ⌘K, troca de idioma e leitura.
- `frontend/src/v3/pages/{home,readme,lab,work,blog,post,refs,now}-page.tsx`: todas as páginas em Next.js App Router.
