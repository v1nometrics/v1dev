// Run from frontend with a production build serving locally and Playwright installed.
import { chromium } from "playwright";
import sharp from "sharp";
import fs from "node:fs";
const base = new URL(process.argv[2] || "http://localhost:3000").origin;
const dir = "public/share/v3";
async function generate() {
  fs.mkdirSync(dir, {recursive:true});
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
  try {
    const page = await browser.newPage({viewport:{width:1600,height:1100}, deviceScaleFactor:2, reducedMotion:"reduce"});
    await page.goto(base + "/lab");
    const paths = await page.locator("main a[href^='/lab/']").evaluateAll(as => [...new Set(as.map(a => a.pathname))]);
    if (process.argv[3] && !paths.includes("/lab/" + process.argv[3])) throw Error("Unknown project");
    for (const path of ["/", ...paths]) {
      if (process.argv[3] && path !== "/lab/" + process.argv[3]) continue;
      const locales = path === "/lab/tcc-pim" ? ["en", "pt-BR", "es"] : ["en"];
      for (const locale of locales) {
        await page.goto(base + (locale === "en" ? "" : "/" + locale) + path);
        await page.waitForLoadState("networkidle");
        const slug = path.split("/").pop() || "index";
        await page.evaluate(async ({home, number}) => {
          await document.fonts.ready;
          const plot = document.querySelector("main .pim-cover");
          const art = plot ? document.createElement("div") : new Image();
          if (plot) {
            // Keep the real SVG and its container-relative typography in the central square crop.
            const copy = plot.cloneNode(true);
            copy.style.height = "100%";
            copy.querySelector(".pc-head span").prepend("Manaus · ");
            art.append(copy);
          } else {
            art.src = document.querySelector("main canvas").toDataURL();
            await art.decode();
          }
          const img = new Image();
          img.src = "/portrait.webp";
          await img.decode();
          const sans = getComputedStyle(document.querySelector("h1 span")).fontFamily;
          const mono = getComputedStyle(document.querySelector(".logo")).fontFamily;
          const card = document.createElement("section");
          card.id = "social";
          card.style.cssText = "position:fixed;inset:0 auto auto 0;width:1200px;height:630px;z-index:99999;background:#eeede6;color:#19191b;overflow:hidden";
          function place(node,css) {
            node.style.cssText = "position:absolute;max-width:none;" + css;
            card.append(node);
          }
          function text(t,css) {
            const el = document.createElement("div");
            el.innerText = t;
            place(el,css);
          }
          if(home){
            place(art,"width:390px;height:488px;left:-125px;top:82px;transform:rotate(-7deg)");
            place(img,"width:310px;height:488px;right:-44px;top:62px;object-fit:cover;transform:rotate(7deg);filter:grayscale(1)");
            text("›v1_", "top:62px;left:300px;width:600px;text-align:center;font:500 50px "+mono);
            text("vinícius\ntorres", "left:300px;top:161px;width:600px;text-align:center;letter-spacing:-.08em;font:500 163px/.92 "+sans);
            text("joão pessoa  →  alicante", "left:300px;top:529px;width:600px;text-align:center;font:400 25px "+mono);
          } else {
            place(art,"width:504px;height:630px;left:348px;top:0;container-type:inline-size");
            text("›v1_", "left:44px;top:39px;font:500 50px "+mono);
            text("vinícius\ntorres","left:44px;bottom:48px;letter-spacing:-.065em;font:500 64px/.94 "+sans);
            text("v1torres.dev","right:44px;bottom:48px;font:400 27px "+mono);
            text(number,"right:44px;top:50px;font:400 32px "+mono);
          }
          document.body.append(card);
        }, {home:path === "/", number:String(paths.indexOf(path)+1).padStart(2,"0")+" / "+paths.length});
        const file = locales.length > 1 ? slug + "-" + locale : slug;
        const png = await page.locator("#social").screenshot();
        await sharp(png).resize(1200,630).png({palette:true,quality:95}).toFile(dir+"/"+file+".png");
      }
    }
  } finally {await browser.close()}
}
generate().catch(e=>{console.error(e);process.exitCode=1});
