// 2026.3 · ritmo.csv (Oct 2026 edition, one global frontier for 2021–2025).
// [subsector, mean global index 2021–23, mean global index 2023–25, contribution to the
// change in the mean log growth: 100 × ln(final ÷ initial) ÷ 23]. Sorted by contribution.
export const contributions: [string, number, number, number][] = [
  ["Brinquedos", 0.711017176117, 2.214068335259, 4.938653872432],
  ["Couros e Similares", 0.912300005435, 2.417218543102, 4.236538723755],
  ["Químico", 0.867470677655, 1.291722862877, 1.731088907135],
  ["Mecânico", 0.827076272373, 1.141980876911, 1.402707505496],
  ["Ótico", 0.828242277286, 1.086942922025, 1.181820256974],
  ["Têxtil", 0.987152378405, 1.108559656635, 0.504314922251],
  ["Eletroeletrônico", 0.909680870841, 1.00761357111, 0.444548550063],
  ["Produtos Alimentícios", 1.121907954365, 1.23429475974, 0.415082589561],
  ["Relojoeiro", 1.047743664203, 1.097539126763, 0.201876327766],
  ["Metalúrgico", 1.047958309051, 1.068067135049, 0.082638240988],
  ["Bebidas", 0.931729929554, 0.935686538871, 0.018424036883],
  ["Beneficiamento de Borracha", 1.079872717162, 1.04449834172, -0.144810718821],
  ["Termoplástico", 1.06394938096, 1.023096950168, -0.170232880762],
  ["Duas Rodas", 1.049588014719, 1.009185492587, -0.170670250953],
  ["Mobiliário", 0.94791602785, 0.903720132654, -0.20759215403],
  ["Editorial e Gráfico", 1.145540943288, 1.045726568977, -0.396369738508],
  ["Isqueiros, Canetas e Barbeadores", 1.01203432842, 0.918988690702, -0.419321541072],
  ["Naval", 1.202135728956, 1.064145006856, -0.530122098828],
  ["Mineral Não Metálico", 1.281462429096, 1.095841143103, -0.680346577756],
  ["Madeireiro", 0.903487784231, 0.710374801534, -1.045521170476],
  ["Diversos", 1.220788529855, 0.923241778676, -1.214613547654],
  ["Vestuário e Calçados", 1.631515487549, 1.144487796098, -1.541531011162],
  ["Papel e Papelão", 1.433460944393, 0.925008253054, -1.90454078404],
];

export const PAIR = ["Brinquedos", "Couros e Similares"];

export function contributionSummary() {
  const total = contributions.reduce((sum, row) => sum + row[3], 0);
  const pair = contributions.filter(row => PAIR.includes(row[0])).reduce((sum, row) => sum + row[3], 0);
  return {
    total,
    pair,
    rest: total - pair,
    grew: contributions.filter(row => row[2] > 1).length,
    sped: contributions.filter(row => row[3] > 0).length,
  };
}

// The bar axis sits where zero falls between the smallest and largest contribution.
export function contributionScale() {
  const values = contributions.map(row => row[3]);
  const low = Math.min(...values);
  const high = Math.max(...values);
  return { low, high, axis: -low / (high - low) };
}
