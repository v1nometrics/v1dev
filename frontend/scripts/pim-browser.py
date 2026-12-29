"""Check the study cover, relative efficiency comparison, employment link and Lab return.

Run against a production build, e.g. python scripts/pim-browser.py http://localhost:3000
Use the same Playwright environment as the PIM repository's browser tests.
The experiment URL is checked locally. No GitHub Pages server is required.
"""

import argparse
from urllib.parse import parse_qs, urljoin, urlsplit

from playwright.sync_api import expect, sync_playwright


def check(browser, base, locale, width):
    prefix = "" if locale == "en" else f"/{locale}"
    context = browser.new_context(
        viewport={"width": width, "height": 900}, locale=locale, reduced_motion="reduce"
    )
    try:
        # Keep the first-visit country redirect out of the three locale checks.
        context.add_cookies([{"name": "v1-lang", "value": locale, "url": base}])
        page = context.new_page()
        page.add_init_script("localStorage.setItem('v1:owner', '1')")
        errors, speculative = [], []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.on("request", lambda r: speculative.append(r.url) if "_rsc=" in r.url else None)
        page.goto(f"{base}{prefix}/lab/tcc-pim", wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        expect(page.locator(".pim-projection svg")).to_have_attribute("data-measured", "true")

        if locale == "es":
            lead = page.locator(".cover-text .lead").text_content() or ""
            if lead.count("\u00a0%") != 2:
                raise AssertionError("Keep both percentages together in the Spanish summary")

        area = page.locator(".cover-text .who-mark a")
        expect(area).to_be_visible()
        # The oversized title's glyph box can intercept the link even when it is visible.
        if not area.evaluate("""a => {
            const r = a.getBoundingClientRect()
            return [.1,.5,.9].every(y => [.1,.5,.9].every(x =>
              a.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height))))
        }"""):
            raise AssertionError(f"Academic area link is covered at {locale}, {width}px")
        if speculative:
            raise AssertionError(f"Study cover prefetched {len(speculative)} route requests")

        targets = page.locator(".pim-cover button, .pim-paths button")
        assert targets.evaluate_all("""buttons => buttons.every(button => {
            const rect = button.getBoundingClientRect()
            return rect.width >= 36 && rect.height >= 36
        })"""), f"Small comparison control at {locale}, {width}px"

        debate = page.locator("#debate")
        page.locator('.study-access a[href="#debate"]').click()
        expect(debate.locator(".st-lede").first).to_be_in_viewport()
        expect(page.locator("#debate ~ #trajetoria")).to_have_count(1)

        path = page.locator("#trajetoria")
        destinations = ["#eficiencia", "#produtividade", "#revisoes", "#extensao"]
        assert path.locator("li a").evaluate_all("aa => aa.map(a => a.hash)") == destinations
        for anchor in destinations:
            expect(page.locator(anchor)).to_have_count(1)
        edition = urlsplit(path.locator(".path-head a").get_attribute("href") or "")
        assert edition.path == "/tcc-pim-resultados/edicao-2026-3.html"
        assert edition.fragment == "citar"
        assert parse_qs(edition.query) == ({} if locale == "pt-BR" else {"lang": [locale]})
        expect(page.locator("#extensao .rhythm-bar")).to_have_count(4)
        expect(page.locator('.pim-rhythm a[href$="/painel-2021-2025.csv"]')).to_have_attribute(
            "href", "https://github.com/v1nometrics/tcc-pim-resultados/releases/download/v2026.3/painel-2021-2025.csv"
        )

        note = page.locator('#produtividade a[href$="#emprego"]')
        expect(note).to_be_visible()
        url = urlsplit(note.get_attribute("href") or "")
        query = {"ocupacao": ["RRARR"]}
        if locale != "pt-BR":
            query["lang"] = [locale]
        if (
            url.scheme != "https"
            or url.netloc != "v1nometrics.github.io"
            or url.path != "/tcc-pim-resultados/revisoes.html"
            or parse_qs(url.query) != query
        ):
            raise AssertionError(f"Unexpected employment experiment link in {locale}")

        # One subsector, two frontiers. Keep the six-year mean distinct from 2023.
        page.locator('#perfis a[href="#comparar"]').click()
        comparison = page.locator("#comparar")
        gap = comparison.locator(".pim-paths button").nth(1)
        expect(gap).to_be_in_viewport()
        gap.click()
        pickers = comparison.locator("select")
        expect(pickers.first).to_have_value("Ótico")
        rows = comparison.locator(".pim-measure")
        decimal = "." if locale == "en" else ","
        pole = rows.nth(0).locator(".pim-score").first
        cluster = rows.nth(3).locator(".pim-score").first
        expect(pole).to_contain_text(f"0{decimal}383")
        expect(cluster).to_contain_text(f"1{decimal}000")
        pickers.last.select_option("2023")
        expect(pole).to_contain_text(f"0{decimal}371")
        expect(cluster).to_contain_text(f"1{decimal}000")

        target = f"{prefix}/lab#g-academico"
        expect(area).to_have_attribute("href", target)
        area.click()
        expect(page).to_have_url(urljoin(base, target))
        expect(page.locator("#g-academico")).to_be_in_viewport()
        if errors:
            raise AssertionError(errors)
        print(browser.browser_type.name, locale, width, "OK")
    finally:
        context.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site", help="Origin of a running portfolio production build.")
    engines = parser.add_mutually_exclusive_group()
    engines.add_argument("--webkit", action="store_true")
    engines.add_argument("--chrome", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = (
            pw.webkit.launch()
            if args.webkit
            else pw.chromium.launch(channel="chrome" if args.chrome else None)
        )
        for locale in ("pt-BR", "en", "es"):
            for width in (1360, 390, 320):
                check(browser, args.site.rstrip("/"), locale, width)
        browser.close()
