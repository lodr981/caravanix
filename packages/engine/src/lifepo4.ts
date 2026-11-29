// Nastavení nabíječů a BMS pro LiFePO4 (vlna 1, Radek 29. 11. 2026: „postup nastavení, komprese, podvody,
// co nepodcenit“; docs/KALKULACKY_ALFA.md, kapitola P). Čísla jen z karet K-LFP-0001 až 0012 a K-LEKCE-0002/0003/0019.

import { type Chyba, type Soustava } from "./alfa.ts";

/** K-LFP-0001: příklad Victron pro 12,8 V (25,6 V = dvojnásobek). */
export const ABSORPCE_12V = 14.2;
export const FLOAT_12V = 13.5;
/** K-LFP-0001 (podmínky): mez nabíjecího napětí článku EVE LF280K 3,65 V; 4 články = 14,6 V. */
export const MEZ_CLANKU_V = 3.65;
/** K-LFP-0002: doba absorpce Victron [h]. */
export const ABSORPCE_HODIN = 2;
/** K-LFP-0002 (podmínky): doporučený nabíjecí proud Victron 0,5C. */
export const DOPORUCENY_NABIJECI_C = 0.5;
/** K-LFP-0004: dolní mez nabíjení Victron +5 °C (článek EVE 0 °C, nikdy pod 0 °C); pod +15 °C Victron NG nejvýš 0,3C. */
export const MIN_TEPLOTA_VICTRON_C = 5;
export const CHLADNO_C = 15;
export const CHLADNO_MAX_C = 0.3;
/** K-LFP-0005: vyvažování aspoň 2 h absorpce měsíčně, silně cyklované 4–8 h. */
export const VYVAZENI_HODIN_MESICNE: readonly [number, number, number] = [2, 4, 8];
/** K-LFP-0010: Victron doporučuje trvalý odběr nejvýš 1C. */
export const MAX_ODBER_C = 1;

export type KodLifepo4 =
  | "ALTERNATOR_PRIMO" // blok: alternátor přímo na lithium bez omezení proudu (K-LFP-0012)
  | "NAD_MEZ_CLANKU" // blok: absorpce z datasheetu nad 3,65 V na článek (K-LFP-0001)
  | "TEPLOTA_POD_NULOU" // blok: dolní mez nabíjení z datasheetu pod 0 °C (K-LFP-0004)
  | "NABIJENI_NAD_DATASHEET" // varování: součet nabíjecích proudů nad max. nabíjecím proudem z datasheetu
  | "NABIJENI_NAD_05C" // info: součet nad 0,5C (doporučení Victron), bez datasheetu
  | "ODBER_NAD_BMS" // varování: trvalý odběr nad trvalým proudem z datasheetu (K-LFP-0010, K-LEKCE-0013)
  | "ODBER_NAD_1C" // varování: trvalý odběr nad 1C (Victron, K-LFP-0010)
  | "NAPETI_PRIKLAD" // info: napětí jsou příklad Victron, bez datasheetu (K-LFP-0001)
  | "NAPETI_DATASHEET" // ok: napětí z datasheetu
  | "KOMPENZACE_VYPNOUT" // info: teplotní kompenzace 0 mV/°C (K-LFP-0003)
  | "MRAZ_BLOKOVAT" // info: nabíjení pod mezí blokuje BMS (K-LFP-0004, K-LEKCE-0003)
  | "CHLADNO_PROUD" // info: pod +15 °C nejvýš 0,3C (Victron NG)
  | "VYVAZENI" // info: pravidelně do plna (K-LFP-0005)
  | "ODSTAVENI" // info: hotová baterie nabitá nebo odpojená (K-LFP-0006)
  | "CLANKY_SKLAD" // info: články 30–50 % (K-LFP-0007)
  | "CLANKY_SEVRENI" // info: životnost výrobce platí pro sevřené články (K-LFP-0008)
  | "KAPACITA_MERIT" // info: kapacitu doloží jen měření (K-LFP-0009)
  | "MOMENT" // info: utahovací moment podle výrobce (K-LFP-0011)
  | "BOOSTER_OK"; // ok: z alternátoru přes booster

export interface PolozkaLifepo4 {
  kod: KodLifepo4;
  druh: "blok" | "varovani" | "ok" | "info";
  hodnoty?: Record<string, number>;
}

export interface VstupLifepo4 {
  napeti: Soustava;
  /** Kapacita baterie [Ah], 10–2000. */
  kapacitaAh: number;
  /** hotová baterie s BMS, nebo vlastní baterie z článků s BMS. */
  typ: "hotova" | "clanky";
  /** Hodnoty z datasheetu baterie (každá volitelná). */
  datasheet?: {
    absorpceV?: number;
    floatV?: number;
    maxNabijeciA?: number;
    trvalyProudA?: number;
    minTeplotaNabijeniC?: number;
  };
  /** Nabíjecí proudy jednotlivých nabíječů [A] (0 = není). */
  nabijece: { solarA: number; boosterA: number; nabijeckaA: number; menicNabijeckaA: number };
  /** Alternátor nabíjí obytnou baterii přímo (oddělovací relé), bez boosteru. */
  alternatorPrimo: boolean;
  /** Největší trvalý odběr z baterie [A] (např. z průvodce zapojením), volitelný. */
  trvalyOdberA?: number;
}

export interface NastaveniLifepo4 {
  stav: "ok";
  /** Počet článků v sérii (4 / 8). */
  clanku: number;
  absorpceV: number;
  floatV: number;
  /** Bulk = absorpce, storage = float (K-LFP-0001). */
  bulkV: number;
  storageV: number;
  zdrojNapeti: "datasheet" | "priklad";
  absorpceHodin: number;
  kompenzaceMvC: 0;
  minTeplotaNabijeniC: number;
  /** Součet nabíjecích proudů [A] a v násobcích C. */
  nabijeciA: number;
  nabijeciC: number;
  /** Nejvyšší nabíjecí proud pod +15 °C podle Victron NG (0,3C) [A]. */
  chladnoMaxA: number;
  /** Nejvyšší trvalý odběr: menší z datasheetu a 1C [A]. */
  maxOdberA: number;
  polozky: PolozkaLifepo4[];
  souhrn: Record<PolozkaLifepo4["druh"], number>;
}

const chyba = (pole: string): Chyba => ({ stav: "chyba", hlasky: ["NEPLATNY_VSTUP"], pole });
const cislo = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const PORADI = { blok: 0, varovani: 1, ok: 2, info: 3 } as const;

export function nastaveniLifepo4(vstup: VstupLifepo4): NastaveniLifepo4 | Chyba {
  const v = (vstup ?? {}) as VstupLifepo4;
  if (v.napeti !== 12 && v.napeti !== 24) return chyba("napeti");
  if (!cislo(v.kapacitaAh, 10, 2000)) return chyba("kapacitaAh");
  if (v.typ !== "hotova" && v.typ !== "clanky") return chyba("typ");
  if (typeof v.alternatorPrimo !== "boolean") return chyba("alternatorPrimo");
  const n = v.nabijece;
  if (!n || typeof n !== "object") return chyba("nabijece");
  for (const k of ["solarA", "boosterA", "nabijeckaA", "menicNabijeckaA"] as const) if (!cislo(n[k], 0, 1000)) return chyba(`nabijece.${k}`);
  if (v.trvalyOdberA !== undefined && !cislo(v.trvalyOdberA, 0, 2000)) return chyba("trvalyOdberA");
  const k = v.napeti === 24 ? 2 : 1;
  if (v.datasheet !== undefined && (v.datasheet === null || typeof v.datasheet !== "object" || Array.isArray(v.datasheet))) return chyba("datasheet");
  const d = v.datasheet ?? {};
  // Rozsahy jen proti překlepu (ne bezpečnostní meze; mez článku hlídá NAD_MEZ_CLANKU).
  if (d.absorpceV !== undefined && !cislo(d.absorpceV, 12 * k, 15.5 * k)) return chyba("datasheet.absorpceV");
  if (d.floatV !== undefined && !cislo(d.floatV, 12 * k, 15.5 * k)) return chyba("datasheet.floatV");
  // Float nesmí být nad absorpcí – i nad výchozí absorpcí, když datasheet uvádí jen float (nález testera P1, P2).
  if (d.floatV !== undefined && d.floatV > (d.absorpceV ?? ABSORPCE_12V * k)) return chyba("datasheet.floatV");
  if (d.maxNabijeciA !== undefined && !cislo(d.maxNabijeciA, 1, 2000)) return chyba("datasheet.maxNabijeciA");
  if (d.trvalyProudA !== undefined && !cislo(d.trvalyProudA, 1, 2000)) return chyba("datasheet.trvalyProudA");
  if (d.minTeplotaNabijeniC !== undefined && !cislo(d.minTeplotaNabijeniC, -40, 30)) return chyba("datasheet.minTeplotaNabijeniC");

  const clanku = 4 * k;
  const absorpceV = d.absorpceV ?? ABSORPCE_12V * k;
  const floatV = d.floatV ?? Math.min(FLOAT_12V * k, absorpceV);
  const zdrojNapeti = d.absorpceV !== undefined || d.floatV !== undefined ? "datasheet" : "priklad";
  const minTeplota = d.minTeplotaNabijeniC ?? MIN_TEPLOTA_VICTRON_C;
  const nabijeciA = n.solarA + n.boosterA + n.nabijeckaA + n.menicNabijeckaA;
  const nabijeciC = nabijeciA / v.kapacitaAh;
  const maxOdberA = Math.min(MAX_ODBER_C * v.kapacitaAh, d.trvalyProudA ?? Number.POSITIVE_INFINITY);

  const P: PolozkaLifepo4[] = [];
  if (v.alternatorPrimo) P.push({ kod: "ALTERNATOR_PRIMO", druh: "blok" });
  if (absorpceV > MEZ_CLANKU_V * clanku + 1e-9) P.push({ kod: "NAD_MEZ_CLANKU", druh: "blok", hodnoty: { absorpce: absorpceV, mez: MEZ_CLANKU_V * clanku } });
  if (minTeplota < 0) P.push({ kod: "TEPLOTA_POD_NULOU", druh: "blok", hodnoty: { teplota: minTeplota } });
  if (d.maxNabijeciA !== undefined && nabijeciA > d.maxNabijeciA) P.push({ kod: "NABIJENI_NAD_DATASHEET", druh: "varovani", hodnoty: { nabijeni: nabijeciA, max: d.maxNabijeciA } });
  if (v.trvalyOdberA !== undefined && d.trvalyProudA !== undefined && v.trvalyOdberA > d.trvalyProudA)
    P.push({ kod: "ODBER_NAD_BMS", druh: "varovani", hodnoty: { odber: v.trvalyOdberA, bms: d.trvalyProudA } });
  if (v.trvalyOdberA !== undefined && v.trvalyOdberA > MAX_ODBER_C * v.kapacitaAh)
    P.push({ kod: "ODBER_NAD_1C", druh: "varovani", hodnoty: { odber: v.trvalyOdberA, max: MAX_ODBER_C * v.kapacitaAh } });
  if (zdrojNapeti === "datasheet") P.push({ kod: "NAPETI_DATASHEET", druh: "ok", hodnoty: { absorpce: absorpceV, float: floatV } });
  if (n.boosterA > 0 && !v.alternatorPrimo) P.push({ kod: "BOOSTER_OK", druh: "ok" });
  if (zdrojNapeti === "priklad") P.push({ kod: "NAPETI_PRIKLAD", druh: "info", hodnoty: { absorpce: absorpceV, float: floatV } });
  if (d.maxNabijeciA === undefined && nabijeciC > DOPORUCENY_NABIJECI_C + 1e-9)
    P.push({ kod: "NABIJENI_NAD_05C", druh: "info", hodnoty: { nabijeni: nabijeciA, doporuceno: DOPORUCENY_NABIJECI_C * v.kapacitaAh } });
  P.push({ kod: "KOMPENZACE_VYPNOUT", druh: "info" });
  P.push({ kod: "MRAZ_BLOKOVAT", druh: "info", hodnoty: { teplota: minTeplota } });
  P.push({ kod: "CHLADNO_PROUD", druh: "info", hodnoty: { teplota: CHLADNO_C, max: CHLADNO_MAX_C * v.kapacitaAh } });
  P.push({ kod: "VYVAZENI", druh: "info", hodnoty: { hodin: VYVAZENI_HODIN_MESICNE[0], hodinOd: VYVAZENI_HODIN_MESICNE[1], hodinDo: VYVAZENI_HODIN_MESICNE[2] } });
  P.push({ kod: v.typ === "hotova" ? "ODSTAVENI" : "CLANKY_SKLAD", druh: "info" });
  if (v.typ === "clanky") P.push({ kod: "CLANKY_SEVRENI", druh: "info" });
  P.push({ kod: "KAPACITA_MERIT", druh: "info" });
  P.push({ kod: "MOMENT", druh: "info" });

  const polozky = P.map((p, i) => ({ p, i }))
    .sort((a, b) => PORADI[a.p.druh] - PORADI[b.p.druh] || a.i - b.i)
    .map((x) => x.p);
  const souhrn = { blok: 0, varovani: 0, ok: 0, info: 0 };
  for (const p of polozky) souhrn[p.druh]++;
  return {
    stav: "ok",
    clanku,
    absorpceV,
    floatV,
    bulkV: absorpceV,
    storageV: floatV,
    zdrojNapeti,
    absorpceHodin: ABSORPCE_HODIN,
    kompenzaceMvC: 0,
    minTeplotaNabijeniC: minTeplota,
    nabijeciA,
    nabijeciC,
    chladnoMaxA: CHLADNO_MAX_C * v.kapacitaAh,
    maxOdberA,
    polozky,
    souhrn,
  };
}
