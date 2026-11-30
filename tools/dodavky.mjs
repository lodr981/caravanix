// Sloučí docs/obsah/dodavky/<skupina>.json do packages/data/src/dodavky.json (katalog dodávek, Radek 30. 11. 2026).
// Kontroluje tvar: id motorů v modelech existují, roky dávají smysl. Spuštění: node tools/dodavky.mjs
import { readFileSync, writeFileSync } from "node:fs";

const SKUPINY = ["stellantis", "vw", "mercedes", "renault"];
const modely = [];
const motory = [];
const chyby = [];
for (const s of SKUPINY) {
  const d = JSON.parse(readFileSync(`docs/obsah/dodavky/${s}.json`, "utf8"));
  for (const m of d.motory) motory.push({ skupina: s, ...m, do: m.do || null });
  for (const m of d.modely) modely.push({ skupina: s, ...m, do: m.do || null });
}
const ids = new Set(motory.map((m) => m.id));
if (ids.size !== motory.length) chyby.push("duplicitní id motoru");
for (const m of modely) {
  for (const id of m.motory) if (!ids.has(id)) chyby.push(`${m.id}: neznámý motor ${id}`);
  if (m.do !== null && m.do < m.od) chyby.push(`${m.id}: rok do < od`);
}
for (const m of motory) if (m.nedoporucit && !(m.nedoporucit.zdroje ?? []).length) chyby.push(`${m.id}: nedoporučit bez zdroje`);
if (chyby.length) {
  console.error(chyby.join("\n"));
  process.exit(1);
}
const datum = new Date().toISOString().slice(0, 10);
writeFileSync("packages/data/src/dodavky.json", JSON.stringify({ datum, modely, motory }, null, 2) + "\n");
console.log(`dodávky: ${modely.length} modelů, ${motory.length} motorů`);
