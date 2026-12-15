import { geoEquirectangular, geoPath, geoOrthographic, geoGraticule } from "d3-geo";
import { feature } from "topojson-client";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import sharp from "sharp";

// Natural Earth, 1:50m. Static plate and compact land sample for the interactive projection.
const input = createRequire(import.meta.url).resolve("world-atlas/land-50m.json");
const atlas = JSON.parse(readFileSync(input, "utf8"));
const land = feature(atlas, atlas.objects.land);
const equator = geoEquirectangular()
  .scale(1800 / Math.PI)
  .translate([1800, 900]);
const outline = geoPath(equator)(land);
const mask = await sharp(
  Buffer.from(`<svg width="3600" height="1800"><path fill="white" d="${outline}"/></svg>`),
)
  .extractChannel("alpha")
  .raw()
  .toBuffer();
const rad = Math.PI / 180;
const R = 178,
  cx = 270,
  cy = 200;
const project = geoOrthographic().rotate([20, -14, -12]).translate([cx, cy]).scale(R).precision(0.1);
const path = geoPath(project);
const projection = project.rotate();
const n = (v) => Math.round(v * 100) / 100;
// Fibonacci lattice. Clip at the horizon, then vary point size and brightness.
const count = 51000;
let dots = "";
const indices = [];
for (let i = 0; i < count; i++) {
  const lat = Math.asin(((i + 0.5) * 2) / count - 1) / rad;
  const lon = 360 * ((i * 0.61803398875) % 1) - 180;
  if (mask[Math.floor((90 - lat) * 10) * 3600 + Math.floor((lon + 180) * 10)] < 128) continue;
  const z =
    Math.sin(lat * rad) * Math.sin(-projection[1] * rad) +
    Math.cos(lat * rad) * Math.cos(projection[1] * rad) * Math.cos((lon + projection[0]) * rad);
  if (z > -0.1) indices.push(i);
  if (z <= 0) continue;
  const [x, y] = project([lon, lat]);
  const light = Math.max(0, 0.66 * z - (0.32 * (x - cx)) / R - (0.52 * (y - cy)) / R);
  const radius = 0.09 + 0.82 * Math.pow(z, 0.42) + light * 0.12;
  dots += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radius)}" opacity="${n(0.33 + 0.69 * light)}"/>`;
}
let ticks = "";
for (let i = 0; i < 360; i += 3) {
  const size = i % 30 === 0 ? 5 : i % 15 === 0 ? 3 : 1.6;
  ticks += `<path d="M270 16v-${size}" transform="rotate(${i} 270 200)" opacity="${i % 15 === 0 ? 0.52 : 0.28}"/>`;
}
const grid = geoGraticule().step([15, 15])();
const svg = `<svg width="1620" height="1200" viewBox="0 0 540 400" xmlns="http://www.w3.org/2000/svg">
<g fill="none" stroke="white" stroke-width=".65">
  ${ticks}
  <circle cx="270" cy="200" r="178" opacity=".34"/>
  <path d="${path(grid)}" opacity=".19" stroke-width=".56"/>
  <path d="${path({
    type: "LineString",
    coordinates: [
      [-180, 0],
      [-60, 0],
      [60, 0],
      [180, 0],
    ],
  })}" stroke-dasharray="2 3" opacity=".52"/>
</g>
<g fill="white">${dots}</g></svg>`;
const plate = await sharp(Buffer.from(svg)).webp({ lossless: true, effort: 2 }).toBuffer();

// Offline exports only. The site serves these files directly, without D3 or map data.
for (const [width, effort, name] of [
  [768, 5, "atlantic-768.avif"],
  [1350, 4, "atlantic.avif"],
]) {
  const { size } = await sharp(plate)
    .resize(width)
    .flatten({ background: "black" })
    .greyscale()
    .avif({ quality: 67, effort })
    .toFile(name);
  console.log(name, size, "bytes");
}

// Use these coordinates for the SVG overlay if changing the projection.
console.log("joão pessoa", project([-34.863, -7.115]), "alicante", project([-0.481, 38.345]));

// The client reconstructs each Fibonacci point from its 16-bit index.
const bytes = Buffer.alloc(indices.length * 2);
indices.forEach((value, i) => bytes.writeUInt16LE(value, i * 2));
writeFileSync("atlantic-land.bin", bytes);
