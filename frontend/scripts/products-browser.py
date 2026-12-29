"""Check the three client projects against a built site, including direct links to the exercises."""

import argparse
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


PRODUCTS = {
    "prospeccao-proprietarios": ("Owner Outreach", "data-outreach"),
    "operacao-anuncios": ("Property Onboarding", "data-onboarding"),
    "door-hanger-tracker": ("Door Hanger Tracker", "data-door-hangers"),
}


def fits(page, element):
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url
    assert element.evaluate("el => el.scrollWidth <= el.clientWidth + 1"), page.url


def check_inventory(figure, touch):
    def counts(rating, total, verified, likely):
        expect(figure.locator(f'[data-rating="{rating}"]')).to_have_attribute("aria-pressed", "true")
        expected = (139927, 69727, 37810) if rating == "all" else (62143, 62118, 31115)
        for key, value in zip(("found", "screened", "photos"), expected):
            label = figure.locator(f'[data-listings="{key}"]').inner_text()
            assert int("".join(c for c in label if c.isdigit())) == value
        for key, n in (("total", total), ("verified", verified), ("likely", likely)):
            node = figure.locator(f"[data-{key}]")
            expect(node).to_have_attribute(f"data-{key}", str(n))
            assert "".join(c for c in node.inner_text() if c.isdigit()) == str(n)

    counts("all", 7306, 4597, 2709)
    if touch:
        figure.locator('[data-rating="priority"]').tap()
    else:
        figure.locator('[data-rating="all"]').press("ArrowRight")
        expect(figure.locator('[data-rating="priority"]')).to_be_focused()
    counts("priority", 3843, 2535, 1308)
    figure.locator('[data-rating="priority"]').press("ArrowLeft")
    counts("all", 7306, 4597, 2709)


def check_schedule(figure, touch):
    status = figure.get_by_role("status")
    expect(status).to_have_attribute("data-photo-status", "missing")
    radios = figure.get_by_role("radio")
    expect(radios).to_have_count(3)
    for radio in radios.all():
        assert radio.evaluate("""el => {
            const label = el.parentElement;
            return label.scrollWidth <= label.clientWidth + 1 &&
                label.getBoundingClientRect().height >= 44 &&
                el.getBoundingClientRect().width <= 24;
        }"""), "Global input styles have displaced the time labels"
    for idx, result, order in [
        (1, "ready", ["clean", "shoot", "gallery"]),
        (2, "early", ["shoot", "clean", "gallery"]),
    ]:
        if touch:
            radios.nth(idx).tap()
        else:
            radios.nth(idx - 1).press("ArrowRight")
        expect(radios.nth(idx)).to_be_checked()
        expect(status).to_have_attribute("data-photo-status", result)
        assert figure.locator("[data-event]").evaluate_all("els => els.map(e => e.dataset.event)") == order
        expect(figure.locator('[data-event="gallery"] time')).to_have_text("16:00")
    radios.first.check()
    expect(status).to_have_attribute("data-photo-status", "missing")


def check(browser, base, locale, width):
    prefix = "" if locale == "en" else "/" + locale
    home = base + prefix
    touch = width < 700
    ctx = browser.new_context(viewport={"width": width, "height": 840}, has_touch=touch,
                              locale=locale, reduced_motion="reduce")
    ctx.add_cookies([{"name": "v1-lang", "value": locale, "url": base}])
    ctx.add_init_script("localStorage.setItem('v1:owner', '1')")
    errors = []
    page = None

    def visit(path):
        nonlocal page
        # A hard navigation cancels pending Next.js prefetches in WebKit.
        # Isolate entry points but follow real clicks within each journey.
        if page:
            page.close()
        page = ctx.new_page()
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.on("console", lambda msg: errors.append(msg.text) if "hydration" in msg.text.lower() else None)
        response = page.goto(home + path, wait_until="domcontentloaded")
        assert response.ok, (page.url, response.status)
        page.evaluate("document.fonts.ready")
        page.locator("#view").wait_for()

    try:
        for slug, (title, marker) in PRODUCTS.items():
            path = "/lab/" + slug
            visit(path)
            expect(page.locator('[property="og:title"]')).to_have_attribute("content", title)
            expect(page.locator(".big.name")).to_have_text(title)
            expect(page.locator('[rel="canonical"]')).to_have_attribute("href", "https://v1torres.dev" + prefix + path)
            expect(page.locator(".cover h1")).to_be_visible()
            fits(page, page.locator(".cover"))
            page.locator('.cover a[href="#demo"]').click()
            figure = page.locator(f"figure#demo[{marker}]")
            expect(figure).to_be_in_viewport()
            # A cover link can reach the demo before the JS for its controls has loaded.
            expect(figure).to_have_attribute("aria-busy", "false", timeout=20000)
            fits(page, figure)
            if marker == "data-onboarding":
                check_schedule(figure, touch)
            elif marker == "data-outreach":
                check_inventory(figure, touch)
                expect(page.locator('a[href="' + prefix + '/blog/a-casa-que-apaguei-da-imagem"]').first).to_be_visible()
            else:
                figure.get_by_role("searchbox").fill("10")
                expect(figure.locator("[data-stop]")).to_have_count(1)
                expect(figure.locator('[data-receipt="10"]')).to_contain_text("Tom")
            fits(page, figure)
            assert urlsplit(page.url).path == prefix + path
        visit("/")
        # Let the home page attach its navigation handlers before following the bulletin.
        # An earlier browser navigation cancels pending Next.js chunks on Firefox.
        page.wait_for_function("() => !!document.getElementById('progress')?.style.transform")
        featured = page.locator('.highlights [data-work="prospeccao-proprietarios"]')
        expect(featured).to_have_attribute("href", prefix + "/lab/prospeccao-proprietarios")
        assert "4597" in "".join(c for c in featured.inner_text() if c.isdigit())
        page.locator('.bulletin a[href="' + prefix + '/now#products"]').click()
        products = page.locator("#products")
        expect(products).to_be_in_viewport()
        fits(page, products)
        for slug, (title, _) in PRODUCTS.items():
            link = products.locator(f'a[data-work="{slug}"]')
            expect(link).to_have_attribute("href", f"{prefix}/lab/{slug}#demo")
            expect(link).to_contain_text(title)
        slug = list(PRODUCTS)[{320: 0, 390: 1}.get(width, 2)]
        products.locator(f'a[data-work="{slug}"]').click()
        expect(page.locator(f"figure#demo[{PRODUCTS[slug][1]}]")).to_be_in_viewport()
        demo = page.locator("figure#demo")
        page.evaluate("document.fonts.ready")
        page.wait_for_function("""() => {
            const f = document.querySelector("figure#demo");
            const chapters = document.getElementById("chapters");
            if (!f || !chapters) return false;
            const y = f.getBoundingClientRect().top;
            return y >= Math.max(50, chapters.getBoundingClientRect().bottom - 1) && y < innerHeight;
        }""", timeout=6000)
        fits(page, demo)
        for path, group in [("/lab", "#g-independente"), ("/readme", ".path")]:
            visit(path)
            for slug in PRODUCTS:
                link = page.locator(f'{group} a[href="{prefix}/lab/{slug}"]')
                expect(link).to_be_visible()
                fits(page, link)
        assert not errors, errors[:3]
        print(browser.browser_type.name, locale, width, "OK", flush=True)
    finally:
        ctx.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site")
    parser.add_argument("--engine", choices=["chromium", "webkit", "firefox"], default="chromium")
    parser.add_argument("--width", nargs="+", type=int, default=[1360, 390, 320])
    parser.add_argument("--locale", nargs="+", default=["pt-BR", "en", "es"])
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = getattr(pw, args.engine).launch()
        for locale in args.locale:
            for width in args.width:
                check(browser, args.site.rstrip("/"), locale, width)
        browser.close()
