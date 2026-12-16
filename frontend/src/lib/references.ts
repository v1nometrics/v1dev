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
      "pt-BR": "Bíblia de arquitetura de sistemas de dados. Fundamentos de replicação, particionamento, consenso distribuído e trade-offs de consistência.",
      es: "Arquitectura de sistemas de datos. Replicación, particionado, consenso distribuido y garantías de consistencia.",
      en: "Data systems architecture bible. Fundamentals of replication, partitioning, distributed consensus and consistency trade-offs.",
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
      "pt-BR": "O livro canônico de SRE. SLOs, error budgets, toil, on-call e cultura de confiabilidade.",
      es: "Manual de referencia de SRE. Objetivos de servicio, presupuestos de error, guardias y fiabilidad.",
      en: "The canonical SRE book. SLOs, error budgets, toil, on-call and reliability culture.",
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
      "pt-BR": "Fundamentos matemáticos de ML com abordagem probabilística moderna. Disponível gratuitamente pelo autor.",
      es: "Fundamentos matemáticos del aprendizaje automático desde una perspectiva probabilística. El autor ofrece acceso gratuito.",
      en: "Mathematical foundations of ML with modern probabilistic approach. Free from the author.",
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
      "pt-BR": "Referência fundamental de deep learning. Redes neurais, otimização, regularização, arquiteturas. Disponível gratuitamente.",
      es: "Redes neuronales, optimización, regularización y arquitecturas de aprendizaje profundo. Disponible en línea de forma gratuita.",
      en: "Fundamental deep learning reference. Neural networks, optimization, regularization, architectures. Free online.",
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
      "pt-BR": "Clássico de ML teórico. Modelos gráficos, inferência bayesiana, métodos de kernel. PDF disponível pela Microsoft Research.",
      es: "Modelos gráficos, inferencia bayesiana y métodos de núcleo. PDF disponible en Microsoft Research.",
      en: "Theoretical ML classic. Graphical models, Bayesian inference, kernel methods. PDF available from Microsoft Research.",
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
      "pt-BR": "Padrões de projeto para ML em produção. Feature engineering, treinamento, serving, reprodutibilidade.",
      es: "Patrones para llevar modelos a producción. Variables, entrenamiento, despliegue y reproducibilidad.",
      en: "Design patterns for production ML. Feature engineering, training, serving, reproducibility.",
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
      "pt-BR": "ML systems de ponta a ponta. Data pipelines, feature stores, model serving, monitoramento.",
      es: "Sistemas de aprendizaje automático de principio a fin. Datos, almacenamiento de variables, despliegue y monitorización.",
      en: "End-to-end ML systems. Data pipelines, feature stores, model serving, monitoring.",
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
      "pt-BR": "SRE aplicado a ML. Confiabilidade, monitoramento de modelos, debugging em produção, incident response.",
      es: "Fiabilidad aplicada al aprendizaje automático. Monitorización, diagnóstico en producción y respuesta a incidentes.",
      en: "SRE applied to ML. Reliability, model monitoring, production debugging, incident response.",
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
      "pt-BR": "Referência completa de NLP. De n-gramas a transformers, parsing, semântica. Draft gratuito atualizado regularmente.",
      es: "Procesamiento del lenguaje natural, desde los n-gramas hasta los transformers, con análisis sintáctico y semántico.",
      en: "Complete NLP reference. From n-grams to transformers, parsing, semantics. Free draft updated regularly.",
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
      "pt-BR": "Engenharia de aplicações com LLMs. RAG, fine-tuning, prompt engineering, avaliação, deployment.",
      es: "Desarrollo de aplicaciones con modelos de lenguaje. RAG, ajuste fino, diseño de instrucciones, evaluación y despliegue.",
      en: "Engineering applications with LLMs. RAG, fine-tuning, prompt engineering, evaluation, deployment.",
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
      "pt-BR": "Guia definitivo de A/B testing por ex-Microsoft/LinkedIn. Métricas, statistical power, pitfalls, cultura de experimentação.",
      es: "Guía de pruebas A/B con experiencia de Microsoft y LinkedIn. Métricas, potencia estadística y cultura de experimentación.",
      en: "Definitive A/B testing guide by ex-Microsoft/LinkedIn. Metrics, statistical power, pitfalls, experimentation culture.",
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
      "pt-BR": "Referência brasileira de estatística. Probabilidade, inferência, regressão. Linguagem clara, exemplos práticos. 9ª edição.",
      es: "Manual brasileño de estadística con ejemplos prácticos de probabilidad, inferencia y regresión. 9.ª edición.",
      en: "Brazilian statistics reference. Probability, inference, regression. Clear language, practical examples. 9th edition.",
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
      "pt-BR": "Clássico de econometria. Regressão, séries temporais, dados em painel. Abordagem intuitiva com rigor matemático. 5ª edição.",
      es: "Un clásico de la econometría. Regresión, series temporales y datos de panel. 5.ª edición.",
      en: "Econometrics classic. Regression, time series, panel data. Intuitive approach with mathematical rigor. 5th edition.",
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
      "pt-BR": "Guia prático de Pandas. Limpeza, transformação, visualização, séries temporais. 2ª edição atualizada.",
      es: "Guía práctica de pandas. Limpieza, transformación, visualización y series temporales. 2.ª edición.",
      en: "Practical Pandas guide. Cleaning, transformation, visualization, time series. Updated 2nd edition.",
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
      "pt-BR": "Paper original dos Transformers. Arquitetura de atenção que revolucionou NLP e fundamenta LLMs modernos.",
      es: "Artículo original sobre los transformers y el mecanismo de atención en el que se basan los modelos de lenguaje actuales.",
      en: "Original Transformers paper. Attention architecture that revolutionized NLP and underlies modern LLMs.",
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
      "pt-BR": "Paper fundacional de RAG. Combinação de retrieval com geração para grounding de LLMs.",
      es: "Artículo fundacional de RAG. Combina la recuperación de documentos con la generación de respuestas basadas en esas fuentes.",
      en: "Foundational RAG paper. Combining retrieval with generation for LLM grounding.",
    },
    tags: ["ml", "rag", "nlp", "llm"],
  },
];
