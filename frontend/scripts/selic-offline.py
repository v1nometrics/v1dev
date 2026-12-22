"""Export the Portuguese note from a local production build. Requires Playwright Chromium."""
import base64
import html
import json
import sys
import zipfile
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
assets = root / "public/blog/selic"


def data_url(path, media):
    return "data:" + media + ";base64," + base64.b64encode(path.read_bytes()).decode()


def export(page, origin):
    if urlparse(origin).hostname not in ("localhost", "127.0.0.1"):
        raise ValueError("Use the local production build")
    page.goto(origin.rstrip("/") + "/pt-BR/blog/selic", wait_until="networkidle")
    page.locator("#selic").wait_for()
    # Export the actual article, reading rail, signature and next link. Drop app-only controls.
    markup = page.evaluate("""() => {
      const doc = document.createElement('div');
      doc.innerHTML = '<a id="skip" href="#view">ir para o conteúdo</a>' +
        '<header id="top" data-tone="nevoa">' + document.querySelector('#top .logo').outerHTML +
        '<a class="tools" href="/pt-BR/readme">Vinícius Torres ↗</a></header>' +
        '<main id="view" tabindex="-1" data-tone="papel">' +
        document.querySelector('main article').outerHTML + document.querySelector('a.next').outerHTML + '</main>';
      doc.querySelectorAll('a[href^="/"]').forEach(a => {
        if (!a.getAttribute('href').startsWith('/blog/selic/'))
          a.href = 'https://v1torres.dev' + a.getAttribute('href');
      });
      return doc.innerHTML;
    }""")
    # Keep the compiled module names and media rules. The rest comes from the same V3 stylesheet.
    # CSSOM serialization drops font shorthands with CSS variables. Use the original bytes.
    name = page.locator("#selic").get_attribute("class")
    sheets = page.eval_on_selector_all('link[rel="stylesheet"]', "links => links.map(l => l.href)")
    chunks = [page.request.get(url).text() for url in sheets if url.startswith(origin.rstrip("/") + "/_next/")]
    chart_css = "\n".join(chunk for chunk in chunks if "." + name in chunk)
    if not chart_css:
        raise ValueError("Missing chart style")
    for filename, mime in [("predictions.csv", "text/csv"), ("selic.zip", "application/zip")]:
        url = f"/blog/selic/{filename}"
        if markup.count(f'href="{url}"') != 1:
            raise ValueError(f"Missing download {filename}")
        markup = markup.replace('download="" ', '').replace(
            f'href="{url}"', f'download="{filename}" href="{data_url(assets / filename, mime)}"')
    with zipfile.ZipFile(assets / "selic.zip") as bundle:
        fonts = bundle.read("selic/assets/fonts.css").decode()
        license_text = bundle.read("selic/assets/OFL.txt").decode()
        if bundle.read("selic/results/predictions.csv") != (assets / "predictions.csv").read_bytes():
            raise ValueError("The study and chart use different forecasts")

    # Capture all states from the production component. No second implementation of either metric.
    figure = page.locator("#selic")
    metric, sample = figure.locator("select").all()
    states = {}
    for measure in metric.locator("option").evaluate_all("o => o.map(i => i.value)"):
        metric.select_option(measure)
        for group in sample.locator("option").evaluate_all("o => o.map(i => i.value)"):
            sample.select_option(group)
            states[measure + group] = figure.evaluate("""f => ({
              count: f.querySelector('[data-count]').textContent,
              scale: f.querySelector('[data-scale]').textContent,
              rows: [...f.querySelectorAll('[data-best]')].map(e =>
                [e.dataset.best, e.querySelector('i').style.width, e.lastElementChild.textContent]),
              caption: f.querySelector('[aria-live]').textContent
            })""")
    icon = data_url(root / "src/app/icon.svg", "image/svg+xml")
    css = (root / "src/v3/v3.css").read_text()
    safe_states = json.dumps(states).replace('<', r'\u003c')
    return f"""<!doctype html><html lang="pt-BR"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(page.title())}</title><link rel="icon" href="{icon}">
<!-- {license_text.replace('--', '—')} -->
<style>{fonts}
:root{{--font-geist:Geist;--font-geist-mono:'Geist Mono'}}
{css}
{chart_css}
*,*::before,*::after{{box-sizing:border-box}}
#top .tools{{grid-column:4/-1;min-height:44px}}
@media print{{figure,blockquote{{break-inside:avoid}}}}
</style>{markup}
<script>const states={safe_states};</script>
""" + """
<script>
const chart = document.getElementById('selic');
const [metric, sample] = chart.querySelectorAll('select');
function refresh() {
  const state = states[metric.value + sample.value];
  chart.querySelector('[data-count]').textContent = state.count;
  chart.querySelector('[data-scale]').textContent = state.scale;
  chart.querySelectorAll('[data-best]').forEach((el, i) => {
    const [best, width, value] = state.rows[i];
    el.dataset.best = best;
    el.querySelector('i').style.width = width;
    el.lastElementChild.textContent = value;
  });
  chart.querySelector('[aria-live]').textContent = state.caption;
}
chart.addEventListener('change', refresh);
refresh();
const headings = [...document.querySelectorAll('.story h2')];
const links = [...document.querySelectorAll('#toc a')];
const chapters = document.getElementById('chapters');
chapters.onchange = () => { location.hash = headings[chapters.selectedIndex].id; };
document.querySelector('.after-read button').onclick = () => {
  document.getElementById('view').focus();
  window.scrollTo(0, 0);
};
function position() {
  const index = Math.max(0, headings.findLastIndex(h => h.getBoundingClientRect().top <= 130));
  links.forEach((a,i) => a.setAttribute('aria-current', String(i === index)));
  chapters.selectedIndex = index;
  document.getElementById('top').dataset.tone =
    document.querySelector('article .head').getBoundingClientRect().bottom > 40 ? 'nevoa' : 'papel';
}
addEventListener('scroll', position, {passive:true});
position();
</script></html>"""


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        output = export(browser.new_page(), sys.argv[1])
        browser.close()
    Path(sys.argv[2]).write_text(output, encoding="utf-8")
