// Pick up translated copy in rich text, links and controls without rewriting React's DOM.
const skip = "svg, script, style, pre, code, [data-translation], [data-clocks], [aria-hidden=true], .sr, .logo, .lang, kbd";

function visibleCopy() {
  const result = new Map<string, Text>();
  for (const root of document.querySelectorAll("#top, #view, #colophon")) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!/\p{L}/u.test(node.nodeValue ?? "")) continue;
      const parent = node.parentElement!;
      if (parent.closest(skip)) continue;
      const rect = parent.getBoundingClientRect();
      if (!rect.width || rect.bottom < 0 || rect.top > innerHeight || rect.right < 0 || rect.left > innerWidth) continue;
      const path = [];
      for (let el: Node = node; el !== root; el = el.parentNode!) {
        path.push(Array.prototype.indexOf.call(el.parentNode!.childNodes, el));
      }
      result.set(root.id + path.reverse().join("."), node as Text);
    }
  }
  return result;
}

export function snapshotCopy() {
  return Object.fromEntries(Array.from(visibleCopy(), ([key, node]) => [key, node.data]));
}

export function copyOverlay(previous: Record<string, string>) {
  if (!CSS.highlights || typeof Highlight === "undefined") return;
  const mask = new Highlight();
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "translation-layer";
  const rule = document.createElement("style");
  rule.textContent = "::highlight(translation){color:transparent}";
  layer.append(rule);
  const items = [];
  for (const [key, node] of visibleCopy()) {
    const from = previous[key];
    const to = node.data;
    if (from === to || !from) continue;
    const parent = node.parentElement!;
    const style = getComputedStyle(parent);
    if (style.visibility !== "visible" || !Number(style.opacity)) continue;
    const words = [];
    for (const match of to.matchAll(/\S+/g)) {
      const start = match.index;
      const end = start + match[0].length;
      const range = new Range();
      range.setStart(node, start);
      range.setEnd(node, end);
      const rect = range.getBoundingClientRect();
      if (!rect.width || rect.top >= innerHeight || rect.bottom <= 0 || range.getClientRects().length !== 1) continue;
      const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      if (!hit || !parent.contains(hit)) continue;
      const visual = document.createElement("span");
      Object.assign(visual.style, {
        left: rect.x + "px", top: rect.y + "px", width: rect.width + "px",
        lineHeight: rect.height + "px", fontFamily: style.fontFamily, fontSize: style.fontSize,
        fontWeight: style.fontWeight, fontStyle: style.fontStyle, letterSpacing: style.letterSpacing,
        color: style.color, textTransform: style.textTransform,
      });
      layer.append(visual);
      mask.add(range);
      words.push({ start, end, visual, range });
    }
    if (words.length) items.push({ from, to, words });
  }
  if (!items.length) return;
  document.body.append(layer);
  CSS.highlights.set("translation", mask);
  const clear = () => {
    if (CSS.highlights.get("translation") === mask) CSS.highlights.delete("translation");
    layer.remove();
    window.removeEventListener("scroll", clear, true);
    window.removeEventListener("resize", clear);
  };
  window.addEventListener("scroll", clear, true);
  window.addEventListener("resize", clear);
  return { items, mask, clear };
}
