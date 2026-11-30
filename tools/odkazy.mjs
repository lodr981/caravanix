// Brána odkazů (Radek 30. 11. 2026: „pokud někde odkazujeme uvnitř našeho webu, odkaz musí být aktivní“).
// Nad sestaveným webem (apps/web/dist) zkontroluje:
//  1. každý vnitřní odkaz (href="/…") vede na existující stránku nebo soubor a kotva (#…) na existující id;
//  2. zmínky o našich nástrojích a příručkách v textu mimo odkaz (např. „kalkulačka průřezu“) – mají být odkazem
//     (seznam content/cs/odkazy.json).
// Spuštění: node tools/odkazy.mjs [--jen-mrtve]. Neúspěch = mrtvý odkaz nebo zmínka bez odkazu.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const DIST = "apps/web/dist";
if (!existsSync(DIST)) {
  console.error("Chybí apps/web/dist – nejdřív npm run build.");
  process.exit(2);
}
const jenMrtve = process.argv.includes("--jen-mrtve");

function soubory(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? soubory(p) : [p];
  });
}
const html = soubory(DIST).filter((f) => f.endsWith(".html"));
const adresa = (soubor) =>
  "/" +
  soubor
    .slice(DIST.length + 1)
    .replace(/\\/g, "/")
    .replace(/index\.html$/, "")
    .replace(/\.html$/, "/");
const stranky = new Map(html.map((f) => [adresa(f), readFileSync(f, "utf8")]));
const idStranky = new Map([...stranky].map(([u, h]) => [u, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));

// Zmínky: názvy nástrojů a stránek, které musí být odkazem, když stojí v běžném textu.
// Seznam sdílí web (apps/web/src/lib/odkazy.ts obalí zmínky odkazem); vzor je regulární výraz s příznaky „giu“.
const ZMINKY = JSON.parse(readFileSync("content/cs/odkazy.json", "utf8")).map(({ vzor, url }) => [new RegExp(vzor, "giu"), url]);

const chyby = [];
const zminky = [];
for (const [u, h] of stranky) {
  // 1. vnitřní odkazy
  for (const m of h.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, "&");
    if (!href.startsWith("/") || href.startsWith("//")) {
      if (href.startsWith("#")) {
        const id = decodeURIComponent(href.slice(1));
        if (id && !idStranky.get(u).has(id)) chyby.push(`${u}: kotva ${href} na stránce neexistuje`);
      }
      continue;
    }
    const [cestaDotaz, kotva] = href.split("#");
    const cesta = cestaDotaz.split("?")[0];
    const cil = cesta.endsWith("/") ? cesta : existsSync(join(DIST, cesta)) ? cesta : `${cesta}/`;
    const existuje = stranky.has(cil) || existsSync(join(DIST, cesta));
    if (!existuje) {
      chyby.push(`${u}: mrtvý odkaz ${href}`);
      continue;
    }
    if (kotva && stranky.has(cil) && !idStranky.get(cil).has(decodeURIComponent(kotva))) chyby.push(`${u}: odkaz ${href} – kotva neexistuje`);
  }
  // 2. zmínky bez odkazu (jen viditelný text v <main>, mimo <a>, <script>, <style>, nadpisy a title)
  if (jenMrtve || u.startsWith("/cs/styleguide/")) continue;
  const main = h.match(/<main[\s\S]*?<\/main>/)?.[0] ?? "";
  const text = main
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<a\b[\s\S]*?<\/a>/g, " ")
    .replace(/<(h1|h2|h3|button|label|summary|title|option)\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/\s+/g, " ");
  for (const [re, cil] of ZMINKY) {
    if (u === cil) continue; // stránka sama o sobě
    for (const m of text.matchAll(re)) zminky.push(`${u}: „${m[0]}“ bez odkazu (→ ${cil})`);
  }
}

const unikatni = (a) => [...new Set(a)];
if (chyby.length) console.error(`Mrtvé odkazy a kotvy (${unikatni(chyby).length}):\n  ` + unikatni(chyby).join("\n  "));
if (zminky.length) console.error(`Zmínky bez odkazu (${unikatni(zminky).length}):\n  ` + unikatni(zminky).join("\n  "));
if (!chyby.length && !zminky.length) console.log(`Odkazy v pořádku: ${stranky.size} stránek.`);
process.exit(chyby.length || zminky.length ? 1 : 0);
