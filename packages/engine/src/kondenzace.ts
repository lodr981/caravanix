// Izolace a kondenzace (vlna 2, Radek 30. 11. 2026: „správná izolace a kondenzace z mnoha zdrojů“;
// docs/KALKULACKY_ALFA.md, kapitola S). Ustálený stav, jednorozměrně: teplota stěnou z tepelných odporů,
// rosný bod Magnusovým vzorcem, difuze páry Glaserovou metodou (EN ISO 13788 jen odkazem).
// Konstanty z karet K-IZOL.

import { type Chyba } from "./alfa.ts";

/** K-IZOL: Magnusův vzorec nad vodou (Vaisala, −20 až +50 °C): p = A · 10^(m·t ÷ (t + Tn)) [hPa]. */
export const MAGNUS_A_HPA = 6.116441;
export const MAGNUS_M = 7.591386;
export const MAGNUS_TN_C = 240.7263;
/** K-IZOL: povrchové odpory EN ISO 6946 [m²·K/W]: vnitřní podle směru toku tepla, vnější. */
export const RSI: Record<SmerToku, number> = { stena: 0.13, strop: 0.1, podlaha: 0.17 };
export const RSE = 0.04;
/** K-IZOL-0017: difuzní vodivost vzduchu pro páru δ0 [kg/(m·s·Pa)] (DIN 4108-3). */
export const DELTA0 = 2e-10;
/** K-IZOL-0018: měřítko z budov: kondenzát u nenasákavých vrstev nejvýš 0,5 kg/m² za 90denní období. */
export const MERITKO_KG_M2 = 0.5;
export const OBDOBI_DNI = 90;
/** Rozhodnutí 30. 11. 2026 (rešerše bez čísla): plech karoserie páru nepropustí a tepelně neizoluje. */
export const SD_PLECHU_M = 1e5;

/** Směr toku tepla: stěna vodorovně, strop nahoru, podlaha dolů. */
export type SmerToku = "stena" | "strop" | "podlaha";

export interface VrstvaSkladby {
  id: string;
  /** Tloušťka [mm], 0,01–500. */
  tloustkaMm: number;
  /** Návrhová tepelná vodivost λ [W/(m·K)], 0,01–400 (plech je vodivý, odpor zanedbatelný). */
  lambda: number;
  /** Faktor difuzního odporu μ [–], 1–10 000 000, nebo přímo sd [m] (má přednost). */
  mu?: number;
  sdM?: number;
}

export interface VstupKondenzace {
  /** Vnitřní vzduch: teplota [°C] −10 až 40, relativní vlhkost [%] 1–100. */
  vnitrniC: number;
  vlhkostProc: number;
  /** Venkovní teplota [°C], −40 až 40. */
  venkovniC: number;
  /** Venkovní relativní vlhkost [%] 1–100, výchozí 80. */
  venkovniVlhkostProc?: number;
  /** Vrstvy od interiéru ven (obklad … plech), 1–10. */
  skladba: VrstvaSkladby[];
  smer: SmerToku;
  /** Venku je plech karoserie (výchozí ano): přidá se parotěsná vrstva bez tepelného odporu. */
  plech?: boolean;
  /** Plocha této skladby [m²] 0–100, volitelná: pak i tepelná ztráta. */
  plochaM2?: number;
}

export interface RozhraniSkladby {
  /** Vzdálenost od vnitřního povrchu [mm]. */
  hloubkaMm: number;
  teplotaC: number;
  /** Tlak nasycené páry při této teplotě a tlak páry podle Glasera [Pa]. */
  nasycenyPa: number;
  parPa: number;
  /** Součet sd od interiéru po toto rozhraní [m]. */
  sdOdVnitrkuM: number;
}

export type KodKondenzace =
  | "POVRCH_ROSI" // blok: vnitřní povrch je pod rosným bodem (rosí se a plesniví)
  | "KONDENZACE_NAD_MERITKEM" // varování: Glaser: za 90 dní víc než 0,5 kg/m² (měřítko z budov, K-IZOL-0018)
  | "MALO_PAROZABRANY" // varování: na teplé straně roviny rosného bodu malé sd (pára dojde k plechu)
  | "KONDENZACE_POD_MERITKEM" // info: trochu kondenzátu, pod měřítkem; ven přes plech nevyschne
  | "BEZ_KONDENZACE" // ok
  | "PROUDENI" // info: netěsnosti a proudění vzduchu přenesou víc vlhkosti než difuze
  | "ROSNY_BOD_VE_STENE"; // info: kde ve skladbě teplota klesne pod rosný bod vnitřního vzduchu

export interface PolozkaKondenzace {
  kod: KodKondenzace;
  druh: "blok" | "varovani" | "ok" | "info";
  hodnoty?: Record<string, number>;
}

export interface VysledekKondenzace {
  stav: "ok";
  rosnyBodC: number;
  /** Tlak páry uvnitř a venku [Pa]. */
  parVnitrniPa: number;
  parVenkovniPa: number;
  /** Tepelný odpor skladby bez povrchových odporů a celkový [m²·K/W], U [W/(m²·K)]. */
  odporSkladby: number;
  odporCelkem: number;
  u: number;
  teplotaPovrchuC: number;
  /** Relativní vlhkost vzduchu u vnitřního povrchu [%]. */
  vlhkostUPovrchuProc: number;
  /** Rozhraní: vnitřní povrch, mezi vrstvami, vnější povrch (počet vrstev + 1). */
  rozhrani: RozhraniSkladby[];
  /** Hloubka [mm], kde teplota klesne pod rosný bod vnitřního vzduchu; null, když nikde. */
  hloubkaRosnehoBoduMm: number | null;
  /** Pásmo skladby pod rosným bodem vnitřního vzduchu [mm od interiéru]: sem nesmí vlhký vzduch dojít. */
  zonaPodRosnymBodemMm: { od: number; do: number } | null;
  /** Kondenzace podle Glasera: index rozhraní a množství [g/(m²·den)]; prázdné, když žádná. */
  kondenzace: { rozhrani: number; gNaM2Den: number }[];
  /** Kondenzát za 90denní období [kg/m²] (měřítko K-IZOL-0018). */
  kondenzatZaObdobiKgM2: number;
  /** Tepelná ztráta prostupem [W], když je zadaná plocha. */
  ztrataW: number | null;
  polozky: PolozkaKondenzace[];
  souhrn: Record<PolozkaKondenzace["druh"], number>;
}

const chyba = (pole: string): Chyba => ({ stav: "chyba", hlasky: ["NEPLATNY_VSTUP"], pole });
const cislo = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const PORADI = { blok: 0, varovani: 1, ok: 2, info: 3 } as const;
const DEN_S = 86400;

/** Tlak nasycené vodní páry [Pa] (Magnus, K-IZOL). */
export function tlakNasycenePary(teplotaC: number): number {
  return MAGNUS_A_HPA * 100 * Math.pow(10, (MAGNUS_M * teplotaC) / (teplotaC + MAGNUS_TN_C));
}

/** Rosný bod [°C] z teploty a relativní vlhkosti (inverze Magnusova vzorce). */
export function rosnyBod(teplotaC: number, vlhkostProc: number): number {
  const pHpa = (tlakNasycenePary(teplotaC) * vlhkostProc) / 100 / 100;
  const l = Math.log10(pHpa / MAGNUS_A_HPA);
  return (MAGNUS_TN_C * l) / (MAGNUS_M - l);
}

/** sd vrstvy [m]: zadané sd, jinak μ · d (jedno z nich je povinné). */
const sdVrstvy = (v: VrstvaSkladby) => v.sdM ?? v.mu! * (v.tloustkaMm / 1000);

export function kondenzace(vstup: VstupKondenzace): VysledekKondenzace | Chyba {
  const v = (vstup ?? {}) as VstupKondenzace;
  if (!cislo(v.vnitrniC, -10, 40)) return chyba("vnitrniC");
  if (!cislo(v.vlhkostProc, 1, 100)) return chyba("vlhkostProc");
  if (!cislo(v.venkovniC, -40, 40)) return chyba("venkovniC");
  if (v.venkovniVlhkostProc !== undefined && !cislo(v.venkovniVlhkostProc, 1, 100)) return chyba("venkovniVlhkostProc");
  if (v.smer !== "stena" && v.smer !== "strop" && v.smer !== "podlaha") return chyba("smer");
  if (!Array.isArray(v.skladba) || v.skladba.length < 1 || v.skladba.length > 10) return chyba("skladba");
  for (const [i, l] of v.skladba.entries()) {
    if (!l || typeof l !== "object" || typeof l.id !== "string") return chyba(`skladba[${i}]`);
    if (!cislo(l.tloustkaMm, 0.01, 500)) return chyba(`skladba[${i}].tloustkaMm`);
    if (!cislo(l.lambda, 0.01, 400)) return chyba(`skladba[${i}].lambda`);
    // Difuzní odpor musí být zadaný (μ nebo sd): bez něj by vrstva tiše propouštěla páru jako vzduch (nález testera 30. 11.).
    if (l.mu === undefined && l.sdM === undefined) return chyba(`skladba[${i}].mu`);
    if (l.mu !== undefined && !cislo(l.mu, 1, 1e7)) return chyba(`skladba[${i}].mu`);
    if (l.sdM !== undefined && !cislo(l.sdM, 0, 1e5)) return chyba(`skladba[${i}].sdM`);
  }
  if (v.plochaM2 !== undefined && !cislo(v.plochaM2, 0, 100)) return chyba("plochaM2");
  if (v.plech !== undefined && typeof v.plech !== "boolean") return chyba("plech");
  const vrstvy: VrstvaSkladby[] = v.plech === false ? v.skladba : [...v.skladba, { id: "plech", tloustkaMm: 0, lambda: 1, sdM: SD_PLECHU_M }];

  const ti = v.vnitrniC;
  const te = v.venkovniC;
  const rsi = RSI[v.smer];
  const odpory = vrstvy.map((l) => l.tloustkaMm / 1000 / l.lambda);
  const odporSkladby = odpory.reduce((s, r) => s + r, 0);
  const odporCelkem = rsi + odporSkladby + RSE;
  const u = 1 / odporCelkem;
  const tok = (ti - te) / odporCelkem; // W/m²

  const parVnitrniPa = (tlakNasycenePary(ti) * v.vlhkostProc) / 100;
  const parVenkovniPa = (tlakNasycenePary(te) * (v.venkovniVlhkostProc ?? 80)) / 100;
  const rb = rosnyBod(ti, v.vlhkostProc);

  // Rozhraní: teploty z odporů, sd kumulativně.
  const sd = vrstvy.map(sdVrstvy);
  const sdCelkem = sd.reduce((s, x) => s + x, 0);
  const rozhrani: RozhraniSkladby[] = [];
  let r = rsi;
  let hloubka = 0;
  let sdKum = 0;
  for (let i = 0; i <= vrstvy.length; i++) {
    const t = ti - tok * r;
    rozhrani.push({ hloubkaMm: hloubka, teplotaC: t, nasycenyPa: tlakNasycenePary(t), parPa: 0, sdOdVnitrkuM: sdKum });
    if (i < vrstvy.length) {
      r += odpory[i]!;
      hloubka += vrstvy[i]!.tloustkaMm;
      sdKum += sd[i]!;
    }
  }

  // Glaser: tlak páry je v souřadnici sd lomená čára pod nasycením; kondenzační rozhraní hledáme
  // jako dolní konvexní obálku bodů (sd, min(p_nas)) mezi vnitřkem a venkem (tečnová konstrukce).
  const body = [
    { x: 0, p: parVnitrniPa, idx: -1 },
    ...rozhrani.map((z, idx) => ({ x: z.sdOdVnitrkuM, p: z.nasycenyPa, idx })),
    { x: sdCelkem, p: parVenkovniPa, idx: -2 },
  ];
  // Dolní obálka (monotónní řetězec) přes body seřazené podle x.
  const obalka: typeof body = [];
  for (const b of body) {
    while (obalka.length >= 2) {
      const a = obalka[obalka.length - 2]!;
      const c = obalka[obalka.length - 1]!;
      // c vyhodit, když leží nad spojnicí a–b (nebo na ní).
      const kriz = (c.x - a.x) * (b.p - a.p) - (c.p - a.p) * (b.x - a.x);
      if (kriz <= 0) obalka.pop();
      else break;
    }
    obalka.push(b);
  }
  // Tlak páry na každém rozhraní = lineární interpolace obálky.
  const pAt = (x: number) => {
    for (let k = 0; k < obalka.length - 1; k++) {
      const a = obalka[k]!;
      const b = obalka[k + 1]!;
      if (x >= a.x - 1e-12 && x <= b.x + 1e-12) return b.x - a.x < 1e-12 ? Math.min(a.p, b.p) : a.p + ((b.p - a.p) * (x - a.x)) / (b.x - a.x);
    }
    return parVenkovniPa;
  };
  for (const z of rozhrani) z.parPa = Math.min(pAt(z.sdOdVnitrkuM), z.nasycenyPa);
  // Kondenzace na vnitřních bodech obálky, kde se mění sklon (přítok − odtok).
  const kondenzaceVysl: { rozhrani: number; gNaM2Den: number }[] = [];
  for (let k = 1; k < obalka.length - 1; k++) {
    const a = obalka[k - 1]!;
    const c = obalka[k]!;
    const b = obalka[k + 1]!;
    if (c.idx < 0) continue;
    const pritok = c.x - a.x > 1e-12 ? (DELTA0 * (a.p - c.p)) / (c.x - a.x) : 0;
    const odtok = b.x - c.x > 1e-12 ? (DELTA0 * (c.p - b.p)) / (b.x - c.x) : 0;
    const g = (pritok - odtok) * DEN_S * 1000; // g/(m²·den)
    if (g > 1e-9) kondenzaceVysl.push({ rozhrani: c.idx, gNaM2Den: g });
  }

  // Kde teplota klesne pod rosný bod (lineárně uvnitř vrstvy).
  let hloubkaRosnehoBoduMm: number | null = null;
  for (let i = 0; i < rozhrani.length - 1; i++) {
    const a = rozhrani[i]!;
    const b = rozhrani[i + 1]!;
    if (a.teplotaC >= rb && b.teplotaC < rb) {
      hloubkaRosnehoBoduMm = a.hloubkaMm + ((a.teplotaC - rb) / (a.teplotaC - b.teplotaC)) * (b.hloubkaMm - a.hloubkaMm);
      break;
    }
    if (i === 0 && a.teplotaC < rb) {
      hloubkaRosnehoBoduMm = 0;
      break;
    }
  }

  const teplotaPovrchuC = rozhrani[0]!.teplotaC;
  const vlhkostUPovrchuProc = Math.min(100, (parVnitrniPa / tlakNasycenePary(teplotaPovrchuC)) * 100);
  const ztrataW = v.plochaM2 !== undefined ? u * v.plochaM2 * (ti - te) : null;

  const P: PolozkaKondenzace[] = [];
  if (teplotaPovrchuC < rb) P.push({ kod: "POVRCH_ROSI", druh: "blok", hodnoty: { povrch: teplotaPovrchuC, rosnyBod: rb } });
  const celkemG = kondenzaceVysl.reduce((s, k) => s + k.gNaM2Den, 0);
  const zaObdobiKg = (celkemG * OBDOBI_DNI) / 1000;
  const nadMeritkem = zaObdobiKg > MERITKO_KG_M2;
  if (kondenzaceVysl.length) {
    const h = { g: celkemG, zaObdobi: zaObdobiKg, meritko: MERITKO_KG_M2, dni: OBDOBI_DNI, hloubka: rozhrani[kondenzaceVysl[0]!.rozhrani]!.hloubkaMm };
    P.push(nadMeritkem ? { kod: "KONDENZACE_NAD_MERITKEM", druh: "varovani", hodnoty: h } : { kod: "KONDENZACE_POD_MERITKEM", druh: "info", hodnoty: h });
  }
  // sd na teplé straně roviny rosného bodu.
  if (hloubkaRosnehoBoduMm !== null && hloubkaRosnehoBoduMm > 0) {
    let sdTeple = 0;
    let h = 0;
    for (const [i, l] of vrstvy.entries()) {
      if (h + l.tloustkaMm <= hloubkaRosnehoBoduMm) sdTeple += sd[i]!;
      else {
        sdTeple += sd[i]! * ((hloubkaRosnehoBoduMm - h) / l.tloustkaMm);
        break;
      }
      h += l.tloustkaMm;
    }
    P.push({ kod: "ROSNY_BOD_VE_STENE", druh: "info", hodnoty: { hloubka: hloubkaRosnehoBoduMm, rosnyBod: rb, sd: sdTeple } });
    if (nadMeritkem) P.push({ kod: "MALO_PAROZABRANY", druh: "varovani", hodnoty: { sd: sdTeple } });
  }
  if (!P.some((p) => p.druh === "blok" || p.druh === "varovani")) P.push({ kod: "BEZ_KONDENZACE", druh: "ok" });
  P.push({ kod: "PROUDENI", druh: "info" });
  P.sort((a, b) => PORADI[a.druh] - PORADI[b.druh]);
  const souhrn = { blok: 0, varovani: 0, ok: 0, info: 0 };
  for (const p of P) souhrn[p.druh]++;

  return {
    stav: "ok",
    rosnyBodC: rb,
    parVnitrniPa,
    parVenkovniPa,
    odporSkladby,
    odporCelkem,
    u,
    teplotaPovrchuC,
    vlhkostUPovrchuProc,
    rozhrani,
    hloubkaRosnehoBoduMm,
    zonaPodRosnymBodemMm: hloubkaRosnehoBoduMm !== null ? { od: hloubkaRosnehoBoduMm, do: rozhrani[rozhrani.length - 1]!.hloubkaMm } : null,
    kondenzace: kondenzaceVysl,
    kondenzatZaObdobiKgM2: zaObdobiKg,
    ztrataW,
    polozky: P,
    souhrn,
  };
}

// ---------------------------------------------------------------------------
// Vlhkost ve voze: kolik vody vyprodukuje posádka a kolik je třeba větrat (kapitola S2).
// ---------------------------------------------------------------------------

/** K-IZOL-0005: osoba ve spánku 40 g/h, při běžné činnosti 90 g/h. */
export const OSOBA_SPANEK_G_H = 40;
export const OSOBA_AKTIVNI_G_H = 90;
/** K-IZOL-0006: vaření 600–1500 g/h; počítáme horní mez (na bezpečné straně pro větrání). */
export const VARENI_G_H = 1500;
/** K-IZOL-0007: sprcha 2600 g/h. */
export const SPRCHA_G_H = 2600;
/** K-IZOL-0008: sušení prádla, horní meze: mokré kapající 500 g/h, odstředěné 200 g/h. */
export const SUSENI_G_H = { mokre: 500, odstredene: 200 } as const;
/** K-IZOL-0009: spalování propanu v otevřeném plameni 0,1–0,13 kg/kWh; počítáme horní mez. */
export const SPALOVANI_KG_KWH = 0.13;
/** K-IZOL-0002: absolutní vlhkost A = C · p / T [g/m³], C = 2,16679 g·K/J. */
export const ABS_VLHKOST_C = 2.16679;
/** K-IZOL-0010: ztráta větráním 0,34 Wh/(m³·K). */
export const VETRANI_WH_M3K = 0.34;
/** K-IZOL-0024: přívod venkovního vzduchu kvůli CO₂ 25 m³/h na osobu (EN 16798-1 kat. II, 7 l/s; revize stavitele B2). */
export const VETRANI_NA_OSOBU_M3H = 25;
/** K-IZOL-0028 a 0029: U jednoduchého skla 5,2 a zdvojeného okna 2,8 W/(m²·K) (zdvojené jen orientačně, okno vozu bývá horší). */
export const U_OKNA = { jednoduche: 5.2, dvojite: 2.8 } as const;
/** K-IZOL-0027: tepelný odpor neventilované vzduchové mezery [m²·K/W] podle směru toku a tloušťky (zima). */
export function odporMezery(tloustkaMm: number, smer: SmerToku): number {
  if (tloustkaMm < 25) return 0.15;
  if (smer === "stena") return 0.18;
  if (smer === "strop") return 0.16;
  return tloustkaMm >= 50 ? 0.21 : 0.19;
}
/** Ztráta okny prostupem [W] (U × plocha × rozdíl teplot). */
export function ztrataOken(plochaJednoducheM2: number, plochaDvojiteM2: number, rozdilK: number): number {
  // Záporný rozdíl (venku tepleji) = žádná ztráta, stejně jako u ztráty větráním.
  return (U_OKNA.jednoduche * Math.max(0, plochaJednoducheM2) + U_OKNA.dvojite * Math.max(0, plochaDvojiteM2)) * Math.max(0, rozdilK);
}

export interface VstupVlhkosti {
  osoby: number;
  /** Hodin spánku a běžné činnosti ve voze za den (součet nejvýš 24). */
  spankuHodin: number;
  aktivnichHodin: number;
  /** Minut vaření za den 0–300; příkon plynového vařiče [kW] 0–10 (0 = elektrické vaření). */
  vareniMinut: number;
  varicPlynKw: number;
  /** Minut sprchování ve voze za den (celkem) 0–120. */
  sprchaMinut: number;
  suseni: "ne" | "odstredene" | "mokre";
  suseniHodin: number;
  vnitrniC: number;
  venkovniC: number;
  venkovniVlhkostProc: number;
  /** Cílová relativní vlhkost uvnitř [%] 30–80. */
  cilovaVlhkostProc: number;
  /** Vnitřní objem [m³] 1–60 a skutečné větrání [m³/h] 0–500 (obojí volitelné). */
  objemM3?: number;
  vetraniM3h?: number;
}

export type KodVlhkosti =
  | "VETRANI_MALO" // varování: zadané větrání nestačí, ustálená vlhkost nad cílem
  | "VETRANI_STACI" // ok (kvůli vlhkosti)
  | "VETRANI_CO2_MALO" // varování: zadané větrání nestačí na dýchání (25 m³/h na osobu, K-IZOL-0024)
  | "VENKU_VLHCEJI" // info: venkovní vzduch má víc vody než cíl uvnitř, větráním vlhkost nesnížíte
  | "PLYN_SPALINY" // info: plynový vařič přidává vodu a spaliny, nikdy jako přitápění (K-IZOL-0015)
  | "BEZPECNOSTNI_VETRANI"; // info: bezpečnostní větrací otvory se nezakrývají (K-IZOL-0014)

export interface VysledekVlhkosti {
  stav: "ok";
  /** Produkce vodní páry za den [g] podle zdroje a celkem, průměr [g/h]. */
  produkce: { osoby: number; vareni: number; spalovani: number; sprcha: number; suseni: number };
  produkceDenG: number;
  prumerGH: number;
  /** Absolutní vlhkost venku a při cílové vlhkosti uvnitř [g/m³]. */
  absVenkuGM3: number;
  absCilGM3: number;
  /** Potřebné větrání pro cílovou vlhkost [m³/h] a ztráta tepla tím větráním [W]; null, když větráním nejde. */
  potrebneVetraniM3h: number | null;
  ztrataVetranimW: number | null;
  /** Větrání kvůli CO₂ (osoby × 25 m³/h) a doporučené větrání = vyšší z vlhkosti a CO₂ [m³/h], ztráta jím [W]. */
  vetraniCo2M3h: number;
  doporuceneVetraniM3h: number;
  ztrataDoporucenymW: number;
  /** Výměn vzduchu za hodinu při potřebném větrání (když je zadaný objem). */
  potrebnychVymenH: number | null;
  /** Ustálená relativní vlhkost uvnitř při zadaném větrání [%] (null bez větrání). */
  ustalenaVlhkostProc: number | null;
  polozky: { kod: KodVlhkosti; druh: "blok" | "varovani" | "ok" | "info"; hodnoty?: Record<string, number> }[];
}

/** Absolutní vlhkost [g/m³] z teploty a relativní vlhkosti (K-IZOL-0001 a 0002). */
export function absolutniVlhkost(teplotaC: number, vlhkostProc: number): number {
  return (ABS_VLHKOST_C * ((tlakNasycenePary(teplotaC) * vlhkostProc) / 100)) / (teplotaC + 273.15);
}

export function vlhkostVozu(vstup: VstupVlhkosti): VysledekVlhkosti | Chyba {
  const v = (vstup ?? {}) as VstupVlhkosti;
  if (!(Number.isInteger(v.osoby) && v.osoby >= 1 && v.osoby <= 12)) return chyba("osoby");
  if (!cislo(v.spankuHodin, 0, 24)) return chyba("spankuHodin");
  if (!cislo(v.aktivnichHodin, 0, 24) || v.spankuHodin + v.aktivnichHodin > 24) return chyba("aktivnichHodin");
  if (!cislo(v.vareniMinut, 0, 300)) return chyba("vareniMinut");
  if (!cislo(v.varicPlynKw, 0, 10)) return chyba("varicPlynKw");
  if (!cislo(v.sprchaMinut, 0, 120)) return chyba("sprchaMinut");
  if (v.suseni !== "ne" && v.suseni !== "odstredene" && v.suseni !== "mokre") return chyba("suseni");
  if (!cislo(v.suseniHodin, 0, 24)) return chyba("suseniHodin");
  if (!cislo(v.vnitrniC, -10, 40)) return chyba("vnitrniC");
  if (!cislo(v.venkovniC, -40, 40)) return chyba("venkovniC");
  if (!cislo(v.venkovniVlhkostProc, 1, 100)) return chyba("venkovniVlhkostProc");
  if (!cislo(v.cilovaVlhkostProc, 30, 80)) return chyba("cilovaVlhkostProc");
  if (v.objemM3 !== undefined && !cislo(v.objemM3, 1, 60)) return chyba("objemM3");
  if (v.vetraniM3h !== undefined && !cislo(v.vetraniM3h, 0, 500)) return chyba("vetraniM3h");

  const produkce = {
    osoby: v.osoby * (v.spankuHodin * OSOBA_SPANEK_G_H + v.aktivnichHodin * OSOBA_AKTIVNI_G_H),
    vareni: (v.vareniMinut / 60) * VARENI_G_H,
    spalovani: (v.vareniMinut / 60) * v.varicPlynKw * SPALOVANI_KG_KWH * 1000,
    sprcha: (v.sprchaMinut / 60) * SPRCHA_G_H,
    suseni: v.suseni === "ne" ? 0 : v.suseniHodin * SUSENI_G_H[v.suseni],
  };
  const produkceDenG = produkce.osoby + produkce.vareni + produkce.spalovani + produkce.sprcha + produkce.suseni;
  const prumerGH = produkceDenG / 24;
  const absVenkuGM3 = absolutniVlhkost(v.venkovniC, v.venkovniVlhkostProc);
  const absCilGM3 = absolutniVlhkost(v.vnitrniC, v.cilovaVlhkostProc);
  const rozdil = absCilGM3 - absVenkuGM3;
  const potrebneVetraniM3h = rozdil > 0 ? prumerGH / rozdil : null;
  const ztrataVetranimW = potrebneVetraniM3h !== null ? VETRANI_WH_M3K * potrebneVetraniM3h * Math.max(0, v.vnitrniC - v.venkovniC) : null;
  const potrebnychVymenH = potrebneVetraniM3h !== null && v.objemM3 ? potrebneVetraniM3h / v.objemM3 : null;
  let ustalenaVlhkostProc: number | null = null;
  if (v.vetraniM3h !== undefined && v.vetraniM3h > 0) {
    const abs = absVenkuGM3 + prumerGH / v.vetraniM3h;
    const pv = (abs * (v.vnitrniC + 273.15)) / ABS_VLHKOST_C;
    ustalenaVlhkostProc = Math.min(100, (pv / tlakNasycenePary(v.vnitrniC)) * 100);
  }

  const P: VysledekVlhkosti["polozky"] = [];
  if (potrebneVetraniM3h === null) P.push({ kod: "VENKU_VLHCEJI", druh: "info", hodnoty: { venku: absVenkuGM3, cil: absCilGM3 } });
  else if (v.vetraniM3h !== undefined)
    P.push(
      v.vetraniM3h + 1e-9 < potrebneVetraniM3h
        ? { kod: "VETRANI_MALO", druh: "varovani", hodnoty: { vetrani: v.vetraniM3h, potreba: potrebneVetraniM3h, vlhkost: ustalenaVlhkostProc ?? 100 } }
        : { kod: "VETRANI_STACI", druh: "ok", hodnoty: { vetrani: v.vetraniM3h, potreba: potrebneVetraniM3h } },
    );
  const vetraniCo2M3h = v.osoby * VETRANI_NA_OSOBU_M3H;
  const doporuceneVetraniM3h = Math.max(potrebneVetraniM3h ?? 0, vetraniCo2M3h);
  if (v.vetraniM3h !== undefined && v.vetraniM3h + 1e-9 < vetraniCo2M3h)
    P.push({ kod: "VETRANI_CO2_MALO", druh: "varovani", hodnoty: { vetrani: v.vetraniM3h, potreba: vetraniCo2M3h, osoby: v.osoby, naOsobu: VETRANI_NA_OSOBU_M3H } });
  if (v.varicPlynKw > 0 && v.vareniMinut > 0) P.push({ kod: "PLYN_SPALINY", druh: "info", hodnoty: { g: produkce.spalovani } });
  P.push({ kod: "BEZPECNOSTNI_VETRANI", druh: "info" });
  P.sort((a, b) => PORADI[a.druh] - PORADI[b.druh]);

  return {
    stav: "ok",
    produkce,
    produkceDenG,
    prumerGH,
    absVenkuGM3,
    absCilGM3,
    potrebneVetraniM3h,
    ztrataVetranimW,
    potrebnychVymenH,
    vetraniCo2M3h,
    doporuceneVetraniM3h,
    ztrataDoporucenymW: VETRANI_WH_M3K * doporuceneVetraniM3h * Math.max(0, v.vnitrniC - v.venkovniC),
    ustalenaVlhkostProc,
    polozky: P,
  };
}
