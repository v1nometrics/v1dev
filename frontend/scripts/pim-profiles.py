"""Recreate the study's 23 profiles and 137 projections with the step 08 scaler and PCA.

Run with the research repository's Python environment. No Python dependency at build time.
"""

import argparse
import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.decomposition import PCA
from sklearn.preprocessing import StandardScaler

DATA = Path(__file__).resolve().parents[1] / "src/data"
FEATURES = ["automacao", "salario_medio", "incentivo_faturamento"]


def generate(source: Path):
    book = json.loads((DATA / "pim-dea.json").read_text(encoding="utf-8"))
    rows = pd.read_csv(source).set_index(["subsetor", "ano"], verify_integrity=True)
    scores = json.loads((DATA / "pim-verified.json").read_text(encoding="utf-8"))
    if set(rows.index) != {(r["name"], r["year"]) for r in scores} or len(rows) != 137:
        raise ValueError("Profiles and efficiency scores cover different observations")
    yearly = pd.DataFrame(scores).set_index(["name", "year"], verify_integrity=True)
    results = source.resolve().parents[2] / "pos_artigo/resultados"
    swaps = pd.read_csv(results / "celulas.csv").set_index(["subsetor", "campo"], verify_integrity=True)
    tax = swaps.loc[("Diversos", "I")]
    trial = {
        "2024-10": [int(tax.depois), float(tax.vrs_substituir_em_outubro)],
        "2024-11": [int(tax.antes), float(tax.vrs_repor_em_novembro)],
    }
    decomposition = pd.read_csv(results / "tabela4.csv", index_col="bloco")
    if len(decomposition) != 9 or decomposition.loc["Total", "pares"] != 114:
        raise ValueError("Incomplete re-estimation of table 4")
    for period in book["malmquistGlobal"]:
        label = "Total" if period["p"] == "total" else period["p"].replace("–", "–20")
        for key in ["PEC", "SC", "EC", "BPC", "M"]:
            period[key.lower()] = float(decomposition.loc[label, key])
    book["note"] = (
        "Reestimação do painel original de 2018–2023. "
        "Escores e índice global em pos_artigo/resultados. Grupos da etapa 08."
    )
    values = rows[FEATURES]
    means = values.groupby(level="subsetor").mean()
    sectors = {s["name"]: s for s in book["subsectors"]}
    if len(means) != 23 or set(means.index) != set(sectors) or not np.isfinite(values).all().all():
        raise ValueError("Expected complete observations for the 23 study subsectors")
    # Fit once on the same 23 profiles as the research code. Individual years are
    # supplementary points. Project them before rounding any inputs or coefficients.
    scaler = StandardScaler().fit(means)
    pca = PCA(n_components=2, random_state=42).fit(scaler.transform(means))
    model = book["clustering"]
    np.testing.assert_allclose(pca.explained_variance_ratio_, model["explained"], atol=0.00005)
    np.testing.assert_allclose(
        pca.components_, [model["loadings"][k] for k in ("pc1", "pc2")], atol=0.0005
    )
    for (name, row), xy in zip(means.iterrows(), pca.transform(scaler.transform(means)), strict=True):
        sector = sectors[name]
        if not (rows.loc[name, "cluster"] + 1 == sector["group"]).all():
            raise ValueError(f"Different cluster for {name}")
        annual = yearly.loc[name]
        if annual[["dea", "crs", "escala", "tgr"]].isna().any().any():
            raise ValueError(f"Incomplete verified data for {name}")
        sector.update(
            vrs=round(float(annual.dea.mean()), 3),
            vrsSd=round(float(annual.dea.std()), 3),
            crs=round(float(annual.crs.mean()), 3),
            se=round(float(annual.escala.mean()), 3),
            tgr=round(float(annual.tgr.mean()), 3),
            yearly=[
                round(float(annual.loc[y, "dea"]), 3) if y in annual.index else None
                for y in range(2018, 2024)
            ],
            pca=xy.round(3).tolist(),
            kl=round(row.automacao / 1000),
            wl=round(row.salario_medio),
            ifat=round(float(row.incentivo_faturamento), 3),
        )
    observations = []
    for ((name, year), row), xy in zip(values.iterrows(), pca.transform(scaler.transform(values)), strict=True):
        observations.append([
            name, year, *xy.round(3).tolist(),
            round(float(row.automacao) / 1000, 1),
            round(row.salario_medio),
            round(float(row.incentivo_faturamento), 3),
        ])
    return {
        "pim-dea.json": json.dumps(book, ensure_ascii=False, indent=2),
        "pim-trial.json": json.dumps(trial, indent=2) + "\n",
        "pim-obs.json": json.dumps(observations, ensure_ascii=False, separators=(",", ":")) + "\n",
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="data/processed/painel_com_cluster.csv")
    parser.add_argument("--check", action="store_true", help="Compare without writing")
    args = parser.parse_args()
    for file, text in generate(args.source).items():
        target = DATA / file
        if args.check:
            if target.read_text(encoding="utf-8") != text:
                raise SystemExit(f"Out of date: {target}")
        else:
            target.write_text(text, encoding="utf-8")
    print("OK: 23 profiles, 137 observations, step 08 PCA")
