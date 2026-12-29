// Cuts and compresses design/layers into public/art. Run only when the artwork changes.
import sharp from "sharp";
const src = (n) => sharp(`design/layers/${n}.png`);
const out = (n) => `public/art/${n}.webp`;
const box = (img) => img.resize(1400, 1400).webp({ quality: 84, alphaQuality: 90 });
const mask = async (shape) => {
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2048">${shape}</svg>`);
  return sharp(await src("box-open").composite([{ input: svg, blend: "dest-in" }]).png().toBuffer());
};
// The gap between lid and box is empty between y=860 and y=940.
const front = [[0, 1075], [420, 1075], [590, 1123], [695, 1125], [780, 1123], [862, 1136], [935, 1182], [1000, 1168], [1100, 1157],
  [1200, 1158], [1290, 1170], [1360, 1164], [1515, 1146], [1715, 1125], [2048, 1125], [2048, 2048], [0, 2048]];
await Promise.all([
  box(await mask('<rect width="2048" height="900"/>')).toFile(out("lid")),
  box(await mask('<rect y="900" width="2048" height="1148"/>')).toFile(out("box")),
  box(await mask(`<polygon points="${front.join(" ")}"/>`)).toFile(out("box-front")),
  box(src("box-closed")).toFile(out("box-closed")),
  src("2027").trim().resize(900).webp({ quality: 86 }).toFile(out("2027")),
  src("bg-desktop").resize(2560).webp({ quality: 82 }).toFile(out("bg-desktop")),
  src("bg-mobile").resize(1200).webp({ quality: 82 }).toFile(out("bg-mobile")),
]);
