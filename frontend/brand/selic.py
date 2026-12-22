"""Generate the three research previews directly from the R archive with Playwright."""
import csv
import zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with zipfile.ZipFile(root / "public/blog/selic/selic.zip") as archive:
    fonts = archive.read("selic/assets/fonts.css").decode()
    fit = list(csv.DictReader(archive.read("selic/results/fit.csv").decode().splitlines()))
    predictions = csv.DictReader(archive.read("selic/results/predictions.csv").decode().splitlines())
    november = next(row for row in predictions if row["month"] == "2021-11")
assert november["last"] == november["actual"] and november["decision_date"] == "NA"
assert [r["response"] for r in fit] == ["level", "change"]
assert fit[0]["rmse_bp"] == fit[1]["rmse_bp"]

copy = {
    "pt-BR": ("nota", "nível da Selic", "variação mensal", "mesmos erros, mês a mês", "pontos-base"),
    "en": ("note", "model forecast", "actual rate", "The model predicted another hike.", "The committee didn’t meet."),
    "es": ("nota", "nivel de la Selic", "variación mensual", "mismos errores, mes a mes", "puntos básicos"),
}

# Match the 504 px center plate and the four margin labels in share.mjs.
style = """
*{box-sizing:border-box}
body{margin:0;background:#eeede6;color:#19191b;font:400 27px 'Geist Mono'}
aside{position:absolute;left:44px;top:39px;font-size:50px;font-weight:500;letter-spacing:-.02em}
em{position:absolute;right:44px;top:50px;font:400 32px 'Geist Mono'}
b{position:absolute;left:44px;bottom:48px;font:500 64px/.94 Geist;letter-spacing:-.065em}
footer{position:absolute;right:44px;bottom:48px}
main{width:504px;height:630px;margin:auto;background:#101820;color:#fbfaf2;padding:34px 29px;
font:400 17px/1.4 'Geist Mono';letter-spacing:-.025em}
header{display:flex;justify-content:space-between;border-bottom:1px solid #536473;padding-bottom:17px}
section{margin-top:33px;padding-bottom:32px;border-bottom:1px dotted #536473}
strong{display:block;font:400 68px/1.22 Geist;letter-spacing:-.055em;font-variant-numeric:tabular-nums}
section:first-of-type{color:#96d3ff}
div{height:1px;background:#536473;margin:18px 5px 0 0}
i{display:block;position:relative;background:currentColor;height:3px}
i:after{content:'';position:absolute;right:-5px;top:-4px;height:11px;width:11px;background:currentColor}
section:first-of-type i:after{border-radius:50%}
p{margin-top:30px;color:#bdcad5;line-height:1.55}
"""
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    for lang, (note, first, second, finding, suffix) in copy.items():
        def local(number):
            return f"{number:.2f}".replace(".", "." if lang == "en" else ",")

        if lang == "en":
            subject, period, scale = "Brazil’s benchmark rate", "November 2021", 10
            values = [(first, float(november["taylor"])), (second, float(november["actual"]))]
            detail = suffix
        else:
            subject, period, scale = "Selic", "2008–2025", 100
            values = [("R² · " + name, float(row["r2"]) * 100) for row, name in zip(fit, [first, second])]
            detail = f"RMSE · {local(float(fit[0]['rmse_bp']))} {suffix}"
        rows = ""
        for name, value in values:
            assert 0 <= value <= scale
            rows += f'<section>{name}<strong>{local(value)}%</strong><div><i style="width:{value / scale * 100}%"></i></div></section>'
        page.set_content(f"""<!doctype html><html lang="{lang}"><meta charset="utf-8"><style>{fonts}{style}</style>
        <aside>›v1_</aside><em>{note}</em><b>vinícius<br>torres</b><footer>v1torres.dev</footer>
        <main><header>{subject}<span>{period}</span></header>{rows}
        <p>{finding}<br>{detail}</p></main></html>""")
        page.evaluate("document.fonts.ready")
        assert page.evaluate("document.querySelector('main').scrollHeight === 630")
        page.screenshot(path=root / f"public/share/v3/selic-{lang}.png")
    browser.close()
