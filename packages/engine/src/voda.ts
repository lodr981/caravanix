// Plánovač vody (vlna 2, Radek 30. 11. 2026: „čistá a odpadní voda“; docs/KALKULACKY_ALFA.md, kapitola R).
// Jen aritmetika ze zadané spotřeby; výchozí hodnoty spotřeby nastavuje web z karet K-VODA.

import { type Chyba, type Soustava } from "./alfa.ts";

/** K-VODA: hustota vody pro přepočet na hmotnost [kg/l]. */
export const HUSTOTA_VODY_KG_L = 1;
/** K-VODA-0010: nouzové minimum pro pití, vaření a hygienu 15–20 l na osobu a den (UBA, WHO). */
export const MINIMUM_L_OSOBA_DEN = 15;

export interface VstupVody {
  /** Počet osob 1–12 a dní na cestě 1–60. */
  osoby: number;
  dni: number;
  /** Spotřeba na osobu a den [l], každá 0–100. Pití a vaření do šedé nádrže nejde, nádobí a mytí ano. */
  pitiL: number;
  vareniL: number;
  nadobiL: number;
  mytiL: number;
  /** Pitnou vodu vozíte v lahvích (nebere se z nádrže). */
  pitiZLahvi?: boolean;
  /** Sprcha: sprch na osobu a den 0–3 (např. 0,5 = obden), minut 0–30, průtok hlavice [l/min] 0–20. */
  sprcha: { naOsobuDenne: number; minut: number; prutokLMin: number };
  /** Toaleta: kazetová se splachováním z nádrže, nebo bez vody (separační, žádná). */
  wc: { druh: "kazeta" | "bezVody"; splachnutiL?: number; splachnutiNaOsobuDenne?: number };
  /** Objemy [l]: čistá 0–1000, šedá 0–1000, bojler 0–100 (počítá se do hmotnosti plného vozu). */
  nadrze: { cistaL: number; sedaL: number; bojlerL?: number };
  /** Tlakové čerpadlo (volitelné): průtok [l/min] 1–40, proud [A] 0–30. */
  cerpadlo?: { prutokLMin: number; proudA: number; napeti: Soustava };
}

export type KodVody =
  | "CISTA_DOCHAZI" // info: čistá nádrž nevystačí na celou cestu, dolévat
  | "SEDA_DRIV" // varování: šedá nádrž bude plná dřív, než dojde čistá
  | "BEZ_SEDE" // varování: šedá voda vzniká, ale šedá nádrž chybí (0 l)
  | "SPRCHA_VETSINA" // info: sprcha bere víc než polovinu vody
  | "POD_MINIMEM" // varování: celkem (i s vodou z lahví) méně než nouzové minimum 15 l na osobu a den (K-VODA-0010)
  | "VYSTACI" // ok: čistá vystačí na celou cestu
  | "CERPADLO_PRUTOK"; // info: průtok čerpadla je při 0 bar, u kohoutku teče méně

export interface PolozkaVody {
  kod: KodVody;
  druh: "blok" | "varovani" | "ok" | "info";
  hodnoty?: Record<string, number>;
}

export interface VysledekVody {
  stav: "ok";
  /** Spotřeba z nádrže čisté vody za den [l] a rozpad podle účelu (celá posádka). */
  cistaDenneL: number;
  rozpad: { piti: number; vareni: number; nadobi: number; myti: number; sprcha: number; wc: number };
  /** Spotřeba na osobu a den [l] včetně pitné vody z lahví. */
  naOsobuDenneL: number;
  /** Šedá voda za den [l] (nádobí, mytí, sprcha). */
  sedaDenneL: number;
  /** Na kolik dní vystačí plná čistá nádrž a za kolik dní se naplní šedá (null = nikdy). */
  dniCista: number | null;
  dniSeda: number | null;
  /** Kolik vody na celou cestu [l] a kolikrát čistou nádrž dolít. */
  naCestuL: number;
  doliti: number;
  /** Hmotnost plné čisté nádrže s bojlerem a plné šedé nádrže [kg]. */
  hmotnostCistaKg: number;
  hmotnostSedaKg: number;
  /** Průběh po dnech: hladina na konci dne (0–1 objemu) a co se ten den udělalo na začátku (dolít čistou, vylít šedou). */
  dnyPrubeh: { den: number; cista: number; seda: number; doliti: boolean; vyliti: boolean }[];
  /** Čerpadlo: minut chodu za den a energie [Wh/den]; null bez čerpadla. */
  cerpadloMinDenne: number | null;
  cerpadloWhDenne: number | null;
  polozky: PolozkaVody[];
  souhrn: Record<PolozkaVody["druh"], number>;
}

const chyba = (pole: string): Chyba => ({ stav: "chyba", hlasky: ["NEPLATNY_VSTUP"], pole });
const cislo = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const PORADI = { blok: 0, varovani: 1, ok: 2, info: 3 } as const;

export function planVody(vstup: VstupVody): VysledekVody | Chyba {
  const v = (vstup ?? {}) as VstupVody;
  if (!(Number.isInteger(v.osoby) && v.osoby >= 1 && v.osoby <= 12)) return chyba("osoby");
  if (!(Number.isInteger(v.dni) && v.dni >= 1 && v.dni <= 60)) return chyba("dni");
  for (const k of ["pitiL", "vareniL", "nadobiL", "mytiL"] as const) if (!cislo(v[k], 0, 100)) return chyba(k);
  if (v.pitiZLahvi !== undefined && typeof v.pitiZLahvi !== "boolean") return chyba("pitiZLahvi");
  const s = v.sprcha;
  if (!s || typeof s !== "object") return chyba("sprcha");
  if (!cislo(s.naOsobuDenne, 0, 3)) return chyba("sprcha.naOsobuDenne");
  if (!cislo(s.minut, 0, 30)) return chyba("sprcha.minut");
  if (!cislo(s.prutokLMin, 0, 20)) return chyba("sprcha.prutokLMin");
  const w = v.wc;
  if (!w || typeof w !== "object" || (w.druh !== "kazeta" && w.druh !== "bezVody")) return chyba("wc");
  if (w.druh === "kazeta") {
    if (!cislo(w.splachnutiL, 0, 3)) return chyba("wc.splachnutiL");
    if (!cislo(w.splachnutiNaOsobuDenne, 0, 20)) return chyba("wc.splachnutiNaOsobuDenne");
  }
  const n = v.nadrze;
  if (!n || typeof n !== "object") return chyba("nadrze");
  if (!cislo(n.cistaL, 0, 1000)) return chyba("nadrze.cistaL");
  if (!cislo(n.sedaL, 0, 1000)) return chyba("nadrze.sedaL");
  if (n.bojlerL !== undefined && !cislo(n.bojlerL, 0, 100)) return chyba("nadrze.bojlerL");
  const c = v.cerpadlo;
  if (c !== undefined) {
    if (!c || typeof c !== "object") return chyba("cerpadlo");
    if (!cislo(c.prutokLMin, 1, 40)) return chyba("cerpadlo.prutokLMin");
    if (!cislo(c.proudA, 0, 30)) return chyba("cerpadlo.proudA");
    if (c.napeti !== 12 && c.napeti !== 24) return chyba("cerpadlo.napeti");
  }

  const o = v.osoby;
  const rozpad = {
    piti: v.pitiZLahvi ? 0 : o * v.pitiL,
    vareni: o * v.vareniL,
    nadobi: o * v.nadobiL,
    myti: o * v.mytiL,
    sprcha: o * s.naOsobuDenne * s.minut * s.prutokLMin,
    wc: w.druh === "kazeta" ? o * w.splachnutiNaOsobuDenne! * w.splachnutiL! : 0,
  };
  const cistaDenneL = rozpad.piti + rozpad.vareni + rozpad.nadobi + rozpad.myti + rozpad.sprcha + rozpad.wc;
  const sedaDenneL = rozpad.nadobi + rozpad.myti + rozpad.sprcha;
  const dniCista = cistaDenneL > 0 ? n.cistaL / cistaDenneL : null;
  const dniSeda = sedaDenneL > 0 ? n.sedaL / sedaDenneL : null;
  const naCestuL = cistaDenneL * v.dni;
  const hmotnostCistaKg = (n.cistaL + (n.bojlerL ?? 0)) * HUSTOTA_VODY_KG_L;
  const hmotnostSedaKg = n.sedaL * HUSTOTA_VODY_KG_L;
  // Čerpadlo tlačí všechnu vodu z nádrže (pitnou z lahví ne).
  const cerpadloMinDenne = c ? cistaDenneL / c.prutokLMin : null;
  const cerpadloWhDenne = c && cerpadloMinDenne !== null ? (c.proudA * c.napeti * cerpadloMinDenne) / 60 : null;

  // Průběh: začíná se s plnou čistou a prázdnou šedou; dolévá se, když by čistá na den nestačila, vylévá, když by šedá přetekla.
  const dnyPrubeh: VysledekVody["dnyPrubeh"] = [];
  let cista = n.cistaL;
  let seda = 0;
  for (let den = 1; den <= v.dni; den++) {
    const doliti = n.cistaL > 0 && cista + 1e-9 < cistaDenneL;
    if (doliti) cista = n.cistaL;
    const vyliti = n.sedaL > 0 && seda + sedaDenneL > n.sedaL + 1e-9;
    if (vyliti) seda = 0;
    cista = Math.max(0, cista - cistaDenneL);
    seda = n.sedaL > 0 ? Math.min(n.sedaL, seda + sedaDenneL) : 0;
    dnyPrubeh.push({ den, cista: n.cistaL > 0 ? cista / n.cistaL : 0, seda: n.sedaL > 0 ? seda / n.sedaL : 0, doliti, vyliti });
  }

  // Kolikrát dolít = kolikrát to při dolévání „dřív, než dojde“ vyjde v průběhu po dnech.
  const doliti = dnyPrubeh.filter((d) => d.doliti).length;

  const P: PolozkaVody[] = [];
  const naOsobu = (cistaDenneL + (v.pitiZLahvi ? o * v.pitiL : 0)) / o;
  if (naOsobu < MINIMUM_L_OSOBA_DEN) P.push({ kod: "POD_MINIMEM", druh: "varovani", hodnoty: { naOsobu, minimum: MINIMUM_L_OSOBA_DEN, minimumDo: 20 } });
  if (sedaDenneL > 0 && n.sedaL === 0) P.push({ kod: "BEZ_SEDE", druh: "varovani", hodnoty: { seda: sedaDenneL } });
  // Jen když se šedá naplní ještě během cesty (nález stavitele stránky 30. 11.).
  else if (dniSeda !== null && dniCista !== null && dniSeda < dniCista - 1e-9 && dniSeda < v.dni - 1e-9)
    P.push({ kod: "SEDA_DRIV", druh: "varovani", hodnoty: { dniSeda, dniCista } });
  if (dniCista !== null && dniCista < v.dni) P.push({ kod: "CISTA_DOCHAZI", druh: "info", hodnoty: { dniCista, doliti, dni: v.dni } });
  else P.push({ kod: "VYSTACI", druh: "ok", hodnoty: { dni: v.dni } });
  if (cistaDenneL > 0 && rozpad.sprcha / cistaDenneL > 0.5) P.push({ kod: "SPRCHA_VETSINA", druh: "info", hodnoty: { podil: (rozpad.sprcha / cistaDenneL) * 100 } });
  if (c) P.push({ kod: "CERPADLO_PRUTOK", druh: "info", hodnoty: { prutok: c.prutokLMin } });
  P.sort((a, b) => PORADI[a.druh] - PORADI[b.druh]);
  const souhrn = { blok: 0, varovani: 0, ok: 0, info: 0 };
  for (const p of P) souhrn[p.druh]++;

  return {
    stav: "ok",
    cistaDenneL,
    rozpad,
    naOsobuDenneL: (cistaDenneL + (v.pitiZLahvi ? o * v.pitiL : 0)) / o,
    sedaDenneL,
    dniCista,
    dniSeda,
    naCestuL,
    doliti,
    hmotnostCistaKg,
    hmotnostSedaKg,
    dnyPrubeh,
    cerpadloMinDenne,
    cerpadloWhDenne,
    polozky: P,
    souhrn,
  };
}
