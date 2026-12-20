# v3 · edições

Protótipo completo do portfólio em um único arquivo: abra `index.html`, funciona sem internet. É em português e não altera o site publicado.

## a história

"a economia me ensinou a perguntar o que uma comparação de fato mede." A frase já estava no readme do site e virou o fio de tudo. São treze trabalhos, de joão pessoa a alicante, sempre contados do mesmo jeito: **a pergunta, o trabalho e o critério**.

O roteiro inteiro mora em `roteiro.js`: ordem, perguntas, critérios, o motivo de cada passagem e as ligações laterais. Para mudar a história, muda-se só esse arquivo.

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
- **ligações com motivo**: cada trabalho aponta para textos e trabalhos relacionados e diz qual é a relação. A trajetória no readme leva aos trabalhos de cada lugar; cada texto leva ao trabalho de onde saiu. `#lab/innovatis`, `#lab/sip` etc. abrem o lab na área.

## o que veio da v2

- **readme**: a linha do tempo completa, com logo, papel e descrição de cada lugar; no alto dela há um quadro horizontal, um lugar por linha, que mostra o que aconteceu ao mesmo tempo. Também estão aqui os quatro parágrafos de apresentação, contato com whatsapp, stack, github, idiomas e certificado.
- **lab**: resumo, número principal, situação, período e stack de cada trabalho; logo e história de cada lugar.
- **home**: projetos selecionados com número, situação e origem. **blog**: mesmo tempo de leitura do site. **refs**: exportar xml. **rodapé**: código-fonte e rss.

Os meses de cada período estão em `dates`, no começo de `perfil.js`. O site publicado só registra anos; ao integrar, leve os meses para `lib/profile.ts`. A passagem da infocus para a nacional media em 2021 não tem mês e aparece esmaecida.

## agora

As três frases vêm de `lib/profile.ts`. Os horários e a luz do dia são calculados para alicante e joão pessoa no momento da visita. Os módulos, números e sistemas vêm dos textos já publicados. Ao trocar a edição, revise `agora.js` junto.

## a forma

Cada trabalho é uma edição, com uma palavra, uma cor e uma imagem. A influência é a edição independente: capas sem explicação, muito papel em branco e dados impressos como arte. Não há nomes, imagens ou códigos de outras obras.

- **doze colunas** em todas as páginas: trilho nas três primeiras, conteúdo a partir da quarta.
- **Geist** para ler, **Geist Mono** para informar.
- **movimento** só quando explica: a imagem do capítulo se forma com a rolagem; a miniatura vira a capa ao abrir; com as setas, a moldura fica parada e a imagem troca dentro dela. Com movimento reduzido, tudo aparece no estado final.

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

Em cada projeto, a capa e a ficha têm a cor do trabalho; o texto volta ao papel; a chamada final já traz a cor do próximo. A cor de cada área e de cada página é definida em `roteiro.js`; os valores, em `v3.css`.

## o que cada imagem mostra

Feitas com dados ou números reais:

- **atlântico**: mesma projeção e mesmos pontos de terra do globo publicado; as duas cidades estão nas coordenadas reais.
- **manaus**: as 137 observações do tcc no plano dos componentes principais. A escala vertical foi comprimida para separar as trajetórias; os gráficos exatos estão dentro da pesquisa.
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

## arquivos

- `roteiro.js`: a história e os caminhos.
- `miniaturas.js`, `miniaturas.css`: como as miniaturas reagem ao ponteiro.
- `perfil.js`, `perfil.css`: o readme (textos, linha do tempo, anos em paralelo, stack ligada aos trabalhos), os projetos selecionados da home, as legendas das capas e as ligações da biblioteca.
- `agora.js`, `agora.css`: as duas cidades no mesmo instante e o que ocupa o mês.
- `modelo.html`, `v3.css`, `artes.js`, `v3.js`: estrutura, estilo, imagens e comportamento.
- `dados.json`, `leituras.json`, `marcas.svg`, `estudos.*`: conteúdo extraído do site publicado.
- `python3 gerar.py` monta o `index.html`.

Para atualizar o conteúdo, a partir de um checkout do site com dependências e build:

```
cd FRONTEND && bun CAMINHO/prototipo/dados.ts > CAMINHO/prototipo/dados.json
uv run --with beautifulsoup4 python extrair.py FRONTEND/.next/server/app/pt-BR
```
