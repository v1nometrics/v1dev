"""Run against the portfolio build with the same Playwright setup as pim-browser.py."""

import argparse
import re
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


HEADINGS = {
    "pt-BR": ("porta a porta", "Como trazer a distribuição para dentro da empresa sem perder o controle de cada entrega?"),
    "en": ("door to door", "How do you bring distribution in-house without losing track of a single delivery?"),
    "es": ("puerta a puerta", "¿Cómo asumir el reparto con un equipo propio sin perder el control de cada entrega?"),
}
PRODUCT = "Door Hanger Tracker"


def check_links(ctx, base, prefix, project, locale, errors):
    word, _ = HEADINGS[locale]
    home = base + (prefix or "/")
    link = f'a[href="{project}"]'

    def visit(url):
        # Isolate each entry point. Reloading mid-prefetch cancels other pages' requests in WebKit.
        page = ctx.new_page()
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.goto(url)
        page.evaluate("document.fonts.ready")
        return page

    def arrive(page):
        expect(page).to_have_url(base + project)
        expect(page.locator("figure[data-door-hangers]")).to_be_visible()
        expect(page.locator("main h1")).to_contain_text(word)
        page.close()

    page = visit(home)
    expect(page.locator(".strip .stamp")).to_have_count(15)
    expect(page.locator(".strip " + link)).to_have_accessible_name(word)
    expect(page.locator(".kin " + link)).to_contain_text(word)
    expect(page.locator(".kin " + link + " .project-mark")).to_have_count(1)
    page.locator(".strip " + link).click()
    arrive(page)

    page = visit(base + prefix + "/lab")
    group = page.locator('[data-group="independente"]')
    page.locator(".row[data-seen]").first.wait_for()
    group.click()
    expect(group).to_have_attribute("aria-pressed", "true")
    expect(page.locator("a.row:visible")).to_have_count(4)
    row = page.locator("a.row[data-work='door-hanger-tracker']")
    expect(row.locator("h3")).to_have_text(word)
    expect(row.locator(".formal")).to_have_text(PRODUCT)
    expect(row.locator(".fact b")).to_have_count(0)
    expect(row.locator(".state")).to_contain_text("pilot")
    row.click()
    arrive(page)

    page = visit(base + prefix + "/readme")
    expect(page.locator(".path " + link)).to_contain_text(word)
    expect(page.locator(".path")).to_contain_text(PRODUCT)
    page.locator(".path " + link).click()
    arrive(page)

    page = visit(home)
    page.locator(".strip [data-seen]").first.wait_for()
    page.keyboard.press("Control+k")
    previous = {"pt-BR": "panfletos", "en": "flyers", "es": "folletos"}[locale]
    readme_query = {
        "pt-BR": "divulgação de porta em porta",
        "en": "door-to-door distribution",
        "es": "reparto de publicidad puerta a puerta",
    }[locale]
    for query in (word, previous, readme_query, PRODUCT):
        page.locator("#ask").fill(query)
        expect(page.locator("#hit-0")).to_have_attribute("href", project)
    page.locator("#ask").press("Enter")
    arrive(page)


def check(browser, base, locale, width):
    prefix = "" if locale == "en" else f"/{locale}"
    project = f"{prefix}/lab/door-hanger-tracker"
    ctx = browser.new_context(
        viewport={"width": width, "height": 900}, has_touch=width < 700,
        locale=locale, reduced_motion="reduce",
    )
    try:
        ctx.add_cookies([{"name": "v1-lang", "value": locale, "url": base}])
        ctx.add_init_script("localStorage.setItem('v1:owner', '1')")
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        response = page.goto(base + project)
        assert response.ok, (project, response.status)
        page.evaluate("document.fonts.ready")
        word, question = HEADINGS[locale]
        expect(page.locator("main h1 .word")).to_have_text(word)
        expect(page.locator("main h1 .full")).to_have_text(question)
        expect(page.locator(".big.name")).to_have_text(PRODUCT)
        expect(page.locator('[property="og:title"]')).to_have_attribute("content", PRODUCT)
        figure = page.locator("figure[data-door-hangers]")
        expect(figure).to_be_visible()
        expect(figure).to_have_attribute("aria-busy", "false", timeout=20000)
        expect(page.locator(".stamp[aria-current]")).to_have_attribute("href", project)
        expect(page.locator("#prev")).to_have_attribute("href", prefix + "/lab/operacao-anuncios")
        expect(page.locator("#next")).to_have_attribute("href", prefix + "/lab/trecho-coletor")
        area = page.locator(".cover-text .who-mark a")
        expect(area).to_have_attribute("href", prefix + "/lab#g-independente")
        assert area.evaluate("""a => {
            const r = a.getBoundingClientRect()
            return [.1,.5,.9].every(y => [.1,.5,.9].every(x =>
              a.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height))))
        }"""), "the title or client line overlaps the area link"
        expect(page.locator('link[rel="canonical"]')).to_have_attribute("href", "https://v1torres.dev" + project)
        preview = page.locator('[property="og:image"]').get_attribute("content")
        assert urlsplit(preview).path == "/share/v3/door-hanger-tracker.png"

        def fits():
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert figure.evaluate("f => f.scrollWidth <= f.clientWidth + 1")

        def press(button):
            if width < 700:
                button.tap()
            else:
                button.focus()
                button.press("Enter")

        fits()
        pins = figure.locator("[data-stop]")
        expect(pins).to_have_count(9)
        pair = figure.locator('[data-stop="03 07"]')
        label = "2 records" if locale == "en" else "2 registros"
        expect(pair).to_have_accessible_name(re.compile(rf"^{label} .*03, Lia .*07, Tom"))
        press(pair)
        expect(figure.locator("[data-receipt]")).to_have_count(2)
        fits()
        for code, name, time in [("03", "Lia", "09:17"), ("07", "Tom", "09:34")]:
            row = figure.locator(f'[data-receipt="{code}"]')
            expect(row).to_contain_text(name)
            expect(row).to_contain_text(time)
            for attempt in (2, 3):
                press(row.get_by_role("button"))
                status = figure.get_by_role("status")
                expect(status).to_have_text(re.compile(rf"\b{code}\b.*\b{attempt}\b.*\b10\b"))
                expect(pins).to_have_count(9)
                expect(figure.locator('[data-person="all"]')).to_contain_text("10")
                fits()

        for person, count in [("Lia", 6), ("Tom", 4), ("Eva", 0), ("all", 9)]:
            control = figure.locator(f'[data-person="{person}"]')
            press(control)
            expect(control).to_have_attribute("aria-pressed", "true")
            expect(pins).to_have_count(count)
            expect(figure.locator('[data-person="all"]')).to_contain_text("10")
            if count == 0:
                expect(figure.locator("[data-receipt]")).to_have_count(0)
            elif person != "all":
                expect(figure.locator("[data-receipt]")).to_contain_text(person)
            fits()
        pins.first.focus()
        pins.first.press("ArrowRight")
        expect(pins.nth(1)).to_be_focused()
        expect(pins.nth(1)).to_have_attribute("aria-pressed", "true")
        assert urlsplit(page.url).path == project

        search = figure.get_by_role("searchbox")
        expect(search).to_have_accessible_name(re.compile(r".+"))
        press(figure.locator('[data-person="Tom"]'))
        search.fill("10")
        search.press("ArrowLeft")
        expect(search).to_be_focused()
        expect(pins).to_have_count(1)
        expect(pins).to_have_attribute("data-stop", "10")
        expect(figure.locator("[data-visible]")).to_have_attribute("aria-live", "polite")
        expect(figure.locator("[data-visible]")).to_have_text(re.compile(r"^1 \w+ · 1 \w+$"))
        found = figure.locator('[data-receipt="10"]')
        expect(found).to_contain_text("Tom")
        expect(found).to_contain_text("09:45")
        press(found.get_by_role("button"))
        expect(figure.get_by_role("status")).to_have_text(re.compile(r"\b10\b.*\b2\b.*\b10\b"))
        expect(figure.locator('[data-person="Tom"] b')).to_have_text("4")
        fits()

        lia = figure.locator('[data-person="Lia"]')
        press(lia)
        expect(search).to_have_value("10")
        expect(figure.locator("[data-no-matches]")).to_be_visible()
        expect(pins).to_have_count(0)
        expect(figure.locator("[data-receipt]")).to_have_count(0)
        expect(figure.locator('[data-person="all"] b')).to_have_text("10")
        fits()
        press(figure.locator("[data-clear-search]"))
        expect(search).to_have_value("")
        expect(search).to_be_focused()
        expect(lia).to_have_attribute("aria-pressed", "true")
        expect(pins).to_have_count(6)

        search.fill("07")
        expect(pins).to_have_count(0)
        press(figure.locator('[data-person="all"]'))
        expect(pins).to_have_count(1)
        expect(figure.locator('[data-receipt="07"]')).to_contain_text("Tom")
        search.fill("99")
        expect(figure.locator("[data-no-matches]")).to_be_visible()
        search.press("Escape")
        expect(search).to_have_value("")
        expect(pins).to_have_count(9)
        press(pair)
        expect(figure.locator("[data-receipt]")).to_have_count(2)
        assert urlsplit(page.url).path == project
        fits()
        if width == 1360:
            check_links(ctx, base, prefix, project, locale, errors)
        assert not errors, errors[:3]
        print(browser.browser_type.name, locale, width, "OK", flush=True)
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site")
    parser.add_argument("--engine", choices=["chromium", "webkit", "firefox"], default="chromium")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = getattr(pw, args.engine).launch()
        for locale in ("pt-BR", "en", "es"):
            for width in (1360, 390, 320):
                check(browser, args.site.rstrip("/"), locale, width)
        browser.close()
