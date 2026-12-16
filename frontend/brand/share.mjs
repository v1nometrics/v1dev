// Render the actual site fonts, wordmark and Atlantic projection on a 1.91:1 canvas.
import { chromium } from "playwright";
import sharp from "sharp";

const site = process.argv[2] ?? "http://localhost:3000/";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
    colorScheme: "dark",
  });
  await page.goto(site);
  await page.locator(".atlas").waitFor();
  await page.addStyleTag({
    content: `
    #share-card { position:relative; width:1200px; height:630px; overflow:hidden; }
    #share-card header { position:absolute; left:52px; right:52px; top:36px; display:flex; justify-content:space-between; align-items:center; }
    #share-card header div { font-size:21px; color:#cecece; }
    #share-card .wordmark { font-size:35px; }
    #share-card .atlas { position:absolute; left:322px; top:-4px; width:556px; margin:0; }
    #share-card .atlas-place, #share-card .atlas-callout { display:none; }
    #share-card .atlas-route { stroke-width:2.6; }
    #share-card h1 { position:absolute; left:285px; width:630px; bottom:38px; margin:0; text-align:center; font-family:var(--font-display); font-size:112px; line-height:.88; font-weight:500; letter-spacing:-.063em; color:#f5f5f5; text-shadow:0 0 18px #0c0c0c,0 0 6px #0c0c0c; }
    #share-card .city { position:absolute; bottom:44px; font-size:21px; color:#9a9a9a; }
  `,
  });
  await page.evaluate(() => {
    const root = document.createElement("div");
    const logo = document.querySelector(".wordmark").cloneNode(true);
    const globe = document.querySelector(".atlas").cloneNode(true);
    globe.querySelector("picture source")?.remove();
    globe.querySelectorAll("time").forEach((el, i) => {
      el.textContent = ["br", "es"][i];
    });
    root.id = "share-card";
    root.innerHTML = `<header><div>v1torres.dev</div></header>
      <h1>vinícius<br>torres</h1>
      <div class="city" style="left:52px">joão pessoa · br</div>
      <div class="city" style="right:52px">alicante · es</div>`;
    root.querySelector("header").prepend(logo);
    root.insertBefore(globe, root.querySelector("h1"));
    document.body.prepend(root);
  });
  await page.evaluate(async () => {
    await document.querySelector("#share-card img").decode();
    await document.fonts.ready;
  });
  const image = await page.locator("#share-card").screenshot({ animations: "disabled" });
  await sharp(image).resize(1200, 630).grayscale().png({ compressionLevel: 9 }).toFile("v1torres.png");
} finally {
  await browser.close();
}
