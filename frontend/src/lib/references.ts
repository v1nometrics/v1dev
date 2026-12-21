export interface Reference {
  id: string;
  title: string;
  author: string;
  category: "books" | "papers" | "articles" | "tools" | "courses";
  year?: number;
  url?: string;
  description: {
    "pt-BR": string;
    en: string;
    es: string;
  };
  tags: string[];
}

// Curated references with official purchase links
export const references: Reference[] = [
  // === BOOKS: Data & Architecture ===
  {
    id: "kleppmann-ddia",
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    category: "books",
    year: 2017,
    url: "https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/",
    description: {
      "pt-BR": "Uma gravação foi confirmada, mas a réplica ainda mostra o valor antigo. O capítulo sobre replicação explica quando isso pode acontecer e como garantir que o autor veja a própria alteração.",
      es: "Se guarda un cambio, pero la réplica aún muestra el valor anterior. El capítulo sobre replicación explica cómo conseguir que quien hizo el cambio lo vea de inmediato.",
      en: "A write succeeds, but a replica still shows the old value. The replication chapter explains how to let users see their own edits straight away.",
    },
    tags: ["architecture", "distributed-systems", "databases"],
  },
  {
    id: "google-sre",
    title: "Site Reliability Engineering: How Google Runs Production Systems",
    author: "Beyer, Jones, Petoff, Murphy",
    category: "books",
    year: 2016,
    url: "https://sre.google/sre-book/table-of-contents/",
    description: {
      "pt-BR": "Um relatório que chega depois da reunião conta como falha? É por aí que começo a definir um objetivo de serviço para uma entrega diária.",
      es: "Si el informe llega después de la reunión, ¿cuenta como fallo? Por ahí empezaría a definir un objetivo de servicio para una entrega diaria.",
      en: "If a report arrives after the meeting, does that count as a failure? That’s where I’d start when setting a service level objective for a daily report.",
    },
    tags: ["sre", "observability", "production", "google"],
  },

  // === BOOKS: Machine Learning ===
  {
    id: "murphy-pml",
    title: "Probabilistic Machine Learning: An Introduction",
    author: "Kevin P. Murphy",
    category: "books",
    year: 2022,
    url: "https://probml.github.io/pml-book/book1.html",
    description: {
      "pt-BR": "Duas pesquisas podem apontar a mesma intenção de voto com graus de incerteza bem diferentes. A inferência bayesiana ajuda a pensar no peso de cada nova observação.",
      es: "Dos encuestas pueden coincidir en la intención de voto y tener grados de incertidumbre muy distintos. La inferencia bayesiana ayuda a pensar cuánto debería cambiar la estimación con cada dato nuevo.",
      en: "Two polls can report the same vote share with very different levels of uncertainty. Bayesian inference gives a way to reason about how much each new observation should change an estimate.",
    },
    tags: ["ml", "statistics", "probability", "bayesian"],
  },
  {
    id: "goodfellow-dlbook",
    title: "Deep Learning",
    author: "Ian Goodfellow, Yoshua Bengio, Aaron Courville",
    category: "books",
    year: 2016,
    url: "https://www.deeplearningbook.org/",
    description: {
      "pt-BR": "A perda no treino continua caindo e a de validação começa a subir. Vale ler o capítulo de regularização com essas duas curvas lado a lado.",
      es: "La pérdida de entrenamiento sigue bajando y la de validación empieza a subir. Merece la pena leer el capítulo de regularización con ambas curvas a la vista.",
      en: "Training loss keeps falling while validation loss starts to climb. Keep those two curves side by side as you read the chapter on regularisation.",
    },
    tags: ["ml", "deep-learning", "neural-networks"],
  },
  {
    id: "bishop-prml",
    title: "Pattern Recognition and Machine Learning",
    author: "Christopher M. Bishop",
    category: "books",
    year: 2006,
    url: "https://www.microsoft.com/en-us/research/publication/pattern-recognition-machine-learning/",
    description: {
      "pt-BR": "O exemplo do ajuste de polinômios mostra quanto uma curva pode mudar com poucos dados. É uma boa conta para refazer à mão antes de discutir sobreajuste.",
      es: "Ajusta un polinomio a unos pocos puntos y mueve uno de ellos. El ejemplo inicial deja ver por qué un buen ajuste puede dar malas predicciones.",
      en: "Fit a polynomial to a handful of points, then move one of them. The opening example makes it easy to see why a close fit can give poor predictions.",
    },
    tags: ["ml", "statistics", "bayesian", "theory"],
  },
  {
    id: "lakshmanan-mldp",
    title: "Machine Learning Design Patterns",
    author: "Valliappa Lakshmanan, Sara Robinson, Michael Munn",
    category: "books",
    year: 2020,
    url: "https://www.oreilly.com/library/view/machine-learning-design/9781098115777/",
    description: {
      "pt-BR": "Se a coleta falha no meio de um lote, o que acontece quando ele roda de novo? Uma operação idempotente permite repetir a gravação sem contar o mesmo registro duas vezes.",
      es: "Si la recogida falla a mitad de un lote, ¿qué ocurre al repetirlo? Una escritura idempotente permite repetir el lote sin contar dos veces el mismo registro.",
      en: "A collection job fails halfway through a batch. An idempotent write lets you retry the batch without counting the same record twice.",
    },
    tags: ["ml", "mlops", "design-patterns", "production"],
  },
  {
    id: "huyen-mlsystems",
    title: "Designing Machine Learning Systems",
    author: "Chip Huyen",
    category: "books",
    year: 2022,
    url: "https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/",
    description: {
      "pt-BR": "Duas perguntas que levei deste livro para o trabalho. Antes de treinar um modelo, que decisão uma previsão melhoraria? Meses depois, a amostra que usei para validá-lo ainda representa o que ele recebe hoje?",
      es: "Dos preguntas que incorporé a mi trabajo después de leer este libro. Antes de entrenar un modelo, ¿qué decisión mejoraría con una predicción? Meses después, ¿la muestra que usé para validarlo sigue siendo representativa de los datos que recibe hoy?",
      en: "Two questions I took from this book. Before I train a model, what decision would a prediction improve? Months later, does my validation sample still represent the data the model sees today?",
    },
    tags: ["ml", "mlops", "systems", "production"],
  },
  {
    id: "munn-reliable-ml",
    title: "Reliable Machine Learning",
    author: "Cathy Chen, Niall Richard Murphy, Kranti Parisa, D. Sculley, Todd Underwood",
    category: "books",
    year: 2022,
    url: "https://www.oreilly.com/library/view/reliable-machine-learning/9781098106218/",
    description: {
      "pt-BR": "Para testar uma versão nova, quero saber também como voltar à anterior. Se o formato dos dados mudou junto com o modelo, restaurar só os pesos pode falhar.",
      es: "Cuando pruebo una versión, también quiero saber cómo volver a la anterior. Restaurar los pesos puede fallar si el formato de entrada cambió junto con el modelo.",
      en: "When testing a release, I also want to know how to roll it back. Restoring the old weights may fail if the input format changed with the model.",
    },
    tags: ["ml", "sre", "mlops", "reliability"],
  },

  // === BOOKS: NLP ===
  {
    id: "jurafsky-slp",
    title: "Speech and Language Processing (3rd ed.)",
    author: "Dan Jurafsky, James H. Martin",
    category: "books",
    year: 2024,
    url: "https://web.stanford.edu/~jurafsky/slp3/",
    description: {
      "pt-BR": "“Que bom que ele perdeu.” O tom é positivo. O apoio vai para quem? A distinção entre sentimento e posição é central no classificador da SIP.",
      es: "«Me alegro de que haya perdido». El tono es positivo. ¿A quién apoya quien escribe? La diferencia entre sentimiento y postura es clave en el clasificador de SIP.",
      en: "“I’m glad he lost.” The sentiment is positive. Who does the writer support? That distinction between sentiment and stance is central to the SIP classifier.",
    },
    tags: ["nlp", "ml", "linguistics", "transformers"],
  },

  // === BOOKS: AI Engineering ===
  {
    id: "huyen-ai-engineering",
    title: "AI Engineering: Building Applications with Foundation Models",
    author: "Chip Huyen",
    category: "books",
    year: 2025,
    url: "https://www.oreilly.com/library/view/ai-engineering/9781098166298/",
    description: {
      "pt-BR": "No SAEP, uma emenda pode se parecer com um programa e ainda assim não cumprir os requisitos. Vale separar a avaliação da busca da avaliação da justificativa gerada.",
      es: "Una enmienda puede parecerse a un programa y aun así incumplir sus requisitos. En SAEP conviene evaluar por separado la búsqueda y la justificación generada.",
      en: "A budget amendment can resemble a programme and still fail its eligibility rules. In SAEP, that distinction matters when assessing retrieval and the generated explanation separately.",
    },
    tags: ["llm", "ai", "rag", "production"],
  },

  // === BOOKS: Experimentation ===
  {
    id: "kohavi-experiments",
    title: "Trustworthy Online Controlled Experiments: A Practical Guide to A/B Testing",
    author: "Ron Kohavi, Diane Tang, Ya Xu",
    category: "books",
    year: 2020,
    url: "https://www.cambridge.org/core/books/trustworthy-online-controlled-experiments/D97B26382EB0EB2DC2019A7A7B518F59",
    description: {
      "pt-BR": "Se o tráfego deveria se dividir ao meio e chega em 60/40, eu investigaria a divisão antes de comemorar a conversão. Procure por “sample ratio mismatch”.",
      es: "Si se esperaba un reparto del 50/50 y sale un 60/40, revisaría el reparto antes de celebrar la mejora de conversión. Busca «sample ratio mismatch».",
      en: "If a planned 50/50 split comes back 60/40, I’d check the split before celebrating a lift in conversion. Look up “sample ratio mismatch”.",
    },
    tags: ["experimentation", "ab-testing", "statistics", "product"],
  },

  // === BOOKS: Statistics & Econometrics ===
  {
    id: "morettin-estatistica",
    title: "Estatística Básica",
    author: "Pedro A. Morettin, Wilton de O. Bussab",
    category: "books",
    year: 2017,
    url: "https://www.amazon.com.br/Estat%C3%ADstica-B%C3%A1sica-Pedro-Alberto-Morettin/dp/8547220224",
    description: {
      "pt-BR": "A média de duas pesquisas dá o mesmo peso a cada instituto. Juntar as respostas dá mais peso à amostra maior. A escolha depende de quem queremos representar.",
      es: "La media de dos sondeos da el mismo peso a cada uno. Al juntar las respuestas sin ponderar, pesa más la muestra mayor. ¿A quién queremos representar?",
      en: "Averaging two poll estimates gives each poll equal weight. Pooling raw responses gives the larger sample more weight. Whose views should the result represent?",
    },
    tags: ["statistics", "probability", "inference", "brazilian"],
  },
  {
    id: "gujarati-econometrics",
    title: "Basic Econometrics",
    author: "Damodar N. Gujarati, Dawn C. Porter",
    category: "books",
    year: 2008,
    url: "https://www.amazon.com/Basic-Econometrics-Damodar-Gujarati/dp/0073375772",
    description: {
      "pt-BR": "Municípios que recebem mais incentivos podem já ser diferentes dos demais. O capítulo sobre variáveis omitidas ajuda a explicar por que a diferença observada pode enganar.",
      es: "Los municipios que reciben más incentivos pueden diferir de los demás desde el principio. El análisis de las variables omitidas ayuda a entender por qué la diferencia observada puede engañar.",
      en: "Municipalities that receive more incentives may already differ from the rest. The discussion of omitted variables helps explain why the observed gap can mislead.",
    },
    tags: ["econometrics", "statistics", "regression", "time-series"],
  },

  // === BOOKS: Data Science / Python ===
  {
    id: "chen-pandas",
    title: "Pandas for Everyone: Python Data Analysis",
    author: "Daniel Y. Chen",
    category: "books",
    year: 2023,
    url: "https://www.pearson.com/en-us/subject-catalog/p/pandas-for-everyone-python-data-analysis/P200000007264",
    description: {
      "pt-BR": "No meu TCC, 23 subsetores em seis anos. Por que 137 observações e não 138? O setor de couros não operou em 2018. É o tipo de coisa que vale conferir antes de completar o painel.",
      es: "En mi trabajo de fin de grado estudié 23 subsectores durante seis años. ¿Por qué hay 137 observaciones en vez de 138? El sector del cuero no registró actividad en 2018.",
      en: "My thesis covers 23 subsectors over six years. Why 137 observations instead of 138? The leather industry had no activity in 2018. It’s worth checking the gap before you reindex the panel.",
    },
    tags: ["python", "pandas", "data-analysis", "data-science"],
  },

  // === PAPERS ===
  {
    id: "attention-is-all-you-need",
    title: "Attention Is All You Need",
    author: "Vaswani et al.",
    category: "papers",
    year: 2017,
    url: "https://arxiv.org/abs/1706.03762",
    description: {
      "pt-BR": "Para entender a atenção, acompanhe uma palavra por vez na equação 1. Uma linha da matriz mostra como aquela posição combina informações das demais.",
      es: "Para entender la atención, sigue un token a la vez en la ecuación 1. Una fila de pesos muestra cómo esa posición combina información de las demás.",
      en: "Read equation 1 one token at a time. A single row of attention weights shows how that position draws information from the others.",
    },
    tags: ["ml", "transformers", "nlp", "attention"],
  },
  {
    id: "rag-paper",
    title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks",
    author: "Lewis et al.",
    category: "papers",
    year: 2020,
    url: "https://arxiv.org/abs/2005.11401",
    description: {
      "pt-BR": "A figura 1 separa duas perguntas úteis ao investigar uma resposta errada. A busca encontrou o trecho certo? O gerador conseguiu usá-lo?",
      es: "La figura 1 sugiere dos preguntas cuando falla una respuesta. ¿Se recuperó el fragmento adecuado? ¿Supo aprovecharlo el generador?",
      en: "Figure 1 suggests two questions when an answer is wrong. Did retrieval find the right passage? Could the generator use it?",
    },
    tags: ["ml", "rag", "nlp", "llm"],
  },
];
