// Chytré odpovědi v hledání: z dotazu vytáhne veličiny s jednotkami a nechá spočítat engine
// (zásada „AI mluví, kód počítá“). Vrací odpověď s odkazem do kalkulačky s vyplněnými hodnotami.
import { jmenoviteNapeti, navrhVodice, rosnyBod } from "@caravanix/engine";
import { normalizuj } from "./hledani.ts";

export interface Velicina {
  hodnota: number;
  jednotka: "A" | "W" | "Wh" | "Ah" | "Wp" | "V" | "m" | "mm2" | "C" | "%" | "h" | "l" | "kg";
}

export interface Odpoved {
  druh: "prurez" | "rosnyBod" | "energie" | "kapacita";
  /** Klíč textu v content/cs/hledani.json (odpoved.<druh>) a hodnoty k doplnění. */
  hodnoty: Record<string, number>;
  odkaz: string;
}

// Pořadí: delší jednotky dřív (Wh před W, mm2 před m).
const JEDNOTKY: [RegExp, Velicina["jednotka"]][] = [
  [/^(wh|watthodin\w*)$/, "Wh"],
  [/^(ah|amperhodin\w*)$/, "Ah"],
  [/^(wp)$/, "Wp"],
  [/^(w|watt\w*|wat\w*)$/, "W"],
  [/^(a|amp\w*)$/, "A"],
  [/^(v|volt\w*)$/, "V"],
  [/^(mm2|mm|ctver\w*)$/, "mm2"],
  [/^(m|metr\w*)$/, "m"],
  [/^(c|stup\w*)$/, "C"],
  [/^(%|proc\w*)$/, "%"],
  [/^(h|hod\w*)$/, "h"],
  [/^(l|litr\w*)$/, "l"],
  [/^(kg|kil\w*)$/, "kg"],
];

/** Najde veličiny „100 A“, „3m“, „2,5 mm²“, „20 °C“, „60 %“ (desetinná čárka i tečka). */
export function veliciny(dotaz: string): Velicina[] {
  const s = dotaz.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/(\d),(\d)/g, "$1.$2");
  const out: Velicina[] = [];
  for (const m of s.matchAll(/(\d+(?:\.\d+)?)\s*(°\s*c\b|%|[a-z]+2?)?/g)) {
    let u = (m[2] ?? "").replace(/\s/g, "");
    if (u.startsWith("°")) u = "c";
    const j = JEDNOTKY.find(([r]) => r.test(u))?.[1];
    if (j) out.push({ hodnota: Number(m[1]), jednotka: j });
  }
  return out;
}

/** Dotaz bez veličin (čísla s jednotkami), aby textové hledání nehledalo „100“ a „m“. */
export function bezVelicin(dotaz: string): string {
  return dotaz.replace(/\d+(?:[.,]\d+)?\s*(?:°\s*[cC]|%|[a-zA-Zá-žÁ-Ž²]+)?/gu, " ").replace(/\s+/g, " ").trim();
}

const prvni = (v: Velicina[], j: Velicina["jednotka"]) => v.find((x) => x.jednotka === j)?.hodnota;

export function odpoved(dotaz: string): Odpoved | null {
  const v = veliciny(dotaz);
  const n = normalizuj(dotaz);
  const napeti = prvni(v, "V") === 24 ? 24 : 12;

  // Průřez: proud (nebo příkon) a délka trasy.
  const proud = prvni(v, "A");
  const prikon = prvni(v, "W");
  const delka = prvni(v, "m");
  if (delka !== undefined && (proud !== undefined || prikon !== undefined) && delka > 0 && delka <= 50) {
    const rezim = proud !== undefined ? "I" : "P";
    const hodnota = (proud ?? prikon)!;
    const r = navrhVodice({ napeti, rezim, hodnota, delka, ubytekProc: 3, zpetny: 2, prostredi: "h" });
    if (r.stav === "ok") {
      const q = new URLSearchParams({ u: String(napeti), r: rezim, v: String(hodnota), l: String(delka), d: "3", z: "2", p: "h" });
      return { druh: "prurez", hodnoty: { proud: r.proud, delka, napeti, prurez: r.prurez, pojistka: r.pojistka }, odkaz: `/cs/kalkulacka-prurezu/?${q}` };
    }
  }

  // Rosný bod: teplota a relativní vlhkost.
  const t = prvni(v, "C");
  const rh = prvni(v, "%");
  if (t !== undefined && rh !== undefined && rh > 0 && rh <= 100 && t >= -20 && t <= 50) {
    return { druh: "rosnyBod", hodnoty: { teplota: t, vlhkost: rh, rosnyBod: rosnyBod(t, rh) }, odkaz: "/cs/kalkulacka-izolace/" };
  }

  // Energie za den: příkon × hodiny.
  const h = prvni(v, "h");
  if (prikon !== undefined && h !== undefined && h > 0 && h <= 24) {
    return { druh: "energie", hodnoty: { prikon, hodin: h, wh: prikon * h }, odkaz: "/cs/kalkulacka-spotrebicu/" };
  }

  // Kapacita: Ah → Wh při jmenovitém napětí LiFePO4.
  const ah = prvni(v, "Ah");
  if (ah !== undefined && ah > 0 && (/\bwh\b|kolik|energ/.test(n) || v.length === 1)) {
    const un = jmenoviteNapeti(napeti);
    return { druh: "kapacita", hodnoty: { ah, napeti: un, wh: ah * un }, odkaz: "/cs/kalkulacka-baterie/" };
  }
  return null;
}
