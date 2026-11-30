// Hmotnost a nápravy (vlna 2, Radek 30. 11. 2026; docs/KALKULACKY_ALFA.md, kapitola Q).
// Fyzika: momentová rovnováha k přední nápravě. Meze z technického průkazu zadává uživatel;
// čísla projektu jen z karet K-HMOT (řidič, hranice skupiny B, nejmenší zatížení přední nápravy).

import { type Chyba } from "./alfa.ts";

/** K-HMOT: provozní hmotnost podle předpisu EU zahrnuje řidiče 75 kg. */
export const RIDIC_KG = 75;
/** K-HMOT: řidičské oprávnění skupiny B do největší povolené hmotnosti 3 500 kg. */
export const HRANICE_B_KG = 3500;
/** Hustoty pro položky v litrech [kg/l]: nafta 0,820–0,845 při 15 °C (K-HMOT-0005, horní mez na bezpečné straně), voda 1 (K-VODA). */
export const HUSTOTA_KG_L = { nafta: 0.845, voda: 1 } as const;

export type KodHmotnosti =
  | "CELKEM_NAD" // blok: celková hmotnost nad největší povolenou hmotností (TP)
  | "PREDNI_NAD" // blok: přední náprava nad dovoleným zatížením (TP)
  | "ZADNI_NAD" // blok: zadní náprava nad dovoleným zatížením (TP)
  | "PREDNI_MALO" // varování: přední náprava pod nejmenším podílem podle výrobce vozu
  | "NAPRAVY_NEZNAME" // info: bez vážení po nápravách nejde zatížení náprav spočítat
  | "ODHAD" // info: základ je provozní hmotnost z TP, ne vážení
  | "NAD_3500" // info: nad 3 500 kg nestačí řidičské oprávnění skupiny B
  | "ZA_NAPRAVOU" // info: položky za zadní nápravou odlehčují přední
  | "V_MEZICH" // ok: vážený vůz, celek i nápravy v mezích
  | "CELKEM_OK"; // ok: bez vážení, jen celková hmotnost v mezích

export interface PolozkaHmotnosti {
  id: string;
  /** Hmotnost jednoho kusu [kg], 0–3000; nebo místo ní objem kapaliny v litrech a látka. */
  hmotnostKg?: number;
  litru?: number;
  latka?: keyof typeof HUSTOTA_KG_L;
  /** Počet kusů (1–50), výchozí 1. */
  ks?: number;
  /** Vzdálenost těžiště od přední nápravy směrem dozadu [mm]; záporná = před přední nápravou. */
  polohaMm: number;
}

export interface VstupHmotnosti {
  /** Údaje z technického průkazu. */
  tp: {
    /** Největší povolená (technicky přípustná) hmotnost [kg], 1000–7500. */
    maxKg: number;
    /** Dovolené zatížení přední a zadní nápravy [kg], 300–5000 (volitelné, když je TP neuvádí). */
    maxPredniKg?: number;
    maxZadniKg?: number;
    /** Rozvor [mm], 1800–5500. */
    rozvorMm: number;
  };
  /** Základ: vůz zvážený po nápravách, nebo jen celková (provozní) hmotnost. */
  zaklad:
    | { druh: "vazeni"; predniKg: number; zadniKg: number }
    | { druh: "vazeniPredniCelkem"; predniKg: number; celkemKg: number }
    | { druh: "odhad"; celkemKg: number };
  /** Co přibude k základu (posádka, voda, zavazadla, vestavba, která při vážení nebyla ve voze). */
  polozky: PolozkaHmotnosti[];
  /** Nejmenší podíl přední nápravy na celkové hmotnosti podle výrobce vozu [%], 0–60 (volitelné). */
  minPredniProc?: number;
}

export interface VysledekPolozkyHmotnosti {
  id: string;
  celkemKg: number;
  /** Podíl na přední a zadní nápravě [kg]; přední může být záporný (položka za zadní nápravou). */
  predniKg: number;
  zadniKg: number;
}

export interface PolozkaKontrolyHmotnosti {
  kod: KodHmotnosti;
  druh: "blok" | "varovani" | "ok" | "info";
  hodnoty?: Record<string, number>;
}

export interface VysledekHmotnosti {
  stav: "ok";
  celkemKg: number;
  rezervaKg: number;
  /** Zatížení náprav [kg]; null, když základ není vážení po nápravách. */
  predniKg: number | null;
  zadniKg: number | null;
  rezervaPredniKg: number | null;
  rezervaZadniKg: number | null;
  /** Podíl přední nápravy na celku [%]. */
  podilPredniProc: number | null;
  /** Kolik přibylo položkami [kg] a jak se rozložilo. */
  pridanoKg: number;
  pridanoPredniKg: number;
  pridanoZadniKg: number;
  polozky: VysledekPolozkyHmotnosti[];
  kontroly: PolozkaKontrolyHmotnosti[];
  souhrn: Record<PolozkaKontrolyHmotnosti["druh"], number>;
}

const chyba = (pole: string): Chyba => ({ stav: "chyba", hlasky: ["NEPLATNY_VSTUP"], pole });
const cislo = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const PORADI = { blok: 0, varovani: 1, ok: 2, info: 3 } as const;
const MAX_POLOZEK = 100;

/**
 * Rozložení položky na nápravy (momentová rovnováha k přední nápravě):
 * zadní = m · x ÷ rozvor, přední = m − zadní. Za zadní nápravou (x > rozvor) je přední záporná.
 */
export function rozlozeniNaNapravy(hmotnostKg: number, polohaMm: number, rozvorMm: number): { predniKg: number; zadniKg: number } {
  const zadniKg = (hmotnostKg * polohaMm) / rozvorMm;
  return { predniKg: hmotnostKg - zadniKg, zadniKg };
}

export function hmotnostANapravy(vstup: VstupHmotnosti): VysledekHmotnosti | Chyba {
  const v = (vstup ?? {}) as VstupHmotnosti;
  const tp = v.tp;
  if (!tp || typeof tp !== "object") return chyba("tp");
  if (!cislo(tp.maxKg, 1000, 7500)) return chyba("tp.maxKg");
  if (tp.maxPredniKg !== undefined && !cislo(tp.maxPredniKg, 300, 5000)) return chyba("tp.maxPredniKg");
  if (tp.maxZadniKg !== undefined && !cislo(tp.maxZadniKg, 300, 5000)) return chyba("tp.maxZadniKg");
  if (!cislo(tp.rozvorMm, 1800, 5500)) return chyba("tp.rozvorMm");
  const z0 = v.zaklad;
  if (!z0 || typeof z0 !== "object") return chyba("zaklad");
  // Vážení „nejdřív přední kola, pak celý vůz“: zadní dopočte engine.
  if (z0.druh === "vazeniPredniCelkem") {
    if (!cislo(z0.predniKg, 200, 5000)) return chyba("zaklad.predniKg");
    if (!cislo(z0.celkemKg, 400, 7500) || z0.celkemKg - z0.predniKg < 200) return chyba("zaklad.celkemKg");
  }
  const z = z0.druh === "vazeniPredniCelkem" ? { druh: "vazeni" as const, predniKg: z0.predniKg, zadniKg: z0.celkemKg - z0.predniKg } : z0;
  if (z.druh === "vazeni") {
    if (!cislo(z.predniKg, 200, 5000)) return chyba("zaklad.predniKg");
    if (!cislo(z.zadniKg, 200, 5000)) return chyba("zaklad.zadniKg");
  } else if (z.druh === "odhad") {
    if (!cislo(z.celkemKg, 500, 7500)) return chyba("zaklad.celkemKg");
  } else return chyba("zaklad.druh");
  if (!Array.isArray(v.polozky) || v.polozky.length > MAX_POLOZEK) return chyba("polozky");
  const L = tp.rozvorMm;
  for (const [i, p] of v.polozky.entries()) {
    if (!p || typeof p !== "object" || typeof p.id !== "string") return chyba(`polozky[${i}]`);
    if (p.litru !== undefined || p.latka !== undefined) {
      if (p.hmotnostKg !== undefined) return chyba(`polozky[${i}].hmotnostKg`);
      if (!cislo(p.litru, 0, 1000)) return chyba(`polozky[${i}].litru`);
      if (p.latka !== "nafta" && p.latka !== "voda") return chyba(`polozky[${i}].latka`);
    } else if (!cislo(p.hmotnostKg, 0, 3000)) return chyba(`polozky[${i}].hmotnostKg`);
    if (p.ks !== undefined && !(Number.isInteger(p.ks) && p.ks >= 1 && p.ks <= 50)) return chyba(`polozky[${i}].ks`);
    // Poloha: před přední nápravou nejvýš 1,5 m, za zadní nejvýš 3,5 m (proti překlepu v jednotkách).
    if (!cislo(p.polohaMm, -1500, L + 3500)) return chyba(`polozky[${i}].polohaMm`);
  }
  if (v.minPredniProc !== undefined && !cislo(v.minPredniProc, 0, 60)) return chyba("minPredniProc");

  const polozky: VysledekPolozkyHmotnosti[] = v.polozky.map((p) => {
    const kus = p.litru !== undefined ? p.litru * HUSTOTA_KG_L[p.latka!] : p.hmotnostKg!;
    const m = kus * (p.ks ?? 1);
    const r = rozlozeniNaNapravy(m, p.polohaMm, L);
    return { id: p.id, celkemKg: m, predniKg: r.predniKg, zadniKg: r.zadniKg };
  });
  const pridanoKg = polozky.reduce((s, p) => s + p.celkemKg, 0);
  const pridanoPredniKg = polozky.reduce((s, p) => s + p.predniKg, 0);
  const pridanoZadniKg = polozky.reduce((s, p) => s + p.zadniKg, 0);

  const vazeni = z.druh === "vazeni";
  const zakladKg = vazeni ? z.predniKg + z.zadniKg : z.celkemKg;
  const celkemKg = zakladKg + pridanoKg;
  const predniKg = vazeni ? z.predniKg + pridanoPredniKg : null;
  const zadniKg = vazeni ? z.zadniKg + pridanoZadniKg : null;
  const rezervaPredniKg = predniKg !== null && tp.maxPredniKg !== undefined ? tp.maxPredniKg - predniKg : null;
  const rezervaZadniKg = zadniKg !== null && tp.maxZadniKg !== undefined ? tp.maxZadniKg - zadniKg : null;
  const podilPredniProc = predniKg !== null && celkemKg > 0 ? (predniKg / celkemKg) * 100 : null;

  const K: PolozkaKontrolyHmotnosti[] = [];
  if (celkemKg > tp.maxKg) K.push({ kod: "CELKEM_NAD", druh: "blok", hodnoty: { celkem: celkemKg, max: tp.maxKg, nad: celkemKg - tp.maxKg } });
  if (rezervaPredniKg !== null && rezervaPredniKg < 0)
    K.push({ kod: "PREDNI_NAD", druh: "blok", hodnoty: { naprava: predniKg!, max: tp.maxPredniKg!, nad: -rezervaPredniKg } });
  if (rezervaZadniKg !== null && rezervaZadniKg < 0)
    K.push({ kod: "ZADNI_NAD", druh: "blok", hodnoty: { naprava: zadniKg!, max: tp.maxZadniKg!, nad: -rezervaZadniKg } });
  if (podilPredniProc !== null && v.minPredniProc !== undefined && podilPredniProc < v.minPredniProc)
    K.push({ kod: "PREDNI_MALO", druh: "varovani", hodnoty: { podil: podilPredniProc, min: v.minPredniProc } });
  if (!K.some((k) => k.druh === "blok")) K.push({ kod: vazeni ? "V_MEZICH" : "CELKEM_OK", druh: "ok", hodnoty: { rezerva: tp.maxKg - celkemKg } });
  if (!vazeni) {
    K.push({ kod: "ODHAD", druh: "info", hodnoty: { ridic: RIDIC_KG } });
    if (tp.maxPredniKg !== undefined || tp.maxZadniKg !== undefined) K.push({ kod: "NAPRAVY_NEZNAME", druh: "info" });
  }
  if (tp.maxKg > HRANICE_B_KG || celkemKg > HRANICE_B_KG) K.push({ kod: "NAD_3500", druh: "info", hodnoty: { hranice: HRANICE_B_KG } });
  const za = polozky.filter((p) => p.predniKg < 0 && p.celkemKg > 0);
  if (za.length) K.push({ kod: "ZA_NAPRAVOU", druh: "info", hodnoty: { pocet: za.length, odlehceni: -za.reduce((s, p) => s + p.predniKg, 0) } });
  K.sort((a, b) => PORADI[a.druh] - PORADI[b.druh]);
  const souhrn = { blok: 0, varovani: 0, ok: 0, info: 0 };
  for (const k of K) souhrn[k.druh]++;

  return {
    stav: "ok",
    celkemKg,
    rezervaKg: tp.maxKg - celkemKg,
    predniKg,
    zadniKg,
    rezervaPredniKg,
    rezervaZadniKg,
    podilPredniProc,
    pridanoKg,
    pridanoPredniKg,
    pridanoZadniKg,
    polozky,
    kontroly: K,
    souhrn,
  };
}
