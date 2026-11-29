// Společný model „Vybavení vozu“ (docs/design/VYBAVENI.md, oddíl 2; docs/KALKULACKY_ALFA.md, kapitola O).
// Jen data a převody: příkon, kusy a hodiny jdou do enginu (vybaveni, spotrebaVybranych), web nic nepočítá.

import { spotrebice as katalog, type SpotrebicKatalogu } from "@caravanix/data";
import { SEZONY, spotrebaVybranych, vybaveni, type PolozkaVybaveni, type Sezona, type Soustava } from "@caravanix/engine";

export type Oblast = "va" | "to" | "vo" | "ch";
export const OBLASTI: readonly Oblast[] = ["va", "to", "vo", "ch"];

export interface Schemata {
  va: string;
  to: string;
  vo: string;
  ch: string;
}

/** Řádek vybavení. Krátké klíče kvůli adrese (?s=). */
export interface PolozkaVybavy {
  id: string;
  /** Id z katalogu, nebo „vlastni“. */
  k: string;
  /** Vlastní název (u katalogu text z content/cs). */
  n?: string;
  /** Řádek vznikl z volby schématu této oblasti. */
  z?: Oblast;
  ks: string;
  w: string;
  ac: boolean;
  /** 230 V: velký, běží vždy jen jeden. */
  vel?: boolean;
  /** Jen z přípojky v kempu (ne z měniče ani z baterie). */
  pr?: boolean;
  /** Čas: h = hodin denně, p = použití × minuty, s = podle sezóny, t = běží pořád. */
  f: "h" | "p" | "s" | "t";
  h?: string;
  hl?: string;
  hj?: string;
  hz?: string;
  po?: string;
  mi?: string;
  on: boolean;
  /** 12 V: id okruhu ve skříňce; „-“ = bez okruhu (měnič naprázdno, monitor). */
  okr?: string;
  /** Převzato bez příkonu: Wh/den po sezónách. */
  wl?: number;
  wj?: number;
  wz?: number;
}

export interface Okruh {
  id: string;
  /** Vlastní název. */
  n?: string;
  /** Délka kabelu [m] jako text z pole. */
  d?: string;
}

export interface Vybava {
  sch: Schemata | null;
  p: PolozkaVybavy[];
  ok: Okruh[];
}

export const PRAZDNA: Vybava = { sch: null, p: [], ok: [] };
export const MAX_POLOZEK = 50;
export const MAX_OKRUHU = 16;
/** Okruh, do kterého jdou spotřebiče napájené ze zásuvek 12 V a USB (dokud nejsou zásuvky jako položky). */
export const OKRUH_ZASUVKY = "zasuvky";
export const BEZ_OKRUHU = "-";

/** Volby schémat: které položky katalogu volba přidá (příkony z karet, hodiny jako příklad k úpravě). */
export interface Volba {
  id: string;
  polozky: string[];
  /** Společný okruh položek volby (např. běh a start topení). */
  okruh?: string;
  ikona: string;
}
export const VOLBY: Record<Oblast, Volba[]> = {
  va: [
    { id: "plyn", polozky: [], ikona: "GasStove" },
    { id: "nafta", polozky: ["varic-nafta-provoz", "varic-nafta-start"], okruh: "varic", ikona: "DieselStove" },
    { id: "indukce", polozky: ["indukce"], ikona: "Induction" },
    { id: "bez", polozky: [], ikona: "None" },
  ],
  to: [
    { id: "nafta", polozky: ["topeni-nafta-beh", "topeni-nafta-start"], okruh: "topeni", ikona: "HeaterDiesel" },
    { id: "plyn", polozky: ["truma-combi-12v"], ikona: "HeaterGas" },
    { id: "elektrina", polozky: ["primotop-230v"], ikona: "HeaterElectric" },
    { id: "bez", polozky: [], ikona: "None" },
  ],
  vo: [
    { id: "plyn", polozky: [], ikona: "Shower" },
    { id: "bojler230", polozky: ["bojler-230v"], ikona: "WaterHeater" },
    { id: "bojler12", polozky: ["bojler-12v"], ikona: "WaterHeater" },
    { id: "motor", polozky: [], ikona: "Engine" },
    { id: "bez", polozky: [], ikona: "None" },
  ],
  ch: [
    { id: "kompresor", polozky: ["lednice-kompresor"], ikona: "Fridge" },
    { id: "absorpce", polozky: [], ikona: "Fridge" },
    { id: "box", polozky: ["box-kompresor"], ikona: "CoolBox" },
    { id: "bez", polozky: [], ikona: "None" },
  ],
};

/** Položky, které výběr nabízí (mají údaje pro výběr vybavení). */
export const NABIDKA: SpotrebicKatalogu[] = katalog.polozky.filter((x) => x.vybava !== undefined);
export const zKatalogu = (k: string) => katalog.polozky.find((x) => x.id === k);

/** Kategorie v panelu přidávání (pořadí filtrů). */
export const KATEGORIE = ["kuchyne", "chlazeni", "topeni", "prace", "nabijeni", "svetla", "hygiena", "zasuvky", "stale"] as const;
/** Skupiny seznamu a souhrnu (pevné pořadí) a jak do nich padají kategorie. */
export const SOUHRN = ["kuchyne", "chlazeni", "topeni", "elektronika", "domacnost", "stale"] as const;
export type Souhrn = (typeof SOUHRN)[number];
const KATEGORIE_DO_SOUHRNU: Record<string, Souhrn> = {
  kuchyne: "kuchyne",
  chlazeni: "chlazeni",
  topeni: "topeni",
  prace: "elektronika",
  nabijeni: "elektronika",
  svetla: "domacnost",
  hygiena: "domacnost",
  zasuvky: "domacnost",
  stale: "stale",
};
export const souhrnRadku = (r: PolozkaVybavy): Souhrn => {
  const v = zKatalogu(r.k)?.vybava;
  return v ? KATEGORIE_DO_SOUHRNU[v.kategorie]! : "elektronika";
};

const cislo = (n: number) => String(n).replace(".", ",");
let citac = 0;
export const noveId = (zaklad: string) => `${zaklad.slice(0, 6)}${Date.now().toString(36).slice(-4)}${(citac++).toString(36)}`;

/** Nový řádek z položky katalogu s příkladem použití (`vybava.navrh`). */
export function novyRadek(k: SpotrebicKatalogu, z?: Oblast, okruh?: string): PolozkaVybavy {
  const v = k.vybava!;
  const n = v.navrh;
  const h = n.hodin ?? k.hodinDenne ?? 1;
  const f: PolozkaVybavy["f"] = n.trvale ? "t" : n.pouziti !== undefined ? "p" : n.hodinSezona ? "s" : "h";
  const ac = v.pripojeni === "230" || v.pripojeni === "pripojka";
  const id = noveId(k.id);
  const okr =
    v.pripojeni === "primo"
      ? BEZ_OKRUHU
      : ac
        ? undefined
        : (okruh ?? (v.pripojeni === "usb" || v.pripojeni === "zasuvka12" || v.pripojeni === "zasuvka" ? OKRUH_ZASUVKY : id));
  return {
    id,
    k: k.id,
    ...(z ? { z } : {}),
    ks: String(n.ks ?? 1),
    w: cislo(k.prikonW),
    ac,
    ...(v.velky230 ? { vel: true } : {}),
    ...(v.pripojeni === "pripojka" ? { pr: true } : {}),
    f,
    h: cislo(h),
    hl: cislo(n.hodinSezona?.leto ?? h),
    hj: cislo(n.hodinSezona?.jaroPodzim ?? h),
    hz: cislo(n.hodinSezona?.zima ?? h),
    po: cislo(n.pouziti ?? 1),
    mi: cislo(n.minut ?? 10),
    on: v.pripojeni !== "pripojka",
    ...(okr ? { okr } : {}),
  };
}

export function vlastniRadek(nazev: string): PolozkaVybavy {
  const id = noveId("vl");
  return { id, k: "vlastni", n: nazev, ks: "1", w: "", ac: false, f: "h", h: "1", hl: "1", hj: "1", hz: "1", po: "1", mi: "10", on: true, okr: id };
}

/** Přepne volbu schématu: řádky oblasti nahradí výchozími řádky nové volby. */
export function nastavVolbu(v: Vybava, oblast: Oblast, volba: string): Vybava {
  const sch: Schemata = { ...(v.sch ?? { va: "", to: "", vo: "", ch: "" }), [oblast]: volba };
  const def = VOLBY[oblast].find((x) => x.id === volba);
  const nove = (def?.polozky ?? []).map((id) => zKatalogu(id)).filter((x): x is SpotrebicKatalogu => !!x).map((k) => novyRadek(k, oblast, def?.okruh));
  const p = [...v.p.filter((r) => r.z !== oblast), ...nove];
  return { ...v, sch, p, ok: v.ok.filter((o) => p.some((r) => r.okr === o.id)) };
}

/** Řádek převzatý bez příkonu (Wh po sezónách). */
export const jePrevzaty = (r: PolozkaVybavy) => r.wl !== undefined && r.wj !== undefined && r.wz !== undefined;

const parse = (s: string | undefined) => {
  if (s === undefined || s.trim() === "") return Number.NaN;
  const n = Number(s.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : Number.NaN;
};

/** Jeden řádek pro engine (`vybaveni`); převzaté řádky bez příkonu do enginu nejdou. */
export function radekDoEnginu(r: PolozkaVybavy, typ: string, nazev: string): PolozkaVybaveni {
  const kat = zKatalogu(r.k)?.vybava;
  const cas: Partial<PolozkaVybaveni> =
    r.f === "t"
      ? { trvale: true }
      : r.f === "p"
        ? { pouzitiDenne: parse(r.po), minutNaPouziti: parse(r.mi) }
        : r.f === "s"
          ? { hodinDenne: parse(r.hl), hodinSezona: { leto: parse(r.hl), jaroPodzim: parse(r.hj), zima: parse(r.hz) } }
          : { hodinDenne: parse(r.h) };
  const bezOkruhu = !r.ac && r.okr === BEZ_OKRUHU;
  return {
    id: r.id,
    nazev,
    typ,
    ks: parse(r.ks),
    prikonW: parse(r.w),
    na230V: r.ac,
    ...cas,
    ...(r.ac ? { velky: !!r.vel } : {}),
    ...(!r.ac && kat?.ubytekProc ? { ubytekProc: kat.ubytekProc } : {}),
    ...(!r.ac && kat?.vyrobce ? { vyrobce: kat.vyrobce } : {}),
    ...(!r.ac && !bezOkruhu && r.okr ? { okruh: r.okr } : {}),
    ...(bezOkruhu ? { bezOkruhu: true } : {}),
  };
}

/** Řádek je zásuvka (12 V, USB) – okruh se dimenzuje na její jmenovitý výkon. */
export const jeZasuvka = (r: PolozkaVybavy) => zKatalogu(r.k)?.vybava?.pripojeni === "zasuvka";
const zeZasuvky = (r: PolozkaVybavy) => {
  const p = zKatalogu(r.k)?.vybava?.pripojeni;
  return p === "usb" || p === "zasuvka12";
};

/**
 * Řádky pro zapojení: vše kromě převzatých a „jen z přípojky“ (zapnutí nehraje roli); indexy řádků kvůli chybám.
 * Když sestava obsahuje zásuvky, spotřebiče ze zásuvek (telefon, box) okruh netvoří – okruh dimenzují zásuvky.
 */
export function doZapojeni(v: Vybava, typ: (r: PolozkaVybavy) => string, nazev: (r: PolozkaVybavy) => string) {
  const maZasuvky = v.p.some(jeZasuvka);
  const indexy: number[] = [];
  const polozky: PolozkaVybaveni[] = [];
  v.p.forEach((r, i) => {
    if (jePrevzaty(r) || r.pr) return;
    const x = maZasuvky && !r.ac && zeZasuvky(r) && r.okr === OKRUH_ZASUVKY ? { ...r, okr: BEZ_OKRUHU } : r;
    polozky.push(radekDoEnginu(x, typ(r), nazev(r)));
    indexy.push(i);
  });
  return { polozky, indexy, maZasuvky };
}

const NULA: Record<Sezona, number> = { leto: 0, jaroPodzim: 0, zima: 0 };

/**
 * Spotřeba sestavy z baterie: Wh každého řádku z enginu (`vybaveni` po jednom řádku), součty a pořadí žroutů ze
 * `spotrebaVybranych` (vše, jen 12 V, jen přes měnič). Řádek „jen z přípojky“ a vypnutý řádek se nepočítá.
 */
export function spotrebaVybavy(v: Vybava, napeti: Soustava, typ: (r: PolozkaVybavy) => string, nazev: (r: PolozkaVybavy) => string) {
  const radky = v.p.map((r) => {
    if (jePrevzaty(r)) return { r, wh: whPrevzateho(r) as Record<Sezona, number> | null };
    const x = vybaveni({ napeti, polozky: [radekDoEnginu(r, typ(r), nazev(r))] });
    return { r, wh: x.stav === "ok" ? x.polozky[0]!.WhSezony : null };
  });
  const chybaIndex = radky.findIndex((x) => x.wh === null && x.r.on && !x.r.pr);
  const maska = (f: (r: PolozkaVybavy) => boolean) =>
    spotrebaVybranych({ polozky: radky.map((x) => ({ WhSezony: x.wh ?? NULA, zapnuto: x.wh !== null && x.r.on && !x.r.pr && f(x.r) })) });
  const vse = maska(() => true);
  const dc = maska((r) => !r.ac);
  const ac = maska((r) => r.ac);
  return { radky, chybaIndex, vse, dc, ac };
}

/** Wh po sezónách jedné volby schématu (výchozí řádky volby), pro dlaždici schématu. */
export function whVolby(oblast: Oblast, volba: Volba, napeti: Soustava, typ: (r: PolozkaVybavy) => string): Record<Sezona, number> | null {
  const radky = volba.polozky.map((id) => zKatalogu(id)).filter((x): x is SpotrebicKatalogu => !!x).map((k) => novyRadek(k, oblast, volba.okruh));
  const zBaterie = radky.filter((r) => r.on && !r.pr);
  if (zBaterie.length === 0) return { ...NULA };
  const x = vybaveni({ napeti, polozky: zBaterie.map((r) => radekDoEnginu(r, typ(r), r.k)) });
  return x.stav === "ok" ? x.sezony : null;
}
export { SEZONY };

/** Wh po sezónách převzatých řádků (stará kalkulačka spotřebičů). */
export const whPrevzateho = (r: PolozkaVybavy): Record<Sezona, number> => ({ leto: r.wl ?? 0, jaroPodzim: r.wj ?? 0, zima: r.wz ?? 0 });

/** Ze starého seznamu soběstačnosti (sp) nebo cesty (seznam): převzaté řádky. */
export function zPrevzatych(seznam: { n: string; wl: number; wj: number; wz: number }[]): PolozkaVybavy[] {
  return seznam.map((x) => ({ id: noveId("pr"), k: "vlastni", n: x.n, ks: "1", w: "", ac: false, f: "h", on: true, wl: Math.round(x.wl), wj: Math.round(x.wj), wz: Math.round(x.wz) }));
}

/** Kontrola tvaru vybavení z adresy nebo úložiště (poškozený odkaz = prázdné). */
export function platnaVybava(x: unknown): Vybava {
  if (!x || typeof x !== "object") return PRAZDNA;
  const v = x as Partial<Vybava>;
  const p = Array.isArray(v.p) ? v.p.filter((r) => r && typeof r === "object" && typeof r.id === "string" && typeof r.k === "string").slice(0, MAX_POLOZEK) : [];
  const ok = Array.isArray(v.ok) ? v.ok.filter((o) => o && typeof o === "object" && typeof o.id === "string") : [];
  const sch = v.sch && typeof v.sch === "object" ? (v.sch as Schemata) : null;
  return { sch, p: p as PolozkaVybavy[], ok: ok as Okruh[] };
}

// ---------- přenos mezi stránkami (sessionStorage, klíč cesty) ----------
const KLIC = "caravanix.vybava";
export function ulozVybavu(v: Vybava, system?: { u?: number; ah?: number; wp?: number; ba?: number }) {
  try {
    sessionStorage.setItem(KLIC, JSON.stringify({ v, system: system ?? {} }));
  } catch {
    // úložiště nedostupné: přenos jen adresou
  }
}
export function ctiVybavu(): { v: Vybava; system: { u?: number; ah?: number; wp?: number; ba?: number } } | null {
  try {
    const x = JSON.parse(sessionStorage.getItem(KLIC) ?? "null") as { v: unknown; system?: object } | null;
    if (!x) return null;
    return { v: platnaVybava(x.v), system: (x.system ?? {}) as { u?: number; ah?: number; wp?: number; ba?: number } };
  } catch {
    return null;
  }
}
