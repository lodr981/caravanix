// Izolace a kondenzace v dodávce (docs/KALKULACKY_ALFA.md, kapitola S a Doplněk S; rozložení docs/design/STAVBA.md, oddíly 2 a 4.2).
// Čísla počítá engine (kondenzace, vlhkostVozu, rosnyBod, ztrataOken, odporMezery); komponenta jen skládá vstupy,
// řez stěnou, kontroly a „Předat dál“. Materiály vrstev jen z ověřených karet K-IZOL (λ, μ nebo sd, třída reakce
// na oheň) a z pravidel Doplňku S (PIR μ 40, PET μ 1, vzduchová mezera, obklad mimo výpočet); vlastní materiál
// zadá uživatel z listu svého výrobku.
import { Fragment, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  VETRANI_NA_OSOBU_M3H,
  kondenzace,
  odporMezery,
  rosnyBod,
  vlhkostVozu,
  ztrataOken,
  type SmerToku,
  type VrstvaSkladby,
} from "@caravanix/engine";
import {
  Badge,
  Button,
  ExamplePicker,
  FoldSection,
  IconBlock,
  IconFan,
  IconHeaterDiesel,
  IconInfo,
  IconOk,
  IconPlus,
  IconShield,
  IconWarn,
  ItemRow,
  Notice,
  ResultCard,
  ResultDock,
  SegmentedControl,
  Slider,
  Stepper,
  TextField,
  TilePicker,
  UndoNotice,
  WallSection,
  parseDecimal,
  type WallLayer,
  type WallLayerKind,
} from "@caravanix/ui";
import { Cislo, NBSP, Sdileni, fill, fmt, useStavVUrl, useUlozDoCesty, type Texts } from "./spolecne.tsx";
import "../Kontroly.css";
import "./KalkIzolace.css";

// ---------- materiály (jen z karet K-IZOL) ----------

type MaterialId = "kaucuk" | "vlna" | "korek" | "pir" | "pet" | "alu" | "vario" | "mezera" | "obklad" | "vlastni";
type Skupina = "izolace" | "zabrana" | "ostatni";
interface Material {
  druh: WallLayerKind;
  skupina: Skupina;
  /** λ [W/(m·K)] z karty; bez ní ji zadá uživatel. */
  lambda?: number;
  /** Od této tloušťky [mm] platí jiná λ (PIR: od 80 mm 0,022, K-IZOL-0026). */
  lambdaOd?: { mm: number; lambda: number };
  /** μ [–] z karty nebo z pravidla Doplňku S. */
  mu?: number;
  /** sd [m] z karty (fólie). */
  sdM?: number;
  /** Fólie: pevná tloušťka [mm] pro engine, tepelný odpor zanedbaný. */
  folieMm?: number;
  /** Uzavřená vzduchová mezera: λ = d ÷ odporMezery(d, směr), μ 1 (K-IZOL-0027, Doplněk S). */
  mezera?: boolean;
  /** Do výpočtu nevstupuje (obklad: λ ani μ nemá ověřenou kartu; bez jeho odporu a sd je výpočet na bezpečné straně). */
  mimo?: boolean;
  /** Vlastní materiál: λ a μ nebo sd zadá uživatel. */
  zadat?: "lambdaDifuze";
  /** Tloušťka [mm]: od, do, výchozí (ne u fólie). */
  d?: [number, number, number];
  /** Třída reakce na oheň z karty; `ohenPozor` = bez deklarace (F). */
  ohen?: string;
  ohenPozor?: boolean;
}

/**
 * Fólie mají v listech jen sd; jejich tepelný odpor (pod 1 mm) zanedbáváme stejně jako engine u plechu
 * (rozhodnutí 30. 11. 2026). Engine ale λ potřebuje, proto horní mez vstupu: R fólie vyjde řádově 10⁻⁷ m²·K/W.
 */
const FOLIE_LAMBDA = 400;

const MATERIALY: Record<MaterialId, Material> = {
  // K-IZOL-0004: K-FLEX ST, desky do 25 mm: λ 0,033 (0 °C), μ 10 000, B-s3,d0. Nad 25 mm platí jiné hodnoty, proto nejvýš 25.
  kaucuk: { druh: "insulation", skupina: "izolace", lambda: 0.033, mu: 10000, d: [3, 25, 19], ohen: "B-s3,d0" },
  // K-IZOL-0016: Isover Woodsil, návrhová λ 0,038, μ 1 (MU1), A1.
  vlna: { druh: "insulation", skupina: "izolace", lambda: 0.038, mu: 1, d: [10, 200, 50], ohen: "A1" },
  // K-IZOL-0013: expandovaný korek Amorim, λ 0,039, MU20 (μ 20), E.
  korek: { druh: "insulation", skupina: "izolace", lambda: 0.039, mu: 20, d: [5, 100, 20], ohen: "E" },
  // K-IZOL-0026 (Doplněk S): PIR λ 0,023, od 80 mm 0,022, μ jádra 40 (dolní mez 40–200, na bezpečné straně pro kondenzaci;
  // hliníkový povrch nepočítáme). Tloušťky 25–90 mm a třída F (bez deklarace) z K-IZOL-0021 (Kingspan TW55).
  pir: { druh: "insulation", skupina: "izolace", lambda: 0.023, lambdaOd: { mm: 80, lambda: 0.022 }, mu: 40, d: [25, 90, 25], ohen: "F", ohenPozor: true },
  // K-IZOL-0022: ArmaPET Eco50, návrhová λ 0,036, desky od 50 mm, E; μ v listu chybí → μ 1 (Doplněk S: nejpropustnější, na bezpečné straně).
  pet: { druh: "insulation", skupina: "izolace", lambda: 0.036, mu: 1, d: [50, 200, 50], ohen: "E" },
  // K-IZOL-0020: hliníková parozábrana, sd 4 000 m, 0,15 mm, B-s1,d0.
  alu: { druh: "barrier", skupina: "zabrana", sdM: 4000, folieMm: 0.15, ohen: "B-s1,d0" },
  // K-IZOL-0019: Isover Vario XtraSafe, statické sd 11,04 m (nález ověřovatele), E. Tloušťku list neuvádí: nejmenší vstup enginu.
  vario: { druh: "barrier", skupina: "zabrana", sdM: 11.04, folieMm: 0.01, ohen: "E" },
  // K-IZOL-0027: uzavřená vzduchová mezera 10–50 mm (rozsah tabulky), odpor podle tloušťky a směru toku, páru nebrzdí.
  mezera: { druh: "air", skupina: "ostatni", mezera: true, mu: 1, d: [10, 50, 20] },
  // K-IZOL-0023: březová překližka, D-s2,d0 od 9 mm; do výpočtu nevstupuje (K-IZOL-0025 nesedí, μ chybí; Doplněk S).
  obklad: { druh: "board", skupina: "ostatni", mimo: true, d: [3, 30, 12], ohen: "D-s2,d0" },
  vlastni: { druh: "other", skupina: "ostatni", zadat: "lambdaDifuze", d: [1, 200, 20] },
};
const ID_MATERIALU = Object.keys(MATERIALY) as MaterialId[];
const jeMaterial = (x: unknown): x is MaterialId => typeof x === "string" && x in MATERIALY;

// ---------- stav (v adrese) ----------

interface Vrstva {
  /** Klíč řádku (React, fokus). */
  k: string;
  m: MaterialId;
  /** Tloušťka [mm] (u fólie se nepoužije). */
  d: number;
  /** Vlastní název, λ, μ a sd jako text z pole (desetinná čárka). */
  n: string;
  l: string;
  mu: string;
  sd: string;
}
interface Stav {
  ti: number;
  rh: number;
  te: number;
  rhe: number;
  smer: string;
  plocha: number;
  /** Plocha jednoduchého skla kabiny a zdvojených oken obytné části [m²] (ztrataOken, K-IZOL-0028 a 0029). */
  okKab: number;
  okObyt: number;
  vrstvy: Vrstva[];
  osoby: number;
  spanek: number;
  aktivni: number;
  vareni: number;
  plyn: boolean;
  kw: number;
  sprcha: number;
  suseni: string;
  suseniH: number;
  vetrak: number;
}
type CiselneKlice =
  | "ti"
  | "rh"
  | "te"
  | "rhe"
  | "plocha"
  | "okKab"
  | "okObyt"
  | "osoby"
  | "spanek"
  | "aktivni"
  | "vareni"
  | "kw"
  | "sprcha"
  | "suseniH"
  | "vetrak";

/** Rozsahy ovládacích prvků (uvnitř mezí enginu kondenzace a vlhkostVozu). */
const R: Record<CiselneKlice, [number, number]> = {
  ti: [-10, 40],
  rh: [30, 80],
  te: [-30, 40],
  rhe: [30, 100],
  plocha: [1, 60],
  okKab: [0, 6],
  okObyt: [0, 6],
  osoby: [1, 12],
  spanek: [0, 24],
  aktivni: [0, 24],
  vareni: [0, 180],
  kw: [0.5, 5],
  sprcha: [0, 60],
  suseniH: [0, 24],
  vetrak: [0, 300],
};
const SMERY: SmerToku[] = ["stena", "strop", "podlaha"];
const SUSENI = ["ne", "odstredene", "mokre"] as const;
const MAX_VRSTEV = 10;

/** Náhradní zadání jen pro případ, že soubor s příklady chybí (jinak platí první příklad). */
const ZAKLAD: Stav = {
  ti: 20,
  rh: 60,
  te: -10,
  rhe: 80,
  smer: "stena",
  plocha: 25,
  okKab: 0,
  okObyt: 0,
  vrstvy: [{ k: "z0", m: "kaucuk", d: 19, n: "", l: "", mu: "", sd: "" }],
  osoby: 2,
  spanek: 8,
  aktivni: 4,
  vareni: 30,
  plyn: false,
  kw: 1.5,
  sprcha: 0,
  suseni: "ne",
  suseniH: 0,
  vetrak: 0,
};

let citac = 0;
const novyKlic = () => `n${Date.now().toString(36).slice(-3)}${(citac++).toString(36)}`;
const prazdnaVrstva = (m: MaterialId, k = novyKlic()): Vrstva => ({ k, m, d: MATERIALY[m].d?.[2] ?? 0, n: "", l: "", mu: "", sd: "" });
const omez = (x: unknown, [a, b]: [number, number], v: number) => (typeof x === "number" && Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : v);
const text = (x: unknown) => (typeof x === "string" ? x.slice(0, 40) : "");

/** Opraví vrstvy z adresy nebo příkladu: neznámý materiál vypadne, čísla do rozsahu, klíče jedinečné. */
function opravVrstvy(x: unknown): Vrstva[] {
  if (!Array.isArray(x)) return ZAKLAD.vrstvy;
  const klice = new Set<string>();
  const out: Vrstva[] = [];
  for (const [i, o] of x.entries()) {
    if (!o || typeof o !== "object") continue;
    const r = o as Record<string, unknown>;
    if (!jeMaterial(r.m)) continue;
    const d = MATERIALY[r.m].d;
    let k = typeof r.k === "string" && /^[\w-]{1,12}$/.test(r.k) ? r.k : `x${i}`;
    if (klice.has(k)) k = `${k}${i}`;
    klice.add(k);
    out.push({ k, m: r.m, d: d ? Math.round(omez(r.d, [d[0], d[1]], d[2])) : 0, n: text(r.n), l: text(r.l), mu: text(r.mu), sd: text(r.sd) });
    if (out.length >= MAX_VRSTEV) break;
  }
  return out;
}

function oprav(s: Partial<Stav>): Stav {
  const n = (k: CiselneKlice, krok = 1) => Math.round(omez(s[k], R[k], ZAKLAD[k]) / krok) * krok;
  const spanek = n("spanek");
  return {
    ti: n("ti"),
    rh: n("rh"),
    te: n("te"),
    rhe: n("rhe"),
    smer: SMERY.includes(s.smer as SmerToku) ? (s.smer as string) : ZAKLAD.smer,
    plocha: n("plocha"),
    okKab: n("okKab", 0.5),
    okObyt: n("okObyt", 0.5),
    vrstvy: opravVrstvy(s.vrstvy),
    osoby: n("osoby"),
    spanek,
    aktivni: Math.min(n("aktivni"), 24 - spanek),
    vareni: n("vareni"),
    plyn: typeof s.plyn === "boolean" ? s.plyn : ZAKLAD.plyn,
    kw: Number(n("kw", 0.1).toFixed(1)),
    sprcha: n("sprcha"),
    suseni: (SUSENI as readonly string[]).includes(s.suseni as string) ? (s.suseni as string) : "ne",
    suseniH: n("suseniH"),
    vetrak: n("vetrak"),
  };
}

export interface PrikladIzolace {
  id: string;
  nazev: string;
  popis?: string;
  stav: Record<string, unknown>;
}
export interface LekceOdkaz {
  href: string;
  titulek: string;
}

const zPrikladu = (p: PrikladIzolace): Stav => {
  // Klíče řádků z id příkladu, ať je zadání příkladu vždy stejné (zvýraznění, adresa).
  const vrstvy = Array.isArray(p.stav.vrstvy) ? (p.stav.vrstvy as unknown[]).map((v, i) => ({ ...(v as object), k: `${p.id.slice(0, 8)}${i}` })) : undefined;
  return oprav({ ...ZAKLAD, ...(p.stav as Partial<Stav>), ...(vrstvy ? { vrstvy: vrstvy as unknown as Vrstva[] } : {}) });
};
/** Srovnání zadání bez klíčů řádků (kvůli zvýraznění příkladu). */
const otisk = (s: Stav) => JSON.stringify({ ...s, vrstvy: s.vrstvy.map(({ k: _k, ...v }) => v) });

// ---------- vrstva → vstup enginu ----------

type Chybi = "lambda" | "difuze";
interface VstupVrstvy {
  vrstva: VrstvaSkladby | null;
  chybi: Chybi[];
  /** Vrstva do výpočtu nevstupuje (obklad). */
  mimo: boolean;
  /** Tepelný odpor vzduchové mezery z enginu [m²·K/W]. */
  odpor?: number;
}
const cisloV = (raw: string, min: number, max: number) => {
  const x = parseDecimal(raw);
  return x !== null && Number.isFinite(x) && x >= min && x <= max ? x : null;
};
function doEnginu(v: Vrstva, smer: SmerToku): VstupVrstvy {
  const mat = MATERIALY[v.m];
  if (mat.mimo) return { vrstva: null, chybi: [], mimo: true };
  if (mat.mezera) {
    // Doplněk S: mezera jako vrstva s λ = d ÷ R (d v metrech) a μ 1.
    const odpor = odporMezery(v.d, smer);
    return { vrstva: { id: v.k, tloustkaMm: v.d, lambda: v.d / 1000 / odpor, mu: 1 }, chybi: [], mimo: false, odpor };
  }
  const chybi: Chybi[] = [];
  let lambda = mat.folieMm !== undefined ? FOLIE_LAMBDA : mat.lambdaOd && v.d >= mat.lambdaOd.mm ? mat.lambdaOd.lambda : mat.lambda;
  let mu = mat.mu;
  let sdM = mat.sdM;
  if (mat.zadat === "lambdaDifuze") {
    const l = cisloV(v.l, 0.01, 400);
    if (l === null) chybi.push("lambda");
    else lambda = l;
    const sd = v.sd.trim() ? cisloV(v.sd, 0, 1e5) : undefined;
    const m = v.mu.trim() ? cisloV(v.mu, 1, 1e7) : undefined;
    if (sd === null || m === null || (sd === undefined && m === undefined)) chybi.push("difuze");
    else {
      sdM = sd;
      mu = m;
    }
  }
  if (chybi.length || lambda === undefined) return { vrstva: null, chybi, mimo: false };
  const vrstva: VrstvaSkladby = { id: v.k, tloustkaMm: mat.folieMm ?? v.d, lambda };
  if (sdM !== undefined) vrstva.sdM = sdM;
  else if (mu !== undefined) vrstva.mu = mu;
  return { vrstva, chybi, mimo: false };
}

// ---------- formátování (čísla z enginu, jednotky s nezlomitelnou mezerou) ----------

const jedn = (x: number, d: number, u: string) => `${fmt(x, d)}${NBSP}${u}`;
const C = (x: number) => jedn(x, 1, "°C");
const P = (x: number) => jedn(x, 0, "%");
/** Desetinná místa pro čísla, která se liší o řády (kondenzát, sd). */
const des = (x: number) => {
  const a = Math.abs(x);
  return a >= 100 ? 0 : a >= 1 ? 1 : a >= 0.1 ? 2 : 3;
};
/** Kondenzát na m²: pod 1 kg v gramech (jen převod jednotky). */
const mnozstvi = (kg: number) => (kg >= 1 ? jedn(kg, des(kg), "kg/m²") : jedn(kg * 1000, des(kg * 1000), "g/m²"));
const FORMAT_STENA: Record<string, (x: number) => string> = {
  povrch: C,
  rosnyBod: C,
  g: (x) => jedn(x, des(x), "g/m²"),
  zaObdobi: mnozstvi,
  meritko: (x) => jedn(x, 1, "kg/m²"),
  dni: (x) => fmt(x, 0),
  hloubka: (x) => jedn(x, x >= 10 ? 0 : 1, "mm"),
  sd: (x) => jedn(x, des(x), "m"),
};
const FORMAT_VLHKOST: Record<string, (x: number) => string> = {
  vetrani: (x) => jedn(x, 0, "m³/h"),
  potreba: (x) => jedn(x, 0, "m³/h"),
  naOsobu: (x) => jedn(x, 0, "m³/h"),
  osoby: (x) => fmt(x, 0),
  vlhkost: P,
  venku: (x) => jedn(x, 1, "g/m³"),
  cil: (x) => jedn(x, 1, "g/m³"),
  g: (x) => jedn(x, 0, "g"),
};
const hodnoty = (h: Record<string, number> | undefined, f: Record<string, (x: number) => string>) =>
  Object.fromEntries(Object.entries(h ?? {}).map(([k, x]) => [k, (f[k] ?? ((y: number) => fmt(y, 1)))(x)]));

/** Česká čísla: 1 vrstva, 2–4 vrstvy, 5 vrstev. */
const tvar = (n: number, t: Texts, jedna: string, dve: string, pet: string) => fill(t[n === 1 ? jedna : n >= 2 && n <= 4 ? dve : pet], { n: String(n) });

const IKONA_DRUHU = { blok: IconBlock, varovani: IconWarn, ok: IconOk, info: IconInfo } as const;
/** Bezpečnostní pravidla třídy A (K-IZOL-0014, K-IZOL-0015): v seznamu hned za varováními, se štítem. */
const BEZPECNOST = new Set(["BEZPECNOSTNI_VETRANI", "PLYN_SPALINY"]);
const PORADI = { blok: 0, varovani: 1, bezpecnost: 1.5, ok: 2, info: 3 } as const;
/** Technická hláška pro laika nesrozumitelná: místo seznamu kontrol jde lidsky do Podrobností (revize stavitele S3). */
const DO_PODROBNOSTI = new Set(["ROSNY_BOD_VE_STENE"]);

// ---------- komponenta ----------

export function KalkIzolace({ t, priklady, lekce = [] }: { t: Texts; priklady: PrikladIzolace[]; lekce?: LekceOdkaz[] }) {
  const vychozi = useMemo(() => (priklady[0] ? zPrikladu(priklady[0]) : ZAKLAD), [priklady]);
  const [surovy, set, , aktivni] = useStavVUrl<Stav>(vychozi);
  const s = useMemo(() => oprav(surovy), [surovy]);
  const nastavVrstvy = (vrstvy: Vrstva[]) => set({ vrstvy });

  const [otevrena, setOtevrena] = useState<string | null>(null);
  const [odebrana, setOdebrana] = useState<{ v: Vrstva; i: number } | null>(null);
  const [vyber, setVyber] = useState(false);
  const [hledat, setHledat] = useState("");
  const [filtr, setFiltr] = useState("vse");
  const [oznameni, setOznameni] = useState("");
  const [pridanoText, setPridanoText] = useState("");
  const [fokus, setFokus] = useState<{ k: string; co: "nahoru" | "dolu" | "pole" } | null>(null);

  const nazev = (v: Vrstva) => (v.m === "vlastni" && v.n.trim() ? v.n.trim() : t[`iz.m.${v.m}.nazev`] ?? v.m);

  // ---- výpočet: jen engine ----
  const vstupy = s.vrstvy.map((v) => doEnginu(v, s.smer as SmerToku));
  const prvniChybi = s.vrstvy.findIndex((_, i) => vstupy[i]!.chybi.length > 0);
  const skladba = vstupy.filter((x) => !x.mimo).map((x) => x.vrstva!);
  const vk =
    skladba.length && prvniChybi < 0
      ? kondenzace({
          vnitrniC: s.ti,
          vlhkostProc: s.rh,
          venkovniC: s.te,
          venkovniVlhkostProc: s.rhe,
          skladba,
          smer: s.smer as SmerToku,
          plochaM2: s.plocha,
        })
      : null;
  const r = vk && vk.stav === "ok" ? vk : null;

  // Vrstvy mimo výpočet (obklad) engine nezná: řez je kreslí s teplotou sousedního rozhraní (nulový odpor,
  // na bezpečné straně). `ei[j]` = index rozhraní enginu na vnitřní straně j-té kreslené vrstvy (vrstvy a plech).
  const tloustky = [...s.vrstvy.map((v) => ({ mm: MATERIALY[v.m].folieMm ?? v.d, mimo: !!MATERIALY[v.m].mimo })), { mm: 0, mimo: false }];
  const ei = tloustky.reduce<number[]>((a, x) => [...a, a[a.length - 1]! + (x.mimo ? 0 : 1)], [0]);
  /** Hloubka enginu [mm] (bez vrstev mimo výpočet) → hloubka od vnitřního povrchu skutečné skladby. */
  const hloubkaSkladby = (mm: number) => {
    let eng = 0;
    let kr = 0;
    for (const x of tloustky) {
      if (!x.mimo) {
        if (mm <= eng + x.mm + 1e-9) return kr + Math.max(0, mm - eng);
        eng += x.mm;
      }
      kr += x.mm;
    }
    return kr;
  };
  const celkemMm = tloustky.reduce((a, x) => a + x.mm, 0);
  /** Rozhraní enginu → poslední kreslené rozhraní se stejnou teplotou (blíž ke studené vrstvě). */
  const hraniceKresby = (k: number) => ei.lastIndexOf(k);
  const vv = vlhkostVozu({
    osoby: s.osoby,
    spankuHodin: s.spanek,
    aktivnichHodin: s.aktivni,
    vareniMinut: s.vareni,
    varicPlynKw: s.plyn ? s.kw : 0,
    sprchaMinut: s.sprcha,
    suseni: s.suseni as (typeof SUSENI)[number],
    suseniHodin: s.suseni === "ne" ? 0 : s.suseniH,
    vnitrniC: s.ti,
    venkovniC: s.te,
    venkovniVlhkostProc: s.rhe,
    cilovaVlhkostProc: s.rh,
    ...(s.vetrak > 0 ? { vetraniM3h: s.vetrak } : {}),
  });
  const vl = vv.stav === "ok" ? vv : null;
  const rb = r?.rosnyBodC ?? rosnyBod(s.ti, s.rh);
  const plechC = r ? r.rozhrani[r.rozhrani.length - 1]!.teplotaC : null;

  // ---- ztráta tepla: stěna (skladba × plocha) + okna (ztrataOken) + doporučené větrání (Doplněk S) ----
  const rozdilK = s.ti - s.te;
  const ztrataOkenW = ztrataOken(s.okKab, s.okObyt, rozdilK);
  const ztrataW =
    rozdilK > 0 && r && r.ztrataW !== null && vl ? r.ztrataW + ztrataOkenW + vl.ztrataDoporucenymW : null;

  // ---- větrání: doporučené = vyšší z vlhkosti a dýchání (CO₂, 25 m³/h na osobu, K-IZOL-0024) ----
  const vetrani = vl?.doporuceneVetraniM3h ?? null;
  const vetraniVars: Record<string, string> = vl
    ? {
        dop: jedn(vl.doporuceneVetraniM3h, 0, "m³/h"),
        co2: jedn(vl.vetraniCo2M3h, 0, "m³/h"),
        vl: vl.potrebneVetraniM3h !== null ? jedn(vl.potrebneVetraniM3h, 0, "m³/h") : "",
        naOsobu: jedn(VETRANI_NA_OSOBU_M3H, 0, "m³/h"),
      }
    : {};

  // ---- stav: stěna (engine kondenzace) a celkem (i větrání) ----
  const nadMeritkem = !!r?.polozky.some((p) => p.kod === "KONDENZACE_NAD_MERITKEM");
  const stena: { kind: "ok" | "warn" | "block"; klic: string } | null = r
    ? r.souhrn.blok
      ? { kind: "block", klic: "block" }
      : r.souhrn.varovani
        ? { kind: "warn", klic: "warn" }
        : { kind: "ok", klic: r.kondenzace.length ? "okMalo" : "ok" }
    : null;
  const vetraniMalo = !!vl?.polozky.some((p) => p.kod === "VETRANI_MALO");
  const co2Malo = !!vl?.polozky.some((p) => p.kod === "VETRANI_CO2_MALO");
  const jenMimo = s.vrstvy.length > 0 && !skladba.length && prvniChybi < 0;
  const celkem: { kind: "ok" | "warn" | "block"; klic: string } = !stena
    ? { kind: "warn", klic: !s.vrstvy.length ? "prazdna" : jenMimo ? "jenMimo" : prvniChybi >= 0 ? "chybi" : "chyba" }
    : stena.kind === "ok" && co2Malo
      ? { kind: "warn", klic: "vetraniCo2" }
      : stena.kind === "ok" && vetraniMalo
        ? { kind: "warn", klic: "vetrani" }
        : stena;
  const chybiText = (c: Chybi[]) => c.map((x) => t[x === "lambda" ? "iz.chybiLambda" : "iz.chybiDifuze"]).join(t["iz.a"]);
  const souhrn = fill(t[`iz.souhrn.${celkem.klic}`], {
    ...vetraniVars,
    ...(prvniChybi >= 0 ? { n: nazev(s.vrstvy[prvniChybi]!), co: chybiText(vstupy[prvniChybi]!.chybi) } : {}),
  });
  const slovo = t[`iz.stav.${celkem.klic}`] ?? "";

  // ---- kontroly z obou enginů ----
  // „Stačí“ (jen vlhkost) nesmí zaznít, když větrák nestačí na dýchání (revize stavitele B2).
  const zakladniVars = { ti: C(s.ti), te: C(s.te), cil: P(s.rh), ...vetraniVars };
  const kontroly = [
    ...(r?.polozky ?? [])
      .filter((p) => !DO_PODROBNOSTI.has(p.kod))
      .map((p) => ({ kod: p.kod, druh: p.druh, text: fill(t[`iz.k.${p.kod}`], hodnoty(p.hodnoty, FORMAT_STENA)) })),
    ...(vl?.polozky ?? [])
      .filter((p) => !(p.kod === "VETRANI_STACI" && co2Malo))
      .map((p) => ({ kod: p.kod, druh: p.druh, text: fill(t[`iz.k.${p.kod}`], { ...zakladniVars, ...hodnoty(p.hodnoty, FORMAT_VLHKOST) }) })),
  ]
    .map((k) => ({ ...k, poradi: BEZPECNOST.has(k.kod) ? PORADI.bezpecnost : PORADI[k.druh] }))
    .sort((a, b) => a.poradi - b.poradi);

  // ---- podrobnosti: přesná čísla metody pro budovy a rosný bod ve stěně (revize stavitele S2, S3) ----
  const kondenzat = r?.polozky.find((p) => p.kod === "KONDENZACE_NAD_MERITKEM" || p.kod === "KONDENZACE_POD_MERITKEM");
  const rosnyVeStene = r?.polozky.find((p) => p.kod === "ROSNY_BOD_VE_STENE");
  const podrobnosti = [
    ...(rosnyVeStene?.hodnoty
      ? [
          fill(t["iz.pod.rosny"], {
            ...hodnoty(rosnyVeStene.hodnoty, FORMAT_STENA),
            hloubka: FORMAT_STENA.hloubka!(hloubkaSkladby(rosnyVeStene.hodnoty.hloubka!)),
          }),
        ]
      : []),
    ...(kondenzat?.hodnoty && vl
      ? [fill(t["iz.pod.kondenzat"], { ...hodnoty(kondenzat.hodnoty, FORMAT_STENA), den: jedn(vl.produkceDenG, 0, "g") })]
      : []),
  ];

  // ---- cesta Stavby: ztráta a doporučené větrání pro další kroky ----
  useUlozDoCesty({ ztrataW: ztrataW ?? undefined, vetraniM3h: vetrani ?? undefined }, aktivni);

  // ---- příklady ----
  const aktivniPriklad = priklady.find((p) => otisk(zPrikladu(p)) === otisk(s)) ?? null;
  const vyberPriklad = (id: string) => {
    const p = priklady.find((x) => x.id === id);
    if (!p) return;
    set(zPrikladu(p));
    setOtevrena(null);
    setOdebrana(null);
    setVyber(false);
  };

  // ---- vrstvy: přidat, odebrat, posunout ----
  const plno = s.vrstvy.length >= MAX_VRSTEV;
  const pridat = (m: MaterialId) => {
    if (plno) return;
    const v = prazdnaVrstva(m);
    nastavVrstvy([v, ...s.vrstvy]);
    setOdebrana(null);
    if (MATERIALY[m].zadat || MATERIALY[m].mimo) setOtevrena(v.k);
    const zprava = fill(t["iz.pridano"], { n: t[`iz.m.${m}.nazev`] ?? m });
    setPridanoText(zprava);
  };
  const odebrat = (i: number) => {
    const v = s.vrstvy[i]!;
    setOdebrana({ v, i });
    nastavVrstvy(s.vrstvy.filter((_, j) => j !== i));
    if (otevrena === v.k) setOtevrena(null);
  };
  const vratit = () => {
    if (!odebrana || plno) return;
    const n = [...s.vrstvy];
    n.splice(Math.min(odebrana.i, n.length), 0, odebrana.v);
    nastavVrstvy(n);
    setOdebrana(null);
    setFokus({ k: odebrana.v.k, co: odebrana.i > 0 ? "nahoru" : "dolu" });
  };
  const posun = (i: number, o: -1 | 1) => {
    const j = i + o;
    if (j < 0 || j >= s.vrstvy.length) return;
    const n = [...s.vrstvy];
    [n[i], n[j]] = [n[j]!, n[i]!];
    nastavVrstvy(n);
    setOdebrana(null);
    setOznameni(fill(t["iz.posunuto"], { n: nazev(n[j]!), i: String(j + 1) }));
    setFokus({ k: n[j]!.k, co: o < 0 ? "nahoru" : "dolu" });
  };
  const zmenVrstvu = (k: string, z: Partial<Vrstva>) => nastavVrstvy(s.vrstvy.map((v) => (v.k === k ? { ...v, ...z } : v)));
  const doplnit = () => {
    const v = s.vrstvy[prvniChybi];
    if (!v) return;
    const det = document.querySelector<HTMLDetailsElement>("#iz-skladba details");
    if (det) det.open = true;
    setOtevrena(v.k);
    setFokus({ k: v.k, co: "pole" });
  };
  /** Odkaz na slovníček otevře sbalený oddíl (kotva sama `details` neotevře). */
  const otevriSlovnicek = () => {
    const det = document.querySelector<HTMLDetailsElement>("#iz-slovnicek details");
    if (det) det.open = true;
  };

  // Fokus po posunu (tlačítko Výš / Níž zůstane pod prstem) a po „Doplnit“ (první prázdné pole).
  useEffect(() => {
    if (!fokus) return;
    const radek = document.querySelector<HTMLElement>(`[data-iz-vrstva="${fokus.k}"]`);
    let el: HTMLElement | null = null;
    if (fokus.co === "pole") {
      const pole = Array.from(radek?.querySelectorAll<HTMLInputElement>(".cx-row__body input") ?? []);
      el = pole.find((x) => !x.value.trim() || x.getAttribute("aria-invalid") === "true") ?? pole[0] ?? null;
      el?.scrollIntoView({ block: "center" });
    } else el = radek?.querySelectorAll<HTMLElement>(".cx-row__move")[fokus.co === "nahoru" ? 0 : 1] ?? null;
    el?.focus({ preventScroll: fokus.co === "pole" });
    setFokus(null);
  }, [fokus, s.vrstvy, otevrena]);

  // ---- popisy vrstev ----
  const vlastnosti = (i: number) => {
    const v = s.vrstvy[i]!;
    const mat = MATERIALY[v.m];
    const e = vstupy[i]!;
    if (e.mimo) return `${jedn(v.d, 0, "mm")} · ${t["iz.mimoMeta"]}`;
    if (!e.vrstva) return fill(t["iz.chybiMeta"], { co: chybiText(e.chybi) });
    const casti = [mat.folieMm !== undefined ? t["iz.folie"] : jedn(v.d, 0, "mm")];
    if (e.odpor !== undefined) casti.push(`R${NBSP}${jedn(e.odpor, 2, "m²·K/W")}`);
    else if (mat.folieMm === undefined) casti.push(`λ${NBSP}${fmt(e.vrstva.lambda, 3)}`);
    if (e.vrstva.sdM !== undefined) casti.push(`sd${NBSP}${jedn(e.vrstva.sdM, des(e.vrstva.sdM), "m")}`);
    else if (e.vrstva.mu !== undefined) casti.push(`μ${NBSP}${fmt(e.vrstva.mu, 0)}`);
    return casti.join(" · ");
  };
  const detailMaterialu = (m: MaterialId) => {
    const mat = MATERIALY[m];
    const casti = [t[`iz.m.${m}.produkt`] ?? ""];
    if (mat.zadat === "lambdaDifuze") casti.push(t["iz.lambdaZadate"]!);
    else if (mat.mimo) casti.push(t["iz.mimoMeta"]!);
    else if (mat.mezera) casti.push(t["iz.rPodleTloustky"]!);
    else {
      if (mat.lambda !== undefined) casti.push(`λ${NBSP}${fmt(mat.lambda, 3)}`);
      if (mat.sdM !== undefined) casti.push(`sd${NBSP}${jedn(mat.sdM, des(mat.sdM), "m")}`);
      else if (mat.mu !== undefined) casti.push(`μ${NBSP}${fmt(mat.mu, 0)}`);
    }
    if (mat.ohen) casti.push(fill(t["iz.ohenDetail"], { t: mat.ohen }));
    return casti.filter(Boolean).join(" · ");
  };
  const swatch = (druh: WallLayerKind, velky = false) => <i className={`cx-wall__swatch cx-wall__swatch--${druh}${velky ? " iz-swatch" : ""}`} aria-hidden="true" />;

  // ---- výběr materiálu (dlaždice) ----
  const bezDiakritiky = (x: string) => x.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const hledano = bezDiakritiky(hledat.trim());
  const dlazdice = ID_MATERIALU.filter((m) => filtr === "vse" || MATERIALY[m].skupina === filtr)
    .filter((m) => !hledano || bezDiakritiky(`${t[`iz.m.${m}.nazev`]} ${t[`iz.m.${m}.produkt`]}`).includes(hledano))
    .map((m) => {
      const pocet = s.vrstvy.filter((v) => v.m === m).length;
      return {
        id: m,
        label: t[`iz.m.${m}.nazev`],
        detail: detailMaterialu(m),
        icon: swatch(MATERIALY[m].druh, true),
        countText: pocet ? fill(t["iz.pridanoKrat"], { n: String(pocet) }) : undefined,
        ariaLabel: fill(t["iz.pridatAria"], { n: t[`iz.m.${m}.nazev`] ?? m, d: detailMaterialu(m) }),
        onAdd: () => pridat(m),
        disabled: plno,
        custom: m === "vlastni",
      };
    });

  // ---- řez stěnou ----
  const kresba: WallLayer[] = [
    ...s.vrstvy.map((v) => ({
      id: v.k,
      label: nazev(v),
      detailText:
        MATERIALY[v.m].folieMm !== undefined
          ? t["iz.folie"]
          : MATERIALY[v.m].mimo
            ? fill(t["iz.mimoKresba"], { mm: jedn(v.d, 0, "mm") })
            : jedn(v.d, 0, "mm"),
      thicknessMm: MATERIALY[v.m].folieMm ?? v.d,
      kind: MATERIALY[v.m].druh,
    })),
    { id: "plech", label: t["iz.plechNazev"]!, thicknessMm: 0, kind: "metal" as const },
  ];
  // Kapka a šrafa jen při kondenzaci nad měřítkem; pod měřítkem a bez kondenzace pásmo neutrálně (revize stavitele S3).
  const zonaKlic = nadMeritkem ? "" : r?.kondenzace.length ? "Malo" : "Riziko";
  const teplotyKresby = r ? ei.map((e) => r.rozhrani[e]!.teplotaC) : [];
  const zonaKresby = r?.zonaPodRosnymBodemMm ? { from: hloubkaSkladby(r.zonaPodRosnymBodemMm.od), to: celkemMm } : null;
  const mokro = nadMeritkem && r ? r.kondenzace.map((k) => hraniceKresby(k.rozhrani)).filter((j) => j >= 0) : [];

  // ---- souhrny oddílů ----
  const pocetVrstev = tvar(s.vrstvy.length, t, "iz.vrstva1", "iz.vrstvy24", "iz.vrstev");
  const souhrnSkladby = r
    ? fill(t["iz.skladbaSouhrn"], { n: pocetVrstev, mm: jedn(celkemMm, 0, "mm"), u: fmt(r.u, 2) })
    : fill(t["iz.skladbaSouhrnBez"], { n: pocetVrstev });
  const osobyText = tvar(s.osoby, t, "iz.osoba1", "iz.osoby24", "iz.osob");

  const mene = (co: string, o: string) => fill(t["spol.mene"], { co, o });
  const vice = (co: string, o: string) => fill(t["spol.vice"], { co, o });
  const posuvnik = (k: CiselneKlice, label: string, unit: string, krok: number, hint?: ReactNode, format?: (x: number) => string) => (
    <div className="iz-pole">
      <Slider
        label={label}
        value={s[k]}
        min={R[k][0]}
        max={R[k][1]}
        step={krok}
        onChange={(x) => set({ [k]: x } as Partial<Stav>)}
        formatValue={format ?? ((x) => jedn(x, krok < 1 ? 1 : 0, unit))}
        decrement={{ text: `−${NBSP}${fmt(krok, krok < 1 ? 1 : 0)}`, label: mene(label, jedn(krok, krok < 1 ? 1 : 0, unit)) }}
        increment={{ text: `+${NBSP}${fmt(krok, krok < 1 ? 1 : 0)}`, label: vice(label, jedn(krok, krok < 1 ? 1 : 0, unit)) }}
        note={hint}
      />
    </div>
  );

  const vrstvaRadek = (v: Vrstva, i: number) => {
    const mat = MATERIALY[v.m];
    const e = vstupy[i]!;
    const open = otevrena === v.k;
    const n = nazev(v);
    const chyba = t["spol.rozsah"]!;
    return (
      <li key={v.k} data-iz-vrstva={v.k}>
        <ItemRow
          icon={swatch(mat.druh)}
          title={n}
          meta={vlastnosti(i)}
          badges={
            <>
              {e.chybi.length ? <Badge tone="pripojka">{t["iz.chybiOdznak"]}</Badge> : null}
              {mat.ohen ? (
                <Badge tone={mat.ohenPozor ? "pripojka" : "neutral"}>{fill(t["iz.ohen"], { t: mat.ohen })}</Badge>
              ) : null}
            </>
          }
          expanded={open}
          toggle={{ label: t["iz.upravit"]!, closeLabel: t["iz.zavrit"], aria: `${t["iz.upravit"]}: ${n}`, onClick: () => setOtevrena(open ? null : v.k) }}
          remove={{ label: t["iz.odebrat"]!, aria: `${t["iz.odebrat"]}: ${n}`, onClick: () => odebrat(i) }}
          moveUp={{ label: t["iz.vys"]!, aria: `${t["iz.vys"]}: ${n}`, onClick: () => posun(i, -1), disabled: i === 0 }}
          moveDown={{ label: t["iz.niz"]!, aria: `${t["iz.niz"]}: ${n}`, onClick: () => posun(i, 1), disabled: i === s.vrstvy.length - 1 }}
        >
          <div className="iz-editor">
            {v.m === "vlastni" ? <TextField label={t["iz.nazev"]} value={v.n} maxLength={40} onChange={(x) => zmenVrstvu(v.k, { n: x })} /> : null}
            {mat.d ? (
              <Stepper
                label={t["iz.tloustka"]}
                value={v.d}
                min={mat.d[0]}
                max={mat.d[1]}
                unit="mm"
                onChange={(d) => zmenVrstvu(v.k, { d })}
                decLabel={mene(`${t["iz.tloustka"]} (${n})`, jedn(1, 0, "mm"))}
                incLabel={vice(`${t["iz.tloustka"]} (${n})`, jedn(1, 0, "mm"))}
                hint={v.m === "kaucuk" ? t["iz.kaucukHint"] : fill(t["iz.tloustkaHint"], { od: fmt(mat.d[0], 0), do: jedn(mat.d[1], 0, "mm") })}
              />
            ) : null}
            {mat.zadat === "lambdaDifuze" ? (
              <>
                <p className="cx-hint">{t["iz.vlastniHint"]}</p>
                <div className="iz-editor__mrizka">
                  <Cislo label={t["iz.lambda"]} unit="W/(m·K)" value={v.l} onChange={(l) => zmenVrstvu(v.k, { l })} min={0.01} max={400} chyba={chyba} />
                  <Cislo label={t["iz.mu"]} value={v.mu} onChange={(mu) => zmenVrstvu(v.k, { mu })} min={1} max={1e7} chyba={chyba} />
                  <Cislo label={t["iz.sd"]} unit="m" value={v.sd} onChange={(sd) => zmenVrstvu(v.k, { sd })} min={0} max={1e5} chyba={chyba} hint={t["iz.sdHint"]} />
                </div>
              </>
            ) : null}
            {e.mimo ? (
              <p className="iz-editor__teplota">{t["iz.mimoText"]}</p>
            ) : r ? (
              <p className="iz-editor__teplota">
                {fill(t["iz.vrstvaTeplota"], { a: C(r.rozhrani[ei[i]!]!.teplotaC), b: C(r.rozhrani[ei[i]! + 1]!.teplotaC) })}
              </p>
            ) : null}
            {t[`iz.m.${v.m}.tip`] ? <p>{t[`iz.m.${v.m}.tip`]}</p> : null}
            {v.m === "kaucuk" && r ? <p className="iz-editor__zaver">{t[nadMeritkem ? "iz.kaucukZaver.nad" : "iz.kaucukZaver.ok"]}</p> : null}
            {t[`iz.m.${v.m}.zdroj`] ? <p className="cx-hint">{t[`iz.m.${v.m}.zdroj`]}</p> : null}
          </div>
        </ItemRow>
      </li>
    );
  };
  const radekVratit = odebrana ? (
    <li key="vratit">
      <UndoNotice
        autoFocus
        text={fill(t["iz.odebrano"], { n: nazev(odebrana.v) })}
        actionLabel={t["iz.vratit"]!}
        actionAria={`${t["iz.vratit"]}: ${nazev(odebrana.v)}`}
        onAction={vratit}
      />
    </li>
  ) : null;

  const dash = t["iz.pomlcka"]!;
  const vetraniNote = vl ? fill(t[vl.potrebneVetraniM3h !== null ? "iz.vetraniNote" : "iz.vetraniNoteVenku"], vetraniVars) : undefined;
  const ztrataNote =
    rozdilK <= 0
      ? t["iz.ztrataTeplo"]
      : r && r.ztrataW !== null && vl
        ? fill(t["iz.ztrataNote"], {
            p: jedn(r.ztrataW, 0, "W"),
            o: jedn(ztrataOkenW, 0, "W"),
            v: jedn(vl.ztrataDoporucenymW, 0, "W"),
          })
        : undefined;

  return (
    <div className="iz" id="iz">
      <div className="iz__priklady">
        <ExamplePicker
          compact
          title={t["iz.priklady"]}
          items={priklady.map((p) => ({ id: p.id, label: p.nazev, description: p.popis }))}
          activeId={aktivniPriklad?.id ?? null}
          onSelect={vyberPriklad}
        />
      </div>

      <div className="iz__vysledek">
        <ResultCard
          id="iz-vysledek"
          title={t["iz.vysledek"]}
          meta={aktivniPriklad ? fill(t["iz.prikladMeta"], { n: aktivniPriklad.nazev }) : undefined}
          primary={{ label: t["iz.rosny"], value: fmt(rb, 1), unit: "°C", note: fill(t["iz.rosnyNote"], { ti: C(s.ti), rh: P(s.rh) }) }}
          secondary={[
            { label: t["iz.u"], value: r ? fmt(r.u, 2) : dash, unit: r ? "W/(m²·K)" : undefined, note: t["iz.uNote"] },
            {
              label: t["iz.ztrata"],
              value: ztrataW !== null ? fmt(ztrataW, 0) : dash,
              unit: ztrataW !== null ? "W" : undefined,
              note: ztrataNote,
            },
            {
              label: t["iz.vlhkost"],
              value: vl ? fmt(vl.prumerGH, 0) : dash,
              unit: vl ? "g/h" : undefined,
              note: vl ? fill(t["iz.vlhkostNote"], { g: jedn(vl.produkceDenG, 0, "g") }) : undefined,
            },
            {
              label: t["iz.vetrani"],
              value: vetrani !== null ? fmt(vetrani, 0) : dash,
              unit: vetrani !== null ? "m³/h" : undefined,
              note: vetraniNote,
            },
          ]}
          status={{ kind: celkem.kind, word: slovo }}
          summary={souhrn}
        />
      </div>

      <div className="iz__zbytek">
        {r && stena && plechC !== null ? (
          <WallSection
            label={t["iz.obrazek"]!}
            summary={fill(t["iz.souhrnObrazku"], {
              stav: t[`iz.stav.${stena.klic}`]!,
              rb: C(rb),
              povrch: C(r.teplotaPovrchuC),
              plech: C(plechC),
              zona: zonaKresby
                ? fill(t[nadMeritkem ? "iz.zonaVeta" : "iz.zonaVetaSucho"], { od: FORMAT_STENA.hloubka!(zonaKresby.from) })
                : t["iz.zonaNeni"]!,
            })}
            layers={kresba}
            boundaryTempsC={teplotyKresby}
            insideC={s.ti}
            outsideC={s.te}
            dewPointC={rb}
            zoneMm={zonaKresby}
            zoneKind={nadMeritkem ? "condensation" : "risk"}
            wetBoundaries={mokro}
            readouts={[
              { label: t["iz.uvnitr"]!, valueText: C(s.ti) },
              { label: t["iz.povrch"]!, valueText: C(r.teplotaPovrchuC) },
              { label: t["iz.plech"]!, valueText: C(plechC) },
            ]}
            state={stena.kind}
            stateWord={t[`iz.stav.${stena.klic}`]!}
            insideLabel={fill(t["iz.uvnitrStrana"], { c: C(s.ti) })}
            outsideLabel={fill(t["iz.venkuStrana"], { c: C(s.te) })}
            dewText={fill(t["iz.rosnyTag"], { c: C(rb) })}
            zoneText={t[`iz.zona${zonaKlic}`]}
            keys={{ curve: t["iz.kCurve"]!, dew: t["iz.kDew"]!, zone: t[`iz.kZona${zonaKlic}`] }}
            layersLabel={t["iz.vrstvyLegenda"]!}
            caption={t["iz.popisek"]}
          />
        ) : (
          <Notice kind="warn" word={slovo}>
            <p>{souhrn}</p>
            {prvniChybi >= 0 ? (
              <div className="cx-btns">
                <Button variant="secondary" onClick={doplnit}>
                  {t["iz.doplnit"]}
                </Button>
              </div>
            ) : null}
          </Notice>
        )}

        <section className="iz-zadani" aria-labelledby="iz-h-zadani">
          <h2 id="iz-h-zadani">{t["iz.h.zadani"]}</h2>
          <div id="iz-skladba">
            <FoldSection title={t["iz.h.skladba"]} summary={souhrnSkladby} defaultOpen openWide>
              <p className="cx-hint">
                {t["iz.skladbaHint"]}{" "}
                <a href="#iz-slovnicek" onClick={otevriSlovnicek}>
                  {t["iz.naSlovnicek"]}
                </a>
              </p>
              <ol className="iz-vrstvy" aria-label={t["iz.vrstvyLegenda"]}>
                {s.vrstvy.map((v, i) => (
                  <Fragment key={v.k}>
                    {odebrana && odebrana.i === i ? radekVratit : null}
                    {vrstvaRadek(v, i)}
                  </Fragment>
                ))}
                {odebrana && odebrana.i >= s.vrstvy.length ? radekVratit : null}
                <li>
                  <ItemRow
                    icon={swatch("metal")}
                    title={t["iz.plechNazev"]}
                    meta={t["iz.plechMeta"]}
                    value={plechC !== null ? fill(t["iz.plechTeplota"], { c: C(plechC) }) : undefined}
                  />
                </li>
              </ol>
              <Button
                variant="secondary"
                block
                icon={<IconPlus className="cx-icon" />}
                aria-expanded={vyber}
                aria-controls="iz-vyber"
                onClick={() => {
                  setVyber(!vyber);
                  setPridanoText("");
                }}
              >
                {vyber ? t["iz.zavritVyber"] : t["iz.pridatVrstvu"]}
              </Button>
              {vyber ? (
                <TilePicker
                  id="iz-vyber"
                  searchLabel={t["iz.hledat"]!}
                  search={hledat}
                  onSearch={setHledat}
                  filterLegend={t["iz.skupina"]!}
                  filters={(["vse", "izolace", "zabrana", "ostatni"] as const).map((f) => ({ value: f, label: t[`iz.f.${f}`]! }))}
                  filter={filtr}
                  onFilter={setFiltr}
                  resultsText={plno ? t["iz.plno"]! : fill(t["iz.nalezeno"], { n: String(dlazdice.length) })}
                  tiles={dlazdice}
                  announce={pridanoText}
                />
              ) : null}
            </FoldSection>
          </div>

          <FoldSection
            title={t["iz.h.klima"]}
            summary={fill(t["iz.klimaSouhrn"], { ti: C(s.ti), rh: P(s.rh), te: C(s.te), rhe: P(s.rhe) })}
            openWide
          >
            <div className="iz-mrizka">
              {posuvnik("ti", t["iz.ti"]!, "°C", 1)}
              {posuvnik("rh", t["iz.rh"]!, "%", 1, t["iz.rhHint"])}
              {posuvnik("te", t["iz.te"]!, "°C", 1)}
              {posuvnik("rhe", t["iz.rhe"]!, "%", 5)}
            </div>
          </FoldSection>

          <FoldSection
            title={t["iz.h.plocha"]}
            summary={fill(t["iz.plochaSouhrn"], {
              kde: t[`iz.smer.${s.smer}`]!,
              m2: jedn(s.plocha, 0, "m²"),
              kab: jedn(s.okKab, 1, "m²"),
              obyt: jedn(s.okObyt, 1, "m²"),
            })}
            openWide
          >
            <SegmentedControl
              legend={t["iz.smer"]}
              value={s.smer as SmerToku}
              onChange={(smer) => set({ smer })}
              options={SMERY.map((x) => ({ value: x, label: t[`iz.smer.${x}`], sub: t[`iz.smer.${x}Sub`] }))}
            />
            {posuvnik("plocha", t["iz.plocha"]!, "m²", 1, t["iz.plochaHint"])}
            <div className="iz-mrizka">
              {posuvnik("okKab", t["iz.okKab"]!, "m²", 0.5, t["iz.okKabHint"])}
              {posuvnik("okObyt", t["iz.okObyt"]!, "m²", 0.5, t["iz.okObytHint"])}
            </div>
            <p className="cx-hint">{t["iz.ztrataChybi"]}</p>
          </FoldSection>

          <FoldSection
            title={t["iz.h.posadka"]}
            summary={fill(t["iz.posadkaSouhrn"], {
              osoby: osobyText,
              min: jedn(s.vareni, 0, "min"),
              varic: s.plyn ? fill(t["iz.souhrnPlyn"], { kw: jedn(s.kw, 1, "kW") }) : t["iz.souhrnBez"]!,
            })}
            openWide
          >
            <div className="iz-mrizka">
              <Stepper label={t["iz.osoby"]} value={s.osoby} min={R.osoby[0]} max={R.osoby[1]} onChange={(osoby) => set({ osoby })} decLabel={t["iz.osobyMinus"]!} incLabel={t["iz.osobyPlus"]!} />
              <Stepper
                label={t["iz.spanek"]}
                unit="h"
                value={s.spanek}
                min={0}
                max={24 - s.aktivni}
                onChange={(spanek) => set({ spanek })}
                decLabel={t["iz.spanekMinus"]!}
                incLabel={t["iz.spanekPlus"]!}
              />
              <Stepper
                label={t["iz.aktivni"]}
                unit="h"
                value={s.aktivni}
                min={0}
                max={24 - s.spanek}
                onChange={(aktivni) => set({ aktivni })}
                decLabel={t["iz.aktivniMinus"]!}
                incLabel={t["iz.aktivniPlus"]!}
                hint={t["iz.aktivniHint"]}
              />
            </div>
            {posuvnik("vareni", t["iz.vareni"]!, "min", 5)}
            <SegmentedControl
              legend={t["iz.varic"]}
              value={s.plyn ? "plyn" : "bez"}
              onChange={(x) => set({ plyn: x === "plyn" })}
              options={[
                { value: "plyn", label: t["iz.varic.plyn"], sub: t["iz.varic.plynSub"] },
                { value: "bez", label: t["iz.varic.bez"], sub: t["iz.varic.bezSub"] },
              ]}
            />
            {s.plyn ? posuvnik("kw", t["iz.kw"]!, "kW", 0.1, t["iz.kwHint"]) : null}
            {posuvnik("sprcha", t["iz.sprcha"]!, "min", 1)}
            <SegmentedControl
              legend={t["iz.suseni"]}
              value={s.suseni as (typeof SUSENI)[number]}
              onChange={(suseni) => set({ suseni })}
              options={SUSENI.map((x) => ({ value: x, label: t[`iz.suseni.${x}`] }))}
            />
            {s.suseni !== "ne" ? (
              <Stepper
                label={t["iz.suseniH"]}
                unit="h"
                value={s.suseniH}
                min={0}
                max={24}
                onChange={(suseniH) => set({ suseniH })}
                decLabel={t["iz.suseniHMinus"]!}
                incLabel={t["iz.suseniHPlus"]!}
              />
            ) : null}
            {posuvnik("vetrak", t["iz.vetrak"]!, "m³/h", 5, t["iz.vetrakHint"], (x) => (x > 0 ? jedn(x, 0, "m³/h") : t["iz.vetrakNic"]!))}
          </FoldSection>
        </section>

        <section className="kontroly-sekce" aria-labelledby="iz-h-kontroly">
          <h2 id="iz-h-kontroly">{t["iz.h.kontroly"]}</h2>
          <ul className="kontroly">
            {kontroly.map((k, i) => {
              const bezp = BEZPECNOST.has(k.kod);
              const Ikona = bezp ? IconShield : IKONA_DRUHU[k.druh];
              return (
                <li key={`${k.kod}-${i}`} className={`kontrola kontrola--${k.druh}${bezp ? " iz-kontrola--bezpecnost" : ""}`}>
                  <span className="kontrola__druh">
                    <Ikona className="cx-icon" />
                    {t[`iz.druh.${bezp ? "bezpecnost" : k.druh}`]}
                  </span>
                  <span className="kontrola__text">{k.text}</span>
                </li>
              );
            })}
          </ul>
          {podrobnosti.length ? (
            <FoldSection title={t["iz.h.podrobnosti"]} summary={t["iz.podrobnostiSouhrn"]}>
              <div className="iz-proc">
                {podrobnosti.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </FoldSection>
          ) : null}
          {lekce.length ? (
            <p className="cx-hint">
              {t["iz.lekce"]}{" "}
              {lekce.map((l, i) => (
                <Fragment key={l.href}>
                  {i ? ", " : null}
                  <a href={l.href}>{l.titulek}</a>
                </Fragment>
              ))}
            </p>
          ) : null}
        </section>

        <section className="iz-cesty" aria-labelledby="iz-h-cesty">
          <h2 id="iz-h-cesty">{t["iz.h.cesty"]}</h2>
          <div className="iz-cesty__mrizka">
            {(["cestaA", "cestaB"] as const).map((c) => (
              <article key={c} className="iz-cesta">
                <h3>{t[`iz.${c}.h`]}</h3>
                <p>{t[`iz.${c}.p`]}</p>
              </article>
            ))}
          </div>
          <p className="cx-hint">{t["iz.cestyPozn"]}</p>
          <FoldSection title={t["iz.h.chyby"]} summary={t["iz.chybySouhrn"]}>
            <ul className="iz-chyby">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (t[`iz.chyba${n}`] ? <li key={n}>{t[`iz.chyba${n}`]}</li> : null))}
            </ul>
          </FoldSection>
          <FoldSection title={t["iz.h.proc"]} summary={t["iz.procSouhrn"]}>
            <div className="iz-proc">
              {[1, 2, 3, 4].map((n) => (t[`iz.proc${n}`] ? <p key={n}>{t[`iz.proc${n}`]}</p> : null))}
            </div>
          </FoldSection>
          <div id="iz-slovnicek">
            <FoldSection title={t["iz.h.slovnicek"]} summary={t["iz.slovnicekSouhrn"]}>
              <dl className="iz-slovnik">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((n) =>
                  t[`iz.sl${n}.pojem`] ? (
                    <div key={n}>
                      <dt>{t[`iz.sl${n}.pojem`]}</dt>
                      <dd>{t[`iz.sl${n}.vyklad`]}</dd>
                    </div>
                  ) : null,
                )}
              </dl>
            </FoldSection>
          </div>
        </section>

        <section className="iz-predat" aria-labelledby="iz-h-predat">
          <h2 id="iz-h-predat">{t["iz.h.predat"]}</h2>
          <ul className="iz-predat__seznam">
            <li className="iz-predat__polozka">
              <IconHeaterDiesel className="cx-icon iz-predat__ikona" />
              <div>
                <h3>{t["iz.doTopeni"]}</h3>
                <p>
                  {ztrataW !== null
                    ? fill(t["iz.doTopeniText"], { w: jedn(ztrataW, 0, "W"), ti: C(s.ti), te: C(s.te) })
                    : rozdilK <= 0
                      ? t["iz.doTopeniTeplo"]
                      : souhrn}
                </p>
                <p>{t["iz.doTopeniRezerva"]}</p>
                <p className="cx-hint">
                  {t["iz.doTopeniPozn"]} <a href="/cs/otazky/#topeni-vybiji">{t["iz.doTopeniOtazka"]}</a>
                </p>
                <Button variant="secondary" href="/cs/kalkulacka-spotrebicu/" icon={<IconHeaterDiesel className="cx-icon" />}>
                  {t["iz.naTopeniSpotrebice"]}
                </Button>
              </div>
            </li>
            <li className="iz-predat__polozka">
              <IconFan className="cx-icon iz-predat__ikona" />
              <div>
                <h3>{t["iz.doSob"]}</h3>
                <p>
                  {vl
                    ? fill(t[vl.potrebneVetraniM3h !== null ? "iz.doSobText" : "iz.doSobTextVenku"], vetraniVars)
                    : t["iz.doSobNeni"]}
                </p>
                <p>{t["iz.vetraniTrvale"]}</p>
                <Button variant="secondary" href="/cs/kalkulacka-spotrebicu/" icon={<IconFan className="cx-icon" />}>
                  {t["iz.naSpotrebice"]}
                </Button>
              </div>
            </li>
          </ul>
          <Sdileni
            t={t}
            karta={{
              title: t["iz.h1"]!,
              inputs: fill(t["iz.kartaVstupy"], { ti: C(s.ti), rh: P(s.rh), te: C(s.te), n: pocetVrstev }),
              primary: { label: t["iz.rosny"]!, value: fmt(rb, 1), unit: "°C" },
              secondary: [
                ...(r ? [{ label: t["iz.u"]!, value: fmt(r.u, 2), unit: "W/(m²·K)" }] : []),
                ...(ztrataW !== null ? [{ label: t["iz.ztrata"]!, value: fmt(ztrataW, 0), unit: "W" }] : []),
                ...(vetrani !== null ? [{ label: t["iz.vetrani"]!, value: fmt(vetrani, 0), unit: "m³/h" }] : []),
              ],
            }}
          />
          <p className="cx-hint">{t["iz.podklad"]}</p>
        </section>
      </div>

      <p className="cx-visually-hidden" role="status" aria-label={t["iz.oznameni"]}>
        {oznameni}
      </p>
      <ResultDock
        targetId="iz-vysledek"
        scopeId="iz"
        label={t["iz.dock"]!}
        kind={celkem.kind}
        word={slovo}
        value={`${t["iz.rosny"]} ${C(rb)}`}
        actionLabel={t["iz.ukazat"]!}
        actionAria={t["iz.ukazatAria"]}
      />
    </div>
  );
}
