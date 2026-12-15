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
    #share-card { width:1200px; height:630px; padding:38px 60px 20px; display:grid; grid-template-rows:66px 1fr; }
    #share-card header { border-bottom:1px dotted #585858; display:flex; align-items:flex-start; justify-content:space-between; }
    #share-card header div { font-size:21px; letter-spacing:-.01em; line-height:34px; color:#cecece; }
    #share-card .wordmark { font-size:35px; }
    #share-card .intro { padding:0; gap:14px; grid-template-columns:466px 1fr; }
    #share-card h1 { font-size:119px; line-height:.91; font-weight:450; margin:0 0 42px -6px; letter-spacing:-.063em; }
    #share-card p { font-size:23px; letter-spacing:-.04em; color:#bbb; }
    #share-card .atlas { width:100%; margin-right:0; justify-self:end; }
    #share-card .atlas-place { font-size:18px; gap:4.2cqw; letter-spacing:-.035em; }
    #share-card .atlas-place time { font-size:15px; }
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
      <section class="intro"><div><h1>vinícius<br>torres</h1><p>economics with data science</p></div></section>`;
    root.querySelector("header").prepend(logo);
    root.querySelector("section").append(globe);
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
