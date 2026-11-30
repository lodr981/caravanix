// Favicon a ikona pro plochu telefonu z loga (packages/ui/src/logo.ts, koncept „Bublina“).
// Spuštění: node tools/design/logo.mjs  (výstup apps/web/public/favicon.svg, favicon-32.png, apple-touch-icon.png)
// favicon.svg je průhledný a barvu obrysu přepíná podle režimu zařízení; PNG mají tmavou dlaždici „displeje“,
// aby byly vidět na světlé i tmavé liště a na ploše telefonu.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { color } from "../../packages/ui/src/tokens.ts";
import { logoShapes, logoSvg } from "../../packages/ui/src/logo.ts";

const out = (f) => fileURLToPath(new URL(`../../apps/web/public/${f}`, import.meta.url));
const L = color.light, D = color.dark;

// CSS v SVG přebije barvy z atributů, takže tmavý režim stačí přepsat dvěma pravidly.
const favicon =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">` +
  `<style>@media (prefers-color-scheme: dark){path{stroke:${D.text}}ellipse{fill:${D.copper}}}</style>` +
  `${logoShapes("icon", L.text, L.copper)}</svg>\n`;
writeFileSync(out("favicon.svg"), favicon);

const tile = (px, pad, radius) =>
  logoSvg({ variant: "icon", ink: L.displayText, accent: L.displayAccent, background: L.displayBg, pad, radius, width: px, height: px });
await sharp(Buffer.from(tile(32, 2, 7))).png().toFile(out("favicon-32.png"));
await sharp(Buffer.from(tile(180, 7, 0))).png().toFile(out("apple-touch-icon.png"));
console.log("logo: favicon.svg, favicon-32.png, apple-touch-icon.png");
