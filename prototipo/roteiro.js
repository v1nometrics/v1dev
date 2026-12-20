// O roteiro: a história, a ordem e o motivo de cada passagem. Para mudar o caminho, mude só este arquivo.
//
// A história: a economia me ensinou a perguntar o que uma comparação de fato mede.
// Por isso todo trabalho é contado do mesmo jeito: a pergunta, o trabalho e o critério.
// Perguntas e regras foram tiradas dos textos publicados de cada projeto.

// Cada área é um capítulo e uma cor. A ordem é a mesma na home, no lab, nas setas, no índice e na fileira de miniaturas.
// intro: a frase que abre o capítulo na home. lead: o trabalho que conta a área.
const areas=[
 {key:'academico',name:'pesquisa',at:'na pesquisa',tone:'nevoa',lead:'tcc-pim',intro:'no fim da graduação na ufpb, estudei o polo industrial de manaus.'},
 {key:'innovatis',name:'innovatis',at:'na innovatis',tone:'salvia',lead:'saep',intro:'na innovatis, comecei como primeiro cientista de dados e formei a equipe.'},
 {key:'sip',name:'sip',at:'na sip',tone:'titanio',lead:'sip-stance',intro:'na sip, lidero a equipe que acompanha pesquisas e a reação do público nas redes.'},
 {key:'independente',name:'independente',at:'por conta própria',tone:'grafite',lead:'timbr',intro:'entre um projeto e outro, escrevo software para o mac que uso todo dia.'},
 {key:'colaboracao',name:'colaborações',at:'com colegas',tone:'areia',lead:'trecho-coletor',intro:'o trecho e o rasc são do rafael torres. aqui conto o que fiz em cada um.'}
]
const screens={inicio:'papel',readme:'papel',lab:'papel',blog:'nevoa',refs:'areia',agora:'atlantico'}

// word: o nome falado. ask: a pergunta. rule: o critério. then: por que o próximo vem agora. near: ligações laterais.
const trail=[
 {slug:'tcc-pim',word:'manaus',
  ask:'quais subsetores convertem melhor incentivo e investimento em faturamento e emprego?',
  rule:'a comparação é entre os próprios subsetores. ela não prova causa, e o trabalho diz isso.',
  then:'na innovatis, comecei como primeiro cientista de dados e formei a equipe.',
  near:[['econometria-modelo','a nota sobre escrever a equação antes do código']]},
 {slug:'saep',word:'saep',
  ask:'quais emendas podem financiar cada programa, e por quê?',
  rule:'cada resultado mostra de onde vem. foi aí que a equipe passou a confiar nele.',
  then:'achada a oportunidade, alguém precisa ir a campo.',
  near:[['pgvector-default','quando o postgres basta para busca vetorial'],['infra-aws','a rede em que ele passou a rodar']]},
 {slug:'geo-estrategia',word:'rotas',
  ask:'para onde a equipe vai primeiro, e quanto custa perguntar isso ao mapa?',
  rule:'custo é requisito: os alarmes entraram no desenho antes da primeira fatura.',
  then:'algumas carteiras só podem ter uma equipe por território. essa regra precisa morar em algum lugar.',
  near:[['rbac-console','quem pode atender cada território']]},
 {slug:'rbac-console',word:'acesso',
  ask:'quem pode ver isso hoje?',
  rule:'toda permissão dada ou retirada tem autor e momento.',
  then:'todas essas plataformas precisavam de uma base que não ficasse exposta.',
  near:[['geo-estrategia','onde o território vira rota']]},
 {slug:'infra-aws',word:'nuvem',
  ask:'se a versão nova falhar, como voltar para a anterior?',
  rule:'voltar é subir a versão anterior, que continua guardada. e o banco não tem endereço público.',
  then:'na sip, o trabalho começa antes: é preciso saber o que foi publicado.',
  near:[['saep','o que passou a rodar sobre essa base']]},
 {slug:'sip-coleta',word:'coleta',
  ask:'a coleta terminou. ela pegou tudo?',
  rule:'concluído não é exaustivo: o que faltou aparece como cobertura, não fica escondido.',
  then:'coletar é metade. a outra metade é entender o que as pessoas quiseram dizer.',
  near:[['trecho-coletor','a peça que roda no navegador']]},
 {slug:'sip-stance',word:'comentários',
  ask:'quais comentários precisam de uma segunda leitura?',
  rule:'um modelo novo só entra se vencer o atual por um critério escrito antes do treino.',
  then:'comentário mostra reação, não voto. o voto se acompanha nas pesquisas.',
  near:[['llms-nao-tornam-pipelines-obsoletos','o raciocínio por trás da cascata'],['agentes-e-testes','como esse classificador é testado']]},
 {slug:'sip-central-pesquisas',word:'pesquisas',
  ask:'o que as pesquisas dizem hoje, e o que esperar no dia da eleição?',
  rule:'média, cenário de hoje e projeção são três números. um nunca responde pelo outro.',
  then:'nenhum desses números serve se não chegar na hora certa a quem decide.',
  near:[['tcc-pim','outro trabalho que diz o que não dá para concluir']]},
 {slug:'sip-relatorios',word:'relatórios',
  ask:'o que mudou desde ontem, e de onde vem essa informação?',
  rule:'o modelo ajuda a ler. o que sai para o cliente, uma pessoa aprova.',
  then:'fora da sip, a mesma regra vale num projeto meu.',
  near:[['sip-coleta','de onde vêm os dados'],['sip-stance','como os comentários são lidos']]},
 {slug:'timbr',word:'timbr',
  ask:'e se cada aplicativo do mac tivesse o próprio volume?',
  rule:'o que foi medido fica separado do que é só inferido, e nada sai do computador.',
  then:'no projeto para um cliente, o erro seria uma carta no endereço errado.',
  near:[['rasc','outro app para mac, do rafael torres']]},
 {slug:'operacao-anuncios',word:'anúncios',
  ask:'como levar um imóvel do formulário ao anúncio sem publicar nada errado?',
  rule:'na dúvida, não segue: vai para uma pessoa, e não para o endereço errado.',
  then:'o trecho e o rasc são do rafael torres. aqui conto o que fiz em cada um.',
  near:[['agentes-e-testes','quando uma instrução merece virar teste']]},
 {slug:'trecho-coletor',word:'trecho',
  ask:'como registrar o que só aparece numa sessão humana?',
  rule:'captcha e reautenticação continuam nas mãos de uma pessoa.',
  then:'outra ferramenta do rafael torres, agora pelo lado de quem chega.',
  near:[['sip-coleta','a coleta de que ele faz parte']]},
 {slug:'rasc',word:'rasc',
  ask:'o que faz alguém passar do primeiro minuto?',
  rule:'quem abre pela primeira vez precisa saber o que o app vai pedir. o app é do rafael torres; essa parte é minha.',
  then:'treze trabalhos depois, é aqui que estou.',
  near:[['timbr','o app que eu faço']]}
]

// Cada texto leva ao trabalho de onde saiu.
const reads={
 'agentes-e-testes':['sip-stance','o classificador citado no texto.'],
 'llms-nao-tornam-pipelines-obsoletos':['sip-stance','o sistema por trás do texto.'],
 'econometria-modelo':['tcc-pim','uma pesquisa que começa dizendo o que o desenho não estima.'],
 'pgvector-default':['saep','a busca vetorial que fiz com postgres e pgvector.'],
 'slo-busca':['saep','uma busca em produção, com resposta abaixo de um segundo.']
}

// As páginas também têm ordem, e cada uma diz por que a próxima existe. Depois de agora, só resta escrever.
const order=['inicio','readme','lab','blog','refs','agora']
const onward={
 readme:['lab','esse é o caminho. estes são os trabalhos.'],
 lab:['blog','o que aprendi fazendo.'],
 blog:['refs','o que leio para escrever.'],
 refs:['agora','e onde isso tudo está hoje.']
}

const story={
 thesis:'a economia me ensinou a perguntar o que uma comparação de fato mede.',
 promise:'são treze trabalhos, de joão pessoa a alicante. cada um começa com uma pergunta e mostra com que critério respondi.'
}
// Na home, cada área é contada por um trabalho: pergunta, trabalho, critério. Aqui fica a frase do meio.
const chapters={
 'tcc-pim':'comparei 23 subsetores do polo industrial de manaus, ano a ano, de 2018 a 2023.',
 saep:'todo dia, o sistema lê mais de 35 mil registros públicos e aproxima textos que dizem a mesma coisa com outras palavras.',
 'sip-stance':'de jan. a out. de 2026, classificamos 1.210.360 comentários. hoje, só 2,3% passam pelo llm na análise de sentimento.',
 timbr:'o timbr mora no notch: um mixer, um equalizador e o registro do caminho do som.',
 'trecho-coletor':'levei para a extensão um coletor que existia separado. ele lê seguidores em cinco redes.'
}

const alt={
 atlantic:'globo pontilhado com a rota de joão pessoa a alicante',
 manaus:'trajetória de 23 subsetores do polo industrial de manaus entre 2018 e 2023',
 saep:'textos como pontos que se agrupam por sentido; uma busca liga os mais próximos',
 rotas:'um trajeto passa uma vez por cada ponto do território',
 acesso:'matriz de pessoas e sistemas; os círculos cheios são acessos concedidos',
 nuvem:'redes dentro de redes; o tráfego só entra por uma porta em cada camada',
 coleta:'muitas fontes descem até uma fileira ordenada; os círculos vazios são o que faltou',
 comments:'mil pontos; 23 deles em destaque, os 2,3% de comentários que sobem para o modelo de linguagem',
 pesquisas:'pesquisas passadas e, a partir de hoje, dezenas de futuros possíveis em torno da mediana',
 relatorios:'679 folhas, uma para cada relatório ou ronda entregue',
 timbr:'três feixes de ondas; só o do meio aumenta de volume',
 anuncios:'casas à noite; as janelas acendem conforme cada uma fica pronta',
 trecho:'uma página de navegador é percorrida e o que foi lido cai em cinco colunas',
 rasc:'a fala vira linhas escritas numa folha'
}
const art={'tcc-pim':'manaus',saep:'saep','geo-estrategia':'rotas','rbac-console':'acesso','infra-aws':'nuvem','sip-coleta':'coleta','sip-stance':'comments','sip-central-pesquisas':'pesquisas','sip-relatorios':'relatorios',timbr:'timbr','operacao-anuncios':'anuncios','trecho-coletor':'trecho',rasc:'rasc'}
