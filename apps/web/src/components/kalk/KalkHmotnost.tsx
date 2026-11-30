// Hmotnost a nápravy (vlna 2, docs/KALKULACKY_ALFA.md kapitola Q a doplněk Q; návrh docs/design/STAVBA.md, oddíly 2 a 3).
// Počítá engine hmotnostANapravy; komponenta jen skládá zadání (technický průkaz, vážení, věci s polohou)
// a výsledek ukazuje displejem, bočním pohledem (AxleLoadView), kontrolami a lištou výsledku na mobilu.
// Žádné vymyšlené hmotnosti: předvolba přidá řádek s prázdnou hmotností, kterou zadá uživatel.
import { Fragment, useEffect, useRef, useState } from "react";
import { HUSTOTA_KG_L, RIDIC_KG, hmotnostANapravy, type PolozkaHmotnosti, type VstupHmotnosti } from "@caravanix/engine";
import {
  AxleLoadView,
  Button,
  ExamplePicker,
  FoldSection,
  IconAwning,
  IconBattery,
  IconBikeRack,
  IconBlanket,
  IconBlock,
  IconCustom,
  IconDieselCan,
  IconDrop,
  IconEBike,
  IconFamily,
  IconFridge,
  IconGasBottle,
  IconHeaterDiesel,
  IconInfo,
  IconInsulationRoll,
  IconLuggage,
  IconOk,
  IconPlus,
  IconPot,
  IconRoofBox,
  IconShower,
  IconSolarPanel,
  IconTools,
  IconTowBar,
  IconWardrobe,
  IconWarn,
  IconWindow,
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
  formatDecimal,
  parseDecimal,
  type AxleItem,
  type AxleReadout,
  type AxleState,
} from "@caravanix/ui";
import { Cislo, Hlaska, NBSP, Sdileni, cislo, ctiCestu, fill, fmt, useStavVUrl, type HodnotyCesty, type Texts } from "./spolecne.tsx";
import "../Kontroly.css";
import "./KalkHmotnost.css";

// ---------- zadání ----------

/**
 * Věc ve voze. Hodnota `h` je text pole: kilogramy jednoho kusu, u kapaliny litry. `nm` (jen nosič kol a tažné)
 * je mez z návodu nebo štítku: nosnost nosiče, nebo svislé zatížení koule [kg]; prázdná se do adresy nepíše.
 */
type Vec = { id: string; d: string; n: string; h: string; ks: number; mm: number; z: boolean; nm?: string };
type Stav = { max: string; roz: string; mp: string; mz: string; min: string; zak: string; vp: string; vc: string; g: string; veci: Vec[] };
export type PrikladHmotnosti = { id: string; nazev: string; popis?: string; stav: Partial<Stav> };

type Skupina = "posadka" | "voda" | "elektrina" | "palivo" | "vestavba" | "naklad" | "vlastni";
type Zona = "predni" | "stred" | "zadni";
type Ikona = typeof IconDrop;
type Predvolba = { id: string; sk: Skupina; zona: Zona; latka?: keyof typeof HUSTOTA_KG_L; ikona?: Ikona; cesta?: "baterie" | "vodaCista" | "vodaSeda"; hint?: string };

// Předvolby (STAVBA.md 3.4): jen druh věci, výchozí kotva polohy (přední náprava 0, střed, zadní náprava) a ikona.
// Hmotnost žádná nemá; z cesty přijde jen název baterie a objem nádrží v litrech (hmotnost z nich spočítá engine).
const PREDVOLBY: Predvolba[] = [
  { id: "spolujezdec", sk: "posadka", zona: "predni", ikona: IconFamily },
  { id: "cestujici", sk: "posadka", zona: "stred", ikona: IconFamily },
  { id: "vodaCista", sk: "voda", zona: "stred", latka: "voda", ikona: IconDrop, cesta: "vodaCista" },
  { id: "vodaSeda", sk: "voda", zona: "stred", latka: "voda", ikona: IconShower, cesta: "vodaSeda" },
  { id: "voda", sk: "voda", zona: "stred", latka: "voda", ikona: IconDrop },
  { id: "bateriePlan", sk: "elektrina", zona: "stred", ikona: IconBattery, cesta: "baterie" },
  { id: "baterie", sk: "elektrina", zona: "stred", ikona: IconBattery },
  { id: "nafta", sk: "palivo", zona: "stred", latka: "nafta", ikona: IconDieselCan },
  { id: "plyn", sk: "palivo", zona: "stred", ikona: IconGasBottle, hint: "plyn" },
  { id: "postel", sk: "vestavba", zona: "zadni", ikona: IconBlanket },
  { id: "kuchyn", sk: "vestavba", zona: "stred", ikona: IconPot },
  { id: "skrine", sk: "vestavba", zona: "stred", ikona: IconWardrobe },
  { id: "izolace", sk: "vestavba", zona: "stred", ikona: IconInsulationRoll },
  { id: "okna", sk: "vestavba", zona: "stred", ikona: IconWindow },
  { id: "topeni", sk: "vestavba", zona: "stred", ikona: IconHeaterDiesel },
  { id: "lednice", sk: "vestavba", zona: "stred", ikona: IconFridge },
  { id: "solar", sk: "vestavba", zona: "stred", ikona: IconSolarPanel },
  { id: "markyza", sk: "vestavba", zona: "stred", ikona: IconAwning },
  { id: "tazne", sk: "vestavba", zona: "zadni", ikona: IconTowBar },
  { id: "zavazadla", sk: "naklad", zona: "stred", ikona: IconLuggage },
  { id: "garaz", sk: "naklad", zona: "zadni", ikona: IconTools },
  { id: "nabytek", sk: "naklad", zona: "zadni" },
  { id: "kola", sk: "naklad", zona: "zadni", ikona: IconEBike },
  { id: "nosic", sk: "naklad", zona: "zadni", ikona: IconBikeRack },
  { id: "box", sk: "naklad", zona: "stred", ikona: IconRoofBox },
  { id: "vlastni", sk: "vlastni", zona: "stred", ikona: IconCustom },
];
const PODLE_ID = new Map(PREDVOLBY.map((p) => [p.id, p]));
const SKUPINY: Skupina[] = ["posadka", "voda", "elektrina", "palivo", "vestavba", "naklad", "vlastni"];

/** Meze polí (stejné, jaké kontroluje engine). */
const MEZE = {
  max: [1000, 7500],
  roz: [1800, 5500],
  naprava: [300, 5000],
  min: [0, 60],
  vp: [200, 5000],
  vc: [400, 7500],
  g: [500, 7500],
  kg: [0, 3000],
  l: [0, 1000],
} as const;
const MAX_VECI = 100;
/** Co nese nosič kol a co koule tažného (nosič na kouli i s koly). Mez zadává uživatel, žádné číslo projektu. */
const NA_NOSICI: Record<string, string[]> = { nosic: ["kola"], tazne: ["kola", "nosic"] };
const PORADI_DRUHU = { blok: 0, varovani: 1, ok: 2, info: 3 } as const;
/** Krok posuvníku polohy [mm] (STAVBA.md 3.4: 5 cm). */
const KROK_MM = 50;
/** Rozsah polohy, který engine přijme: 1,5 m před přední nápravou až 3,5 m za zadní. */
const PRED_MM = 1500;
const ZA_MM = 3500;

const PRAZDNY: Stav = { max: "", roz: "", mp: "", mz: "", min: "", zak: "v", vp: "", vc: "", g: "", veci: [] };

const platnaVec = (v: unknown): v is Vec => {
  const x = v as Vec;
  return (
    !!x &&
    typeof x === "object" &&
    typeof x.id === "string" &&
    x.id !== "" &&
    PODLE_ID.has(x.d) &&
    typeof x.n === "string" &&
    typeof x.h === "string" &&
    Number.isInteger(x.ks) &&
    x.ks >= 1 &&
    x.ks <= 50 &&
    Number.isFinite(x.mm) &&
    typeof x.z === "boolean" &&
    (x.nm === undefined || typeof x.nm === "string")
  );
};
/** Stav v pevném pořadí klíčů (aby šel porovnat s příklady) a bez poškozených řádků. */
const normalizuj = (s: Partial<Stav>): Stav => {
  const o = { ...PRAZDNY };
  for (const k of Object.keys(PRAZDNY) as (keyof Stav)[]) {
    if (k === "veci") continue;
    if (typeof s[k] === "string") (o as Record<string, unknown>)[k] = s[k];
  }
  if (o.zak !== "g") o.zak = "v";
  const ids = new Set<string>();
  o.veci = (Array.isArray(s.veci) ? s.veci : [])
    .filter(platnaVec)
    .filter((v) => !ids.has(v.id) && ids.add(v.id))
    .slice(0, MAX_VECI)
    .map((v) => ({ id: v.id, d: v.d, n: v.n, h: v.h, ks: v.ks, mm: v.mm, z: v.z, ...(v.nm && NA_NOSICI[v.d] ? { nm: v.nm } : {}) }));
  return o;
};

// ---------- formátování (čísla dává engine, tady se jen píšou) ----------

const cele = (x: number) => fmt(Math.round(x) || 0, 0);
const kg = (x: number) => `${cele(x)}${NBSP}kg`;
const znamenko = (x: number) => {
  const r = Math.round(x) || 0;
  return r >= 0 ? `+${fmt(r, 0)}` : `−${fmt(-r, 0)}`;
};
const metru = (mm: number) => `${fmt(mm / 1000, 2)}${NBSP}m`;
const mmText = (mm: number) => `${fmt(mm, 0)}${NBSP}mm`;
/** Tvar podle počtu: 1, 2–4, 5 a víc. */
const tvar = (n: number) => (n === 1 ? "1" : n >= 2 && n <= 4 ? "2" : "5");
const bezDiakritiky = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const v = (raw: string, [min, max]: readonly [number, number]) => {
  const n = parseDecimal(raw);
  return n !== null && n >= min && n <= max ? n : null;
};
const volitelne = (raw: string) => (raw.trim() === "" ? undefined : cislo(raw));
const omezPolohu = (mm: number, L: number) => Math.min(L + ZA_MM, Math.max(-PRED_MM, mm));

const IKONA_DRUHU = { blok: IconBlock, varovani: IconWarn, ok: IconOk, info: IconInfo } as const;

export function KalkHmotnost({ t, priklady }: { t: Texts; priklady: PrikladHmotnosti[] }) {
  const vzory = priklady.map((p) => ({ ...p, stav: normalizuj(p.stav) }));
  const vychozi = vzory[0]?.stav ?? PRAZDNY;
  const [surovy, set] = useStavVUrl<Stav>(vychozi);
  const s = normalizuj(surovy);
  const veci = s.veci;

  // Změny od uživatele (ne načtení z adresy) se ohlásí čtečce.
  const uzivatel = useRef(false);
  const nastav = (z: Partial<Stav>) => {
    uzivatel.current = true;
    set(z);
  };

  const [otevrena, setOtevrena] = useState<string | null>(null);
  const [odebrana, setOdebrana] = useState<{ vec: Vec; index: number } | null>(null);
  const [nabidka, setNabidka] = useState(false);
  const [hledat, setHledat] = useState("");
  const [filtr, setFiltr] = useState("vse");
  const [fokus, setFokus] = useState<string | null>(null);
  const [cesta, setCesta] = useState<HodnotyCesty>({});
  useEffect(() => setCesta(ctiCestu()), []);

  // ---------- vstup enginu ----------
  const vazeni = s.zak !== "g";
  const rozvor = v(s.roz, MEZE.roz);
  const L = rozvor ?? 4000; // jen pro kreslení posuvníku, dokud rozvor není platný (výpočet pak neproběhne)
  const latka = (x: Vec) => PODLE_ID.get(x.d)?.latka;
  const pocitane: Vec[] = [];
  let chybi = 0;
  let mimo = 0;
  for (const x of veci) {
    if (vazeni && x.z) continue;
    if (x.h.trim() === "") chybi++;
    else if (v(x.h, latka(x) ? MEZE.l : MEZE.kg) === null) mimo++;
    else pocitane.push(x);
  }
  const polozka = (x: Vec): PolozkaHmotnosti => {
    const l = latka(x);
    const h = cislo(x.h);
    return { id: x.id, ...(l ? { litru: h, latka: l } : { hmotnostKg: h }), ks: x.ks, polohaMm: omezPolohu(x.mm, L) };
  };
  const maxPredniKg = volitelne(s.mp);
  const maxZadniKg = volitelne(s.mz);
  const minPredniProc = volitelne(s.min);
  const tp: VstupHmotnosti["tp"] = {
    maxKg: cislo(s.max),
    rozvorMm: cislo(s.roz),
    ...(maxPredniKg !== undefined ? { maxPredniKg } : {}),
    ...(maxZadniKg !== undefined ? { maxZadniKg } : {}),
  };
  const zaklad: VstupHmotnosti["zaklad"] = vazeni
    ? { druh: "vazeniPredniCelkem", predniKg: cislo(s.vp), celkemKg: cislo(s.vc) }
    : { druh: "odhad", celkemKg: cislo(s.g) };
  const r = hmotnostANapravy({
    tp,
    zaklad,
    polozky: pocitane.map(polozka),
    ...(minPredniProc !== undefined ? { minPredniProc } : {}),
  });

  // ---------- texty k věcem ----------
  const nazevVeci = (x: Vec) => x.n.trim() || t[`hm.pr.${x.d}`] || "";
  const titulVeci = (x: Vec) => (x.ks > 1 ? fill(t["hm.titulKs"], { n: String(x.ks), nazev: nazevVeci(x) }) : nazevVeci(x));
  const polohaText = (mmRaw: number) => {
    const mm = omezPolohu(mmRaw, L);
    if (mm < 0) return fill(t["hm.poloha.pred"], { m: metru(-mm) });
    if (mm === 0) return t["hm.poloha.naPredni"] ?? "";
    if (mm < L) return fill(t["hm.poloha.za"], { m: metru(mm) });
    if (mm === L) return t["hm.poloha.naZadni"] ?? "";
    return fill(t["hm.poloha.zaZadni"], { m: metru(mm), z: metru(mm - L) });
  };
  const hodnotaText = (x: Vec) => {
    const n = parseDecimal(x.h);
    if (x.h.trim() === "" || n === null) return t["hm.metaChybi"] ?? "";
    return `${fmt(n, 2)}${NBSP}${latka(x) ? "l" : "kg"}`;
  };
  const metaVeci = (x: Vec) =>
    x.ks > 1 && x.h.trim() !== ""
      ? fill(t["hm.metaKs"], { ks: String(x.ks), h: hodnotaText(x), poloha: polohaText(x.mm) })
      : fill(t["hm.meta"], { h: hodnotaText(x), poloha: polohaText(x.mm) });
  // Každá věc má ikonu (žádné osamělé číslo v seznamu ani v nákresu); bez vlastní ikony obecná.
  const ikonaVeci = (x: Vec) => {
    const I = PODLE_ID.get(x.d)?.ikona ?? IconCustom;
    return <I className="cx-icon" />;
  };

  // ---------- výsledek ----------
  const ok = r.stav === "ok" ? r : null;
  const kody = new Set(ok?.kontroly.map((k) => k.kod) ?? []);

  // Nosič kol a koule tažného (S14): mez zadává uživatel. Hmotnost věcí na nosiči sečte engine, i u věcí, které
  // byly ve voze při vážení (nosič zatěžují stejně). Varování, když věci na nosiči mez překročí.
  const kontrolyNosice = ok
    ? veci.flatMap((x) => {
        const co = NA_NOSICI[x.d];
        const mez = co && x.nm ? v(x.nm, MEZE.kg) : null;
        if (!co || mez === null) return [];
        const naNem = veci.filter((y) => co.includes(y.d) && v(y.h, MEZE.kg) !== null);
        if (!naNem.length) return [];
        const rn = hmotnostANapravy({ tp, zaklad, polozky: naNem.map(polozka) });
        if (rn.stav !== "ok") return [];
        const nad = rn.pridanoKg > mez;
        const kod = `${x.d === "nosic" ? "NOSIC" : "KOULE"}_${nad ? "NAD" : "OK"}`;
        return [{ kod, druh: nad ? ("varovani" as const) : ("ok" as const), hodnoty: { zatez: rn.pridanoKg, mez } }];
      })
    : [];
  const nosicNad = kontrolyNosice.find((k) => k.druh === "varovani");
  const naprava = (predni: boolean): AxleReadout => {
    const label = t[predni ? "hm.predni" : "hm.zadni"] ?? "";
    const mez = predni ? maxPredniKg : maxZadniKg;
    if (!ok) return { label, loadKg: null, limitKg: null, state: "info", stateWord: "", valueText: "–" };
    const load = predni ? ok.predniKg : ok.zadniKg;
    const added = predni ? ok.pridanoPredniKg : ok.pridanoZadniKg;
    const rez = predni ? ok.rezervaPredniKg : ok.rezervaZadniKg;
    if (load === null)
      return {
        label,
        loadKg: null,
        addedKg: added,
        limitKg: mez ?? null,
        state: "info",
        stateWord: t["hm.ax.nezjisteno"] ?? "",
        valueText: "–",
        detailText: fill(t["hm.ax.bezVazeni"], { p: `${znamenko(added)}${NBSP}kg` }),
      };
    const nad = kody.has(predni ? "PREDNI_NAD" : "ZADNI_NAD");
    const malo = predni && kody.has("PREDNI_MALO");
    const state: AxleState = nad ? "block" : malo ? "warn" : mez === undefined ? "info" : "ok";
    const slovo = { block: "hm.ax.block", warn: "hm.ax.warn", info: "hm.ax.bezMeze", ok: "hm.ax.ok" }[state];
    const detail =
      mez === undefined || rez === null ? t["hm.ax.doplnte"] : fill(t[rez >= 0 ? "hm.ax.rezerva" : "hm.ax.nad"], { mez: kg(mez), r: kg(Math.abs(rez)) });
    return { label, loadKg: load, addedKg: added, limitKg: mez ?? null, state, stateWord: t[slovo] ?? "", valueText: kg(load), detailText: detail };
  };
  const predni = naprava(true);
  const zadni = naprava(false);
  const vetaNapravy = (a: AxleReadout) =>
    a.loadKg === null
      ? fill(t["hm.ax.vetaOdhad"], { naprava: a.label })
      : fill(t[a.limitKg !== null ? "hm.ax.vetaMez" : "hm.ax.veta"], {
          naprava: a.label,
          kg: a.valueText,
          mez: a.limitKg !== null ? kg(a.limitKg) : "",
          stav: a.stateWord.toLowerCase(),
        });

  const prvniBlok = ok?.kontroly.find((k) => k.druh === "blok");
  const varovani = ok?.kontroly.find((k) => k.druh === "varovani");
  const status: { kind: "ok" | "warn" | "block"; word: string } = !ok
    ? { kind: "block", word: t["hm.stav.chyba"] ?? "" }
    : prvniBlok
      ? { kind: "block", word: t[`hm.stav.${prvniBlok.kod}`] ?? "" }
      : varovani
        ? { kind: "warn", word: t[`hm.stav.${varovani.kod}`] ?? "" }
        : nosicNad
          ? { kind: "warn", word: t[`hm.stav.${nosicNad.kod}`] ?? "" }
          : { kind: "ok", word: t[vazeni ? "hm.stav.V_MEZICH" : "hm.stav.CELKEM_OK"] ?? "" };
  const maxKg = tp.maxKg;
  const dockValue = (() => {
    if (!ok) return undefined;
    const h = prvniBlok?.hodnoty;
    if (h && (prvniBlok.kod === "PREDNI_NAD" || prvniBlok.kod === "ZADNI_NAD")) return `${cele(h.naprava!)}${NBSP}/ ${kg(h.max!)}`;
    return `${cele(ok.celkemKg)}${NBSP}/ ${kg(maxKg)}`;
  })();
  const nepocitaVeta = [
    chybi ? fill(t[`hm.nepocita.${tvar(chybi)}`], { n: String(chybi) }) : "",
    mimo ? fill(t[`hm.mimo.${tvar(mimo)}`], { n: String(mimo) }) : "",
  ]
    .filter(Boolean)
    .join(" ");

  const chybaVeta = (() => {
    if (r.stav === "ok") return "";
    if (r.pole === "zaklad.celkemKg" && vazeni && v(s.vp, MEZE.vp) !== null && v(s.vc, MEZE.vc) !== null) return t["hm.chybaZadni"] ?? "";
    const klic = r.pole === "zaklad.celkemKg" ? `hm.pole.zaklad.celkemKg.${vazeni ? "v" : "g"}` : `hm.pole.${r.pole.replace(/\[\d+\].*$/, "")}`;
    return fill(t["hm.chyba"], { pole: t[klic] ?? r.pole });
  })();

  const souhrnVeta = ok
    ? `${vetaNapravy(predni)} ${vetaNapravy(zadni)} ${fill(t["hm.ax.vetaCelkem"], { kg: kg(ok.celkemKg), max: kg(maxKg) })}`
    : chybaVeta;
  const ohlasit = `${status.word}. ${souhrnVeta}${nepocitaVeta ? ` ${nepocitaVeta}` : ""}`;

  // Ohlášení změny výsledku: až se zadání na půl sekundy ustálí (STAVBA.md 3.6).
  const [ozn, setOzn] = useState("");
  useEffect(() => {
    if (!uzivatel.current) return;
    const id = setTimeout(() => setOzn(ohlasit), 500);
    return () => clearTimeout(id);
  }, [ohlasit]);

  // Lepivý výsledek na širokém okně jen tehdy, když se celý vejde do výšky okna (jinak by spodek nešel vidět).
  const koren = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const k = koren.current;
    const vys = k?.querySelector<HTMLElement>(".hm__vysledek");
    if (!k || !vys || typeof ResizeObserver === "undefined") return;
    const over = () => k.toggleAttribute("data-lepivy", vys.offsetHeight + 32 <= window.innerHeight);
    const ro = new ResizeObserver(over);
    ro.observe(vys);
    window.addEventListener("resize", over);
    over();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", over);
    };
  }, []);

  // Fokus do pole hmotnosti nově přidané věci.
  useEffect(() => {
    if (!fokus) return;
    const el = document.querySelector<HTMLInputElement>(`[data-hm-vec="${fokus}"] [data-hm-h] input`);
    if (el) {
      el.focus();
      setFokus(null);
    }
  }, [fokus, surovy]);

  // ---------- akce s věcmi ----------
  const zmen = (id: string, z: Partial<Vec>) => nastav({ veci: veci.map((x) => (x.id === id ? { ...x, ...z } : x)) });
  const noveId = () => {
    let i = veci.length + 1;
    while (veci.some((x) => x.id === `v${i}`)) i++;
    return `v${i}`;
  };
  const ahCesta = typeof cesta.ahMam === "number" && cesta.ahMam > 0 ? cesta.ahMam : null;
  const litryCesty = (k: "vodaCistaL" | "vodaSedaL") => {
    const l = cesta[k];
    return typeof l === "number" && Number.isFinite(l) && l > 0 && l <= MEZE.l[1] ? l : null;
  };
  const zCesty = (p: Predvolba) =>
    p.cesta === "baterie" ? ahCesta : p.cesta === "vodaCista" ? litryCesty("vodaCistaL") : p.cesta === "vodaSeda" ? litryCesty("vodaSedaL") : null;
  const kotva = (z: Zona) => (z === "predni" ? 0 : z === "zadni" ? L : Math.round(L / 2 / KROK_MM) * KROK_MM);
  const pridej = (p: Predvolba) => {
    if (veci.length >= MAX_VECI) return;
    const id = noveId();
    const c = zCesty(p);
    const nova: Vec = {
      id,
      d: p.id,
      n: p.cesta === "baterie" && c !== null ? fill(t["hm.pr.bateriePlan.nazev"], { ah: fmt(c, 0) }) : "",
      h: p.cesta && p.cesta !== "baterie" && c !== null ? formatDecimal(c, 1).replace(/\s/g, "") : "",
      ks: 1,
      mm: kotva(p.zona),
      z: false,
    };
    nastav({ veci: [...veci, nova] });
    setOdebrana(null);
    setOtevrena(id);
    setNabidka(false);
    setFokus(id);
    setOzn(fill(t[nova.h ? "hm.pridanoOznHotovo" : "hm.pridanoOzn"], { n: nazevVeci(nova) }));
  };
  const odeber = (x: Vec, i: number) => {
    setOdebrana({ vec: x, index: i });
    nastav({ veci: veci.filter((y) => y.id !== x.id) });
    if (otevrena === x.id) setOtevrena(null);
  };
  const vrat = () => {
    if (!odebrana) return;
    const n = [...veci];
    n.splice(Math.min(odebrana.index, n.length), 0, odebrana.vec);
    nastav({ veci: n });
    setOzn(fill(t["hm.vraceno"], { n: nazevVeci(odebrana.vec) }));
    setOdebrana(null);
  };
  const vyberPriklad = (id: string) => {
    const p = vzory.find((x) => x.id === id);
    if (!p) return;
    nastav(p.stav);
    setOtevrena(null);
    setOdebrana(null);
  };
  const aktivniPriklad = vzory.find((p) => JSON.stringify(p.stav) === JSON.stringify(s))?.id ?? null;

  // ---------- nabídka „Přidat věc“ ----------
  const dostupne = PREDVOLBY.filter((p) => !p.cesta || zCesty(p) !== null);
  const popisPredvolby = (p: Predvolba) => {
    const c = zCesty(p);
    if (p.cesta === "baterie" && c !== null) return fill(t["hm.pr.bateriePlan.d"], { ah: fmt(c, 0) });
    if (p.cesta && c !== null) return fill(t["hm.pr.vodaPlan.d"], { l: fmt(c, 1) });
    return t[`hm.zona.${p.zona}`] ?? "";
  };
  const q = bezDiakritiky(hledat.trim());
  const dlazdice = dostupne
    .filter((p) => (filtr === "vse" || p.sk === filtr) && (!q || bezDiakritiky(t[`hm.pr.${p.id}`] ?? "").includes(q)))
    .map((p) => {
      const nazev = t[`hm.pr.${p.id}`] ?? "";
      const pocet = veci.filter((x) => x.d === p.id).length;
      const I = p.ikona;
      return {
        id: p.id,
        label: nazev,
        detail: popisPredvolby(p),
        icon: I ? <I className="cx-icon" /> : undefined,
        countText: pocet ? fill(t["hm.pridanoKs"], { n: String(pocet) }) : undefined,
        ariaLabel: fill(t["hm.pridatAria"], { n: nazev, d: popisPredvolby(p) }),
        onAdd: () => pridej(p),
        disabled: veci.length >= MAX_VECI,
        custom: p.id === "vlastni",
      };
    });
  const filtry = [{ value: "vse", label: t["hm.sk.vse"] ?? "" }, ...SKUPINY.filter((k) => dostupne.some((p) => p.sk === k)).map((k) => ({ value: k, label: t[`hm.sk.${k}`] ?? "" }))];

  // ---------- souhrny oddílů ----------
  const maxOk = v(s.max, MEZE.max);
  const tpSouhrn =
    maxOk !== null && rozvor !== null
      ? fill(t["hm.f.tpSouhrn"], { max: kg(maxOk), rozvor: mmText(rozvor) }) +
        (maxPredniKg !== undefined && maxZadniKg !== undefined && Number.isFinite(maxPredniKg) && Number.isFinite(maxZadniKg)
          ? fill(t["hm.f.tpNapravy"], { p: cele(maxPredniKg), z: kg(maxZadniKg) })
          : "")
      : t["hm.f.chybi"];
  const vp = v(s.vp, MEZE.vp);
  const vc = v(s.vc, MEZE.vc);
  const g = v(s.g, MEZE.g);
  const vahaSouhrn = vazeni
    ? vp !== null && vc !== null
      ? fill(t["hm.f.vahaV"], { p: kg(vp), c: kg(vc) })
      : t["hm.f.chybi"]
    : g !== null
      ? fill(t["hm.f.vahaG"], { g: kg(g) })
      : t["hm.f.chybi"];
  const veciSouhrn = veci.length
    ? fill(t["hm.f.veciSouhrn"], { n: fill(t[`hm.veci.${tvar(veci.length)}`], { n: String(veci.length) }), kg: ok ? kg(ok.pridanoKg) : "–" })
    : t["hm.f.veciNic"];

  // ---------- kontroly ----------
  const hodnotyKontroly = (h: Record<string, number> = {}) => {
    const o: Record<string, string> = {};
    for (const [k, x] of Object.entries(h)) o[k] = k === "podil" || k === "min" ? fmt(x, 0) : k === "pocet" ? String(x) : kg(x);
    return o;
  };
  const kontroly = [
    ...(ok?.kontroly ?? []).map((k) => {
      const klic =
        k.kod === "V_MEZICH" && (maxPredniKg === undefined || maxZadniKg === undefined)
          ? "hm.k.V_MEZICH_BEZ"
          : k.kod === "ZA_NAPRAVOU"
            ? `hm.k.ZA_NAPRAVOU.${tvar(k.hodnoty?.pocet ?? 1)}`
            : `hm.k.${k.kod}`;
      return { kod: k.kod as string, druh: k.druh, slovo: t[`hm.kslovo.${k.kod}`] ?? "", text: fill(t[klic], hodnotyKontroly(k.hodnoty)) };
    }),
    ...kontrolyNosice.map((k) => ({ kod: k.kod, druh: k.druh, slovo: t[`hm.kslovo.${k.kod}`] ?? "", text: fill(t[`hm.k.${k.kod}`], hodnotyKontroly(k.hodnoty)) })),
  ].sort((a, b) => PORADI_DRUHU[a.druh] - PORADI_DRUHU[b.druh]);

  // ---------- boční pohled ----------
  const polozkyKresby: AxleItem[] = ok
    ? veci.flatMap((x, i) => {
        const q2 = ok.polozky.find((p) => p.id === x.id);
        if (!q2) return [];
        const I = PODLE_ID.get(x.d)?.ikona ?? IconCustom;
        return [
          {
            id: x.id,
            positionMm: omezPolohu(x.mm, L),
            label: titulVeci(x),
            valueText: kg(q2.celkemKg),
            description: fill(t["hm.ax.popis"], {
              n: titulVeci(x),
              kg: kg(q2.celkemKg),
              poloha: polohaText(x.mm),
              p: `${znamenko(q2.predniKg)}${NBSP}kg`,
              z: `${znamenko(q2.zadniKg)}${NBSP}kg`,
            }),
            icon: <I className="cx-icon" />,
            mark: String(i + 1),
          },
        ];
      })
    : [];

  // ---------- řádek věci ----------
  const radek = (x: Vec, i: number) => {
    const p = PODLE_ID.get(x.d)!;
    const q2 = ok?.polozky.find((y) => y.id === x.id);
    const otevreny = otevrena === x.id;
    const zvazeno = vazeni && x.z;
    const nazev = nazevVeci(x);
    const hint = p.latka
      ? fill(t[`hm.hint.${p.latka}`], { voda: fmt(HUSTOTA_KG_L.voda, 3), nafta: fmt(HUSTOTA_KG_L.nafta, 3) })
      : t[`hm.hint.${p.hint ?? p.sk}`];
    const krok = `5${NBSP}cm`;
    return (
      <li key={x.id} data-hm-vec={x.id}>
        <ItemRow
          icon={ikonaVeci(x)}
          title={titulVeci(x)}
          meta={metaVeci(x)}
          value={zvazeno ? undefined : q2 ? fill(t["hm.rozlozeni"], { p: znamenko(q2.predniKg), z: znamenko(q2.zadniKg) }) : t["hm.nepocitaSe"]}
          muted={zvazeno}
          mutedText={t["hm.zvazeno"]}
          expanded={otevreny}
          toggle={{ label: t["hm.upravit"]!, closeLabel: t["hm.zavrit"], aria: `${t["hm.upravit"]}: ${nazev}`, onClick: () => setOtevrena(otevreny ? null : x.id) }}
          remove={{ label: t["hm.odebrat"]!, aria: `${t["hm.odebrat"]}: ${nazev}`, onClick: () => odeber(x, i) }}
        >
          <div className="hm-vec__pole">
            <div data-hm-h>
              <Cislo
                label={t[p.latka ? "hm.objem" : "hm.hmotnostKusu"]}
                unit={p.latka ? "l" : "kg"}
                value={x.h}
                onChange={(h) => zmen(x.id, { h })}
                min={(p.latka ? MEZE.l : MEZE.kg)[0]}
                max={(p.latka ? MEZE.l : MEZE.kg)[1]}
                chyba={t["spol.rozsah"]!}
                hint={hint}
              />
            </div>
            <Stepper
              label={t["hm.ks"]}
              value={x.ks}
              min={1}
              max={50}
              unit={t["hm.ksJedn"]}
              onChange={(ks) => zmen(x.id, { ks })}
              decLabel={fill(t["hm.ksMinus"], { n: nazev })}
              incLabel={fill(t["hm.ksPlus"], { n: nazev })}
            />
          </div>
          {NA_NOSICI[p.id] ? (
            <Cislo
              label={t[`hm.mez.${p.id}`]}
              unit="kg"
              value={x.nm ?? ""}
              onChange={(nm) => zmen(x.id, { nm })}
              min={MEZE.kg[0]}
              max={MEZE.kg[1]}
              chyba={t["spol.rozsah"]!}
              hint={t[`hm.mezHint.${p.id}`]}
            />
          ) : null}
          <Slider
            label={t["hm.poloha"]}
            value={omezPolohu(x.mm, L)}
            min={-PRED_MM}
            max={L + ZA_MM}
            step={KROK_MM}
            onChange={(mm) => zmen(x.id, { mm })}
            formatValue={(mm) => polohaText(mm)}
            decrement={{ text: `−${NBSP}${krok}`, label: fill(t["hm.dopredu"], { n: nazev, o: krok }) }}
            increment={{ text: `+${NBSP}${krok}`, label: fill(t["hm.dozadu"], { n: nazev, o: krok }) }}
            marks={[
              { value: 0, label: t["hm.predni"] },
              { value: L, label: t["hm.zadni"] },
            ]}
            note={fill(t["hm.polohaHint"], { rozvor: metru(L) })}
          />
          <TextField label={t["hm.nazev"]} value={x.n} onChange={(n) => zmen(x.id, { n })} placeholder={t[`hm.pr.${x.d}`]} hint={t["hm.nazevHint"]} maxLength={60} />
          {vazeni ? (
            <label className="kalk-check">
              <input type="checkbox" checked={x.z} onChange={(e) => zmen(x.id, { z: e.currentTarget.checked })} aria-describedby={`hm-bylo-${x.id}`} />
              <span>
                {t["hm.bylo"]}
                <span className="cx-hint hm-vec__bylo" id={`hm-bylo-${x.id}`}>
                  {t["hm.byloHint"]}
                </span>
              </span>
            </label>
          ) : null}
        </ItemRow>
      </li>
    );
  };
  const vratit = odebrana ? (
    <li key="hm-vratit">
      <UndoNotice
        autoFocus
        text={fill(t["hm.odebrano"], { n: nazevVeci(odebrana.vec) })}
        actionLabel={t["hm.vratit"]!}
        actionAria={`${t["hm.vratit"]}: ${nazevVeci(odebrana.vec)}`}
        onAction={vrat}
      />
    </li>
  ) : null;

  const kartaSdileni = ok
    ? {
        title: t["hm.karta.title"]!,
        inputs: fill(t["hm.karta.inputs"], { max: kg(maxKg), rozvor: mmText(L) }),
        primary: { label: t["hm.celkem"]!, value: cele(ok.celkemKg), unit: "kg" },
        secondary: [
          { label: t["hm.rezerva"]!, value: cele(ok.rezervaKg), unit: "kg" },
          ...(ok.predniKg !== null && ok.zadniKg !== null
            ? [
                { label: t["hm.predni"]!, value: cele(ok.predniKg), unit: "kg" },
                { label: t["hm.zadni"]!, value: cele(ok.zadniKg), unit: "kg" },
              ]
            : []),
        ],
      }
    : null;

  const zCestyVety = [
    ahCesta !== null ? fill(t["hm.zCestyBaterie"], { ah: fmt(ahCesta, 0) }) : "",
    litryCesty("vodaCistaL") !== null || litryCesty("vodaSedaL") !== null ? t["hm.zCestyVoda"] : "",
  ].filter(Boolean);

  return (
    <div className="hm" id="hm-kalk" ref={koren}>
      <div className="hm__priklady">
        <ExamplePicker
          compact
          title={t["hm.priklady"]}
          items={vzory.map((p) => ({ id: p.id, label: p.nazev, description: p.popis }))}
          activeId={aktivniPriklad}
          onSelect={vyberPriklad}
        />
        {zCestyVety.length ? <p className="cx-hint">{zCestyVety.join(" ")}</p> : null}
      </div>

      <div className="hm__vysledek">
        {ok ? (
          <ResultCard
            id="hm-vysledek"
            title={t["hm.vysledek"]}
            primary={{
              label: t["hm.celkem"],
              value: cele(ok.celkemKg),
              unit: "kg",
              note:
                fill(t[ok.rezervaKg >= 0 ? "hm.zMax" : "hm.zMaxNad"], { max: kg(maxKg), r: kg(Math.abs(ok.rezervaKg)) }) +
                (vazeni ? "" : `${NBSP}· ${t["hm.zMaxOdhad"]}`),
            }}
            secondary={[
              ok.podilPredniProc !== null
                ? { label: t["hm.podil"], value: fmt(ok.podilPredniProc, 0), unit: "%", note: t["hm.podilNote"] }
                : { label: t["hm.podil"], value: t["hm.ax.nezjisteno"] ?? "–", note: t["hm.podilNoteOdhad"] },
            ]}
            status={status}
          >
            <div className="hm__sdileni" role="group" aria-label={t["hm.h2dal"]}>
              <Sdileni t={t} karta={kartaSdileni} />
            </div>
            <AxleLoadView
              label={t["hm.ax.label"]!}
              summary={souhrnVeta}
              wheelbaseMm={L}
              front={predni}
              rear={zadni}
              items={polozkyKresby}
              itemsLabel={t["hm.ax.items"]!}
              activeId={otevrena ?? undefined}
              keys={{ base: t["hm.ax.base"]!, added: t["hm.ax.added"]!, over: t["hm.ax.over"]!, limit: t["hm.ax.limit"]! }}
              caption={fill(t["hm.ax.caption"], { rozvor: mmText(L) })}
            />
            {nepocitaVeta ? (
              <Notice kind="warn" word={t["hm.nepocitaSlovo"] ?? ""}>
                <p>{nepocitaVeta}</p>
              </Notice>
            ) : null}
            {!vazeni ? (
              <p className="hm-vyzva">
                <IconInfo className="cx-icon" />
                <span>
                  <b>{t["hm.vyzvaSlovo"]}</b> {t["hm.vyzva"]}
                </span>
              </p>
            ) : null}
          </ResultCard>
        ) : (
          <section className="cx-result" id="hm-vysledek" aria-labelledby="hm-vysledek-title">
            <div className="cx-result__head">
              <h2 className="cx-result__title" id="hm-vysledek-title">
                {t["hm.vysledek"]}
              </h2>
            </div>
            <Hlaska kind="block" word={t["spol.stop"]!}>
              {chybaVeta}
            </Hlaska>
          </section>
        )}
      </div>

      <div className="hm__zadani">
        <FoldSection level={2} title={t["hm.f.tp"]} summary={tpSouhrn} openWide>
          <div className="kalk-mrizka">
            <Cislo label={t["hm.tp.max"]} unit="kg" value={s.max} onChange={(max) => nastav({ max })} min={MEZE.max[0]} max={MEZE.max[1]} chyba={t["spol.rozsah"]!} hint={t["hm.tp.maxHint"]} />
            <Cislo label={t["hm.tp.rozvor"]} unit="mm" value={s.roz} onChange={(roz) => nastav({ roz })} min={MEZE.roz[0]} max={MEZE.roz[1]} chyba={t["spol.rozsah"]!} hint={t["hm.tp.rozvorHint"]} />
            <Cislo label={t["hm.tp.mp"]} unit="kg" value={s.mp} onChange={(mp) => nastav({ mp })} min={MEZE.naprava[0]} max={MEZE.naprava[1]} chyba={t["spol.rozsah"]!} />
            <Cislo label={t["hm.tp.mz"]} unit="kg" value={s.mz} onChange={(mz) => nastav({ mz })} min={MEZE.naprava[0]} max={MEZE.naprava[1]} chyba={t["spol.rozsah"]!} />
          </div>
          <p className="cx-hint">{t["hm.tp.napravyHint"]}</p>
          <details className="kalk-predpoklady" open={s.min.trim() !== "" || undefined}>
            <summary>{t["hm.tp.podrobnosti"]}</summary>
            <div className="kalk-mrizka">
              <Cislo label={t["hm.tp.min"]} unit="%" value={s.min} onChange={(min) => nastav({ min })} min={MEZE.min[0]} max={MEZE.min[1]} chyba={t["spol.rozsah"]!} hint={t["hm.tp.minHint"]} />
            </div>
          </details>
        </FoldSection>

        <FoldSection level={2} title={t["hm.f.vaha"]} summary={vahaSouhrn} openWide>
          <SegmentedControl
            legend={t["hm.jak"]}
            value={vazeni ? "v" : "g"}
            onChange={(zak) => nastav({ zak })}
            options={[
              { value: "v", label: t["hm.jak.v"], sub: t["hm.jak.vSub"] },
              { value: "g", label: t["hm.jak.g"], sub: t["hm.jak.gSub"] },
            ]}
          />
          {vazeni ? (
            <div className="kalk-mrizka">
              <Cislo label={t["hm.vp"]} unit="kg" value={s.vp} onChange={(x) => nastav({ vp: x })} min={MEZE.vp[0]} max={MEZE.vp[1]} chyba={t["spol.rozsah"]!} hint={t["hm.vpHint"]} />
              <Cislo label={t["hm.vc"]} unit="kg" value={s.vc} onChange={(x) => nastav({ vc: x })} min={MEZE.vc[0]} max={MEZE.vc[1]} chyba={t["spol.rozsah"]!} hint={t["hm.vcHint"]} />
            </div>
          ) : (
            <div className="kalk-mrizka">
              <Cislo label={t["hm.g"]} unit="kg" value={s.g} onChange={(x) => nastav({ g: x })} min={MEZE.g[0]} max={MEZE.g[1]} chyba={t["spol.rozsah"]!} hint={fill(t["hm.gHint"], { ridic: fmt(RIDIC_KG, 0) })} />
            </div>
          )}
        </FoldSection>

        <FoldSection level={2} title={t["hm.f.veci"]} summary={veciSouhrn} defaultOpen openWide>
          <p className="cx-hint">{t[vazeni ? "hm.veciHint" : "hm.veciHintG"]}</p>
          {veci.length || odebrana ? (
            <ul className="hm__seznam">
              {veci.map((x, i) => (
                <Fragment key={x.id}>
                  {odebrana && odebrana.index === i ? vratit : null}
                  {radek(x, i)}
                </Fragment>
              ))}
              {odebrana && odebrana.index >= veci.length ? vratit : null}
            </ul>
          ) : (
            <p>{t["hm.veciPrazdne"]}</p>
          )}
          <Button
            block
            variant={nabidka ? "secondary" : "primary"}
            icon={<IconPlus className="cx-icon" />}
            aria-expanded={nabidka}
            aria-controls="hm-nabidka"
            onClick={() => setNabidka(!nabidka)}
          >
            {t[nabidka ? "hm.pridatZavrit" : "hm.pridat"]}
          </Button>
          {nabidka ? (
            <>
              {veci.length >= MAX_VECI ? <p className="cx-hint">{fill(t["hm.limitVeci"], { max: String(MAX_VECI) })}</p> : null}
              <TilePicker
                id="hm-nabidka"
                searchLabel={t["hm.hledat"]!}
                search={hledat}
                onSearch={setHledat}
                filterLegend={t["hm.skupina"]!}
                filters={filtry}
                filter={filtr}
                onFilter={setFiltr}
                resultsText={fill(t["hm.nalezeno"], { n: String(dlazdice.length) })}
                tiles={dlazdice}
              />
            </>
          ) : null}
        </FoldSection>
      </div>

      <div className="hm__dal">
        {ok ? (
          <section className="kontroly-sekce" aria-labelledby="hm-h-kontrola">
            <h2 id="hm-h-kontrola">{t["hm.h2kontrola"]}</h2>
            <ul className="kontroly">
              {kontroly.map((k, i) => {
                const I = IKONA_DRUHU[k.druh];
                return (
                  <li key={`${k.kod}-${i}`} className={`kontrola kontrola--${k.druh}`}>
                    <span className="kontrola__druh">
                      <I className="cx-icon" />
                      {k.slovo}
                    </span>
                    <span className="kontrola__text">{k.text}</span>
                  </li>
                );
              })}
            </ul>
            <p className="cx-hint">
              {t["hm.prirucka"]} <a href="/cs/lekce/hmotnost-a-limit-3-5-t/">{t["hm.priruckaOdkaz"]}</a>
            </p>
          </section>
        ) : null}
        <p className="cx-hint">{t["hm.podklad"]}</p>
      </div>

      <p className="cx-visually-hidden" aria-live="polite" aria-atomic="true">
        {ozn}
      </p>
      <ResultDock
        targetId="hm-vysledek"
        scopeId="hm-kalk"
        label={t["hm.dock"]!}
        kind={status.kind}
        word={status.word}
        value={dockValue}
        actionLabel={t["hm.ukazat"]!}
        actionAria={t["hm.ukazatAria"]}
      />
    </div>
  );
}
