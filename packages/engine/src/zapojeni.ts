// Průvodce zapojením: z výběru komponent sestaví projekt pro živé schéma (docs/KALKULACKY_ALFA.md, kapitola H).
// Počítá jen proudy jednotlivých kabelů a velikost regulátoru. Průřezy a pojistky pak dává navrhSchematu
// (kalkulačka průřezu v1.1), rozložení je jen logická poloha komponent (sloupec, řádek).
import type { KabelProjektu, KomponentaProjektu, Projekt, RezimSchematu } from "@caravanix/data";
import { jmenoviteNapeti, navrhMenice, type Chyba, type Soustava } from "./alfa.ts";
import { doporuceniVyrobcu } from "@caravanix/data";
import { FUSES, POMER_POJISTKY, navrhVodice } from "./vodic.ts";
import { navrhSVyrobcem } from "./vyrobci.ts";

/** Běžné jmenovité proudy regulátorů MPPT [A]. */
export const RADA_MPPT = [10, 15, 20, 30, 40, 50, 60, 70, 85, 100] as const;
/** Ztráta boosteru: vstupní proud je o 10 % větší než výstupní (stejný předpoklad jako projekt R1). */
export const ZTRATA_BOOSTERU = 1.1;
/** Nejvýš spotřebičů ve schématu (víc se do kresby nevejde čitelně). */
export const MAX_SPOTREBICU = 8;
/** Úplné zapojení: nejvýš 16 okruhů ve skříňce (kapitola O, Radek 29. 11. 2026: „víc spotřebičů“). */
export const MAX_OKRUHU_UPLNE = 16;

export interface SpotrebicZapojeni {
  id: string;
  /** Typ pro ikonu ve schématu (lednice, svetla, cerpadlo, zasuvka, …). */
  typ: string;
  nazev: string;
  prikonW: number;
  /** Dovolený úbytek napětí: 3 % elektronika a lednice, 5 % běžné, 10 % světla. */
  ubytekProc: 3 | 5 | 10;
  rezimy: RezimSchematu[];
  /** Typický spotřebič s doporučením výrobce (průřez a pojistka podle návodu, je-li větší). */
  vyrobce?: string;
}

export interface VstupZapojeni {
  napeti: Soustava;
  baterieAh: number;
  /** Výkon solárních panelů [Wp], 0 = bez soláru. */
  solarWp: number;
  /** Jmenovitý (výstupní) proud boosteru [A], 0 = bez boosteru. */
  boosterA: number;
  /** Nabíjecí proud nabíječky z 230 V [A], 0 = bez nabíječky. */
  nabijeckaA: number;
  /** Trvalý výkon měniče [W], 0 = bez měniče. */
  menicW: number;
  spotrebice: SpotrebicZapojeni[];
  /** Délky tras podle id kabelu [m]; chybějící doplní výchozí. */
  delky?: Record<string, number>;
  /** Názvy komponent podle id (texty dodává web). */
  nazvy?: Record<string, string>;
  /** Napětí vozu (alternátor), výchozí = napětí obytné baterie; booster pak bere proud × Ubat ÷ Uvozu × 1,1. */
  napetiVozu?: Soustava;
  /** Přívod pojistkové skříňky dimenzovat na součet pojistek okruhů (revize 18. 11. 2026), ne na součet příkonů. */
  privodNaPojistky?: boolean;
  /** Trvalý vybíjecí proud BMS [A] a doporučený nabíjecí proud baterie [A] pro kontrolu. */
  maxProudBmsA?: number;
  maxNabijeciA?: number;
  /**
   * Úplné zapojení (Radek 18. 11. 2026: „všechny pojistky a situace“): přípojnice, hlavní vedení baterie s hlavní
   * pojistkou, vypínačem a bočníkem, pojistky u správného konce kabelů (booster na obou), odpojovač FV, strana 230 V.
   */
  uplne?: boolean;
  /** Při úplném zapojení: zásuvky 230 V z měniče (a z přípojky), výchozí true, když je měnič. */
  zasuvky230?: boolean;
}

export type HlaskaZapojeni = "REGULATOR_NAD_100A" | "MENIC_NAD_150A";

export interface Zapojeni {
  stav: "ok";
  projekt: Projekt;
  /** Zvolený regulátor MPPT [A] (nejbližší vyšší z řady), null bez soláru. */
  regulatorA: number | null;
  /** Proud z panelů přepočtený na baterii [A], null bez soláru. */
  proudSolaruA: number | null;
  /** Proud měniče z baterie [A], null bez měniče. */
  proudMeniceA: number | null;
  hlasky: HlaskaZapojeni[];
  /** Největší proud hlavní pojistkou u baterie [A]: větší ze součtu odběrů (skříňka + měnič) a součtu nabíjení. */
  hlavniProudA: number;
  /** Hlavní pojistka z řady v1.1 (≥ 1,25 × hlavniProudA); null, když proud řadu přesahuje (hlavní vedení podle odborníka). */
  hlavniPojistkaA: number | null;
  /** Proud z baterie přes BMS a nabíjecí proud nad zadanou mez. */
  nadBms: boolean;
  nadNabijeci: boolean;
  /** Součet odběrů z baterie (skříňka + měnič) a součet nabíjecích proudů [A] (pro kontrolu schématu). */
  odberA: number;
  nabijeniA: number;
}

/** Výchozí délky tras [m] podle id kabelu (typická malá dodávka jako R1). */
export const VYCHOZI_DELKY: Record<string, number> = {
  "regulator-baterie": 1.5,
  "startovaci-booster": 4,
  "booster-baterie": 1,
  "nabijecka-baterie": 1,
  "baterie-rozvod": 0.5,
  "baterie-menic": 1,
};
export const VYCHOZI_DELKA_SPOTREBICE = 3;

const chyba = (pole: string): Chyba => ({ stav: "chyba", hlasky: ["NEPLATNY_VSTUP"], pole });
const vRozsahu = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const nulaNeboVRozsahu = (v: unknown, min: number, max: number) => v === 0 || vRozsahu(v, min, max);

export function navrhZapojeni(vstup: VstupZapojeni): Zapojeni | Chyba {
  const v = (vstup ?? {}) as VstupZapojeni;
  if (v.napeti !== 12 && v.napeti !== 24) return chyba("napeti");
  if (!vRozsahu(v.baterieAh, 10, 2000)) return chyba("baterieAh");
  if (!nulaNeboVRozsahu(v.solarWp, 10, 3000)) return chyba("solarWp");
  if (!nulaNeboVRozsahu(v.boosterA, 5, 100)) return chyba("boosterA");
  if (!nulaNeboVRozsahu(v.nabijeckaA, 2, 100)) return chyba("nabijeckaA");
  if (!nulaNeboVRozsahu(v.menicW, 50, 5000)) return chyba("menicW");
  const napetiVozu = v.napetiVozu ?? v.napeti;
  if (napetiVozu !== 12 && napetiVozu !== 24) return chyba("napetiVozu");
  if (v.maxProudBmsA !== undefined && !vRozsahu(v.maxProudBmsA, 1, 1000)) return chyba("maxProudBmsA");
  if (v.maxNabijeciA !== undefined && !vRozsahu(v.maxNabijeciA, 1, 1000)) return chyba("maxNabijeciA");
  if (!Array.isArray(v.spotrebice) || v.spotrebice.length > (v.uplne ? MAX_OKRUHU_UPLNE : MAX_SPOTREBICU)) return chyba("spotrebice");
  const idcka = new Set<string>();
  for (let i = 0; i < v.spotrebice.length; i++) {
    const s = v.spotrebice[i]!;
    if (typeof s?.id !== "string" || s.id === "" || idcka.has(s.id)) return chyba(`spotrebice[${i}].id`);
    idcka.add(s.id);
    if (!vRozsahu(s.prikonW, 0.1, 3000)) return chyba(`spotrebice[${i}].prikonW`);
    if (s.ubytekProc !== 3 && s.ubytekProc !== 5 && s.ubytekProc !== 10) return chyba(`spotrebice[${i}].ubytekProc`);
  }
  const delky = v.delky ?? {};
  for (const [id, d] of Object.entries(delky)) if (!vRozsahu(d, 0.1, 100)) return chyba(`delky.${id}`);
  const delka = (id: string, vychozi: number) => delky[id] ?? vychozi;
  const nazev = (id: string) => v.nazvy?.[id] ?? id;
  const U = jmenoviteNapeti(v.napeti);
  const hlasky: HlaskaZapojeni[] = [];

  // Zdroje vlevo: každý zdroj má svůj řádek.
  const komponenty: KomponentaProjektu[] = [];
  const kabely: KabelProjektu[] = [];
  let radek = 0;

  let regulatorA: number | null = null;
  let proudSolaruA: number | null = null;
  if (v.solarWp > 0) {
    const proud = v.solarWp / U;
    const nejvetsi = RADA_MPPT[RADA_MPPT.length - 1] as number;
    const regulator: number = RADA_MPPT.find((a) => a >= proud) ?? nejvetsi;
    proudSolaruA = proud;
    regulatorA = regulator;
    if (proud > nejvetsi) hlasky.push("REGULATOR_NAD_100A");
    komponenty.push({ id: "panel", typ: "panel", nazev: nazev("panel"), sloupec: 0, radek });
    komponenty.push({ id: "regulator", typ: "mppt", nazev: nazev("regulator"), sloupec: 1, radek });
    kabely.push({ id: "panel-regulator", od: "panel", do: "regulator", druh: "solar", rezimy: ["den"] });
    // Kabel z regulátoru se dimenzuje na jmenovitý proud regulátoru (víc regulátor nedá).
    kabely.push({
      id: "regulator-baterie",
      od: "regulator",
      do: "baterie",
      proudA: regulator,
      delkaM: delka("regulator-baterie", VYCHOZI_DELKY["regulator-baterie"]!),
      ubytekProc: 3,
      rezimy: ["den"],
    });
    radek++;
  }
  if (v.boosterA > 0) {
    komponenty.push({ id: "startovaci", typ: "startovaci", nazev: nazev("startovaci"), sloupec: 0, radek });
    komponenty.push({ id: "booster", typ: "booster", nazev: nazev("booster"), sloupec: 1, radek });
    kabely.push({
      id: "startovaci-booster",
      od: "startovaci",
      do: "booster",
      proudA: ((v.boosterA * v.napeti) / napetiVozu) * ZTRATA_BOOSTERU,
      delkaM: delka("startovaci-booster", VYCHOZI_DELKY["startovaci-booster"]!),
      ubytekProc: 3,
      rezimy: ["jizda"],
    });
    kabely.push({
      id: "booster-baterie",
      od: "booster",
      do: "baterie",
      proudA: v.boosterA,
      delkaM: delka("booster-baterie", VYCHOZI_DELKY["booster-baterie"]!),
      ubytekProc: 3,
      rezimy: ["jizda"],
    });
    radek++;
  }
  if (v.nabijeckaA > 0) {
    komponenty.push({ id: "sit", typ: "sit", nazev: nazev("sit"), sloupec: 0, radek });
    komponenty.push({ id: "nabijecka", typ: "nabijecka", nazev: nazev("nabijecka"), sloupec: 1, radek });
    kabely.push({ id: "sit-nabijecka", od: "sit", do: "nabijecka", druh: "ac", rezimy: ["kemp"] });
    kabely.push({
      id: "nabijecka-baterie",
      od: "nabijecka",
      do: "baterie",
      proudA: v.nabijeckaA,
      delkaM: delka("nabijecka-baterie", VYCHOZI_DELKY["nabijecka-baterie"]!),
      ubytekProc: 3,
      rezimy: ["kemp"],
    });
    radek++;
  }

  const n = v.spotrebice.length;
  const vystupu = (n > 0 ? 1 : 0) + (v.menicW > 0 ? 1 : 0);
  const vyska = Math.max(radek, n, vystupu, 1);
  const radekBaterie = Math.floor((vyska - 1) / 2);
  komponenty.push({ id: "baterie", typ: "baterie", nazev: nazev("baterie"), sloupec: 2, radek: radekBaterie });

  const vsechnyRezimy: RezimSchematu[] = ["den", "noc", "jizda", "kemp"];
  if (n > 0) {
    komponenty.push({ id: "rozvod", typ: "rozvod", nazev: nazev("rozvod"), sloupec: 3, radek: radekBaterie });
    // Hlavní vedení ke skříňce: všechny spotřebiče najednou (nejhorší případ), nebo na součet pojistek okruhů.
    const soucet = v.spotrebice.reduce((a, s) => a + s.prikonW, 0);
    let soucetPojistek = 0;
    if (v.privodNaPojistky)
      for (const s of v.spotrebice) {
        const vstupOkruhu = { napeti: v.napeti, rezim: "P" as const, hodnota: s.prikonW, delka: delka(`rozvod-${s.id}`, VYCHOZI_DELKA_SPOTREBICE), ubytekProc: s.ubytekProc, zpetny: 2 as const, prostredi: "n" as const };
        const vyr = s.vyrobce ? doporuceniVyrobcu.polozky.find((x) => x.id === s.vyrobce) : undefined;
        // Skutečná pojistka okruhu: u spotřebiče s výrobcem po navrhSVyrobcem (stejně jako ve schématu).
        const pojistka = vyr ? navrhSVyrobcem(vstupOkruhu, vyr).pojistka : (() => { const r = navrhVodice(vstupOkruhu); return r.stav === "ok" ? r.pojistka : null; })();
        if (pojistka !== null) soucetPojistek += pojistka;
      }
    kabely.push({
      id: "baterie-rozvod",
      od: "baterie",
      do: "rozvod",
      ...(v.privodNaPojistky && soucetPojistek > 0 ? { proudA: soucetPojistek / POMER_POJISTKY } : { prikonW: soucet }),
      delkaM: delka("baterie-rozvod", VYCHOZI_DELKY["baterie-rozvod"]!),
      ubytekProc: 3,
      rezimy: vsechnyRezimy.filter((r) => v.spotrebice.some((s) => s.rezimy.includes(r))),
    });
    v.spotrebice.forEach((s, i) => {
      komponenty.push({ id: s.id, typ: s.typ, nazev: s.nazev, sloupec: 4, radek: i });
      kabely.push({
        id: `rozvod-${s.id}`,
        od: "rozvod",
        do: s.id,
        prikonW: s.prikonW,
        delkaM: delka(`rozvod-${s.id}`, VYCHOZI_DELKA_SPOTREBICE),
        ubytekProc: s.ubytekProc,
        rezimy: s.rezimy,
        ...(s.vyrobce ? { vyrobce: s.vyrobce } : {}),
      });
    });
  }

  let proudMeniceA: number | null = null;
  if (v.menicW > 0) {
    const m = navrhMenice({ napeti: v.napeti, spotrebice: [{ prikonW: v.menicW }] });
    if (m.stav !== "ok") return chyba("menicW");
    proudMeniceA = m.proudZBaterie;
    if (m.hlasky.includes("NAD_150A")) hlasky.push("MENIC_NAD_150A");
    // Měnič přímo z baterie s vlastní pojistkou, ne přes pojistkovou skříňku.
    komponenty.push({ id: "menic", typ: "menic", nazev: nazev("menic"), sloupec: 3, radek: n > 0 ? radekBaterie + 1 : radekBaterie });
    kabely.push({
      id: "baterie-menic",
      od: "baterie",
      do: "menic",
      proudA: proudMeniceA,
      delkaM: delka("baterie-menic", VYCHOZI_DELKY["baterie-menic"]!),
      ubytekProc: 3,
      rezimy: ["den", "noc", "kemp"],
    });
  }

  const projekt: Projekt = {
    id: "vlastni",
    nazev: nazev("projekt"),
    poznamka: "",
    napeti: v.napeti,
    komponenty,
    kabely,
  };
  const proud = (id: string) => {
    const k = kabely.find((x) => x.id === id);
    return k?.proudA ?? (k?.prikonW !== undefined ? k.prikonW / v.napeti : 0);
  };
  const odber = proud("baterie-rozvod") + proud("baterie-menic");
  const nabijeni = proud("regulator-baterie") + proud("booster-baterie") + proud("nabijecka-baterie");
  const hlavniProudA = Math.max(odber, nabijeni);
  const hlavniPojistkaA = FUSES.find((f) => f >= hlavniProudA * POMER_POJISTKY) ?? null;
  if (v.uplne) uplneZapojeni(projekt, { hlavniProudA, hlavniPojistkaA, zasuvky230: v.zasuvky230 ?? v.menicW > 0, nazev, delka });
  return {
    stav: "ok",
    projekt,
    regulatorA,
    proudSolaruA,
    proudMeniceA,
    hlasky,
    hlavniProudA,
    hlavniPojistkaA,
    nadBms: v.maxProudBmsA !== undefined && odber > v.maxProudBmsA,
    nadNabijeci: v.maxNabijeciA !== undefined && nabijeni > v.maxNabijeciA,
    odberA: odber,
    nabijeniA: nabijeni,
  };
}

/** Výchozí délky kabelů úplného zapojení [m]. */
export const VYCHOZI_DELKY_UPLNE: Record<string, number> = { "baterie-sbernice": 0.5 };

/**
 * Přestaví projekt na úplné zapojení. Nabíječe a odběry se připojí k přípojnici (sběrnici), baterie k ní hlavním
 * vedením s hlavní pojistkou, vypínačem a bočníkem. Pojistka: odběry u přípojnice (od), nabíjení u přípojnice (do),
 * booster na obou koncích, hlavní vedení jistí hlavní pojistka. Rozložení: zdroje | měniče a baterie | přípojnice |
 * skříňka a měnič | spotřebiče.
 */
function uplneZapojeni(
  projekt: Projekt,
  o: {
    hlavniProudA: number;
    hlavniPojistkaA: number | null;
    zasuvky230: boolean;
    nazev: (id: string) => string;
    delka: (id: string, vychozi: number) => number;
  },
) {
  const K = projekt.kabely;
  const prejmenuj = (stary: string, novy: string, od: string, do_: string, pojistkaU: "od" | "do" | "obe") => {
    const k = K.find((x) => x.id === stary);
    if (!k) return;
    k.id = novy;
    k.od = od;
    k.do = do_;
    k.pojistkaU = pojistkaU;
    if (k.delkaM !== undefined) k.delkaM = o.delka(novy, k.delkaM);
  };
  prejmenuj("regulator-baterie", "regulator-sbernice", "regulator", "sbernice", "do");
  prejmenuj("booster-baterie", "booster-sbernice", "booster", "sbernice", "do");
  prejmenuj("nabijecka-baterie", "nabijecka-sbernice", "nabijecka", "sbernice", "do");
  prejmenuj("baterie-rozvod", "sbernice-rozvod", "sbernice", "rozvod", "od");
  prejmenuj("baterie-menic", "sbernice-menic", "sbernice", "menic", "od");
  const vstupBoosteru = K.find((x) => x.id === "startovaci-booster");
  if (vstupBoosteru) vstupBoosteru.pojistkaU = "obe";
  const fv = K.find((x) => x.id === "panel-regulator");
  if (fv) fv.prvky = [{ typ: "odpojovac-fv" }];
  const sit = K.find((x) => x.id === "sit-nabijecka");
  if (sit) sit.prvky = [{ typ: "chranic-jistic" }];
  K.push({
    id: "baterie-sbernice",
    od: "baterie",
    do: "sbernice",
    proudA: o.hlavniProudA,
    delkaM: o.delka("baterie-sbernice", VYCHOZI_DELKY_UPLNE["baterie-sbernice"]!),
    ubytekProc: 3,
    rezimy: ["den", "noc", "jizda", "kemp"],
    pojistkaU: "zadna",
    prvky: [{ typ: "hlavni-pojistka", ...(o.hlavniPojistkaA !== null ? { hodnotaA: o.hlavniPojistkaA } : {}) }, { typ: "vypinac" }, { typ: "bocnik" }],
  });
  const maMenic = projekt.komponenty.some((c) => c.id === "menic");
  if (maMenic && o.zasuvky230) {
    projekt.komponenty.push({ id: "zasuvky230", typ: "zasuvka", nazev: o.nazev("zasuvky230"), sloupec: 4, radek: 0 });
    K.push({
      id: "menic-zasuvky230",
      od: "menic",
      do: "zasuvky230",
      druh: "ac",
      rezimy: ["den", "noc", "kemp"],
      ...(sit ? { prvky: [{ typ: "prepinac" as const }] } : {}),
    });
  }

  // Rozložení.
  const C = projekt.komponenty;
  const zdroje = ["panel", "startovaci", "sit"].filter((id) => C.some((c) => c.id === id));
  const menice = ["regulator", "booster", "nabijecka"].filter((id) => C.some((c) => c.id === id));
  const radky = Math.max(zdroje.length, menice.length);
  const nastav = (id: string, sloupec: number, radek: number) => {
    const c = C.find((x) => x.id === id);
    if (c) {
      c.sloupec = sloupec;
      c.radek = radek;
    }
  };
  ["panel", "startovaci", "sit"].forEach((id, i) => {
    const r = ["regulator", "booster", "nabijecka"][i]!;
    const radek = menice.indexOf(r);
    if (C.some((c) => c.id === id)) nastav(id, 0, radek >= 0 ? radek : i);
  });
  menice.forEach((id, i) => nastav(id, 1, i));
  nastav("baterie", 1, radky);
  if (!C.some((c) => c.id === "sbernice")) C.push({ id: "sbernice", typ: "sbernice", nazev: o.nazev("sbernice"), sloupec: 2, radek: 0 });
  const spotrebice = C.filter((c) => c.sloupec === 4 && c.id !== "zasuvky230");
  const vpravo = spotrebice.length + (C.some((c) => c.id === "zasuvky230") ? 1 : 0);
  const vyska = Math.max(radky + 1, vpravo, 2);
  const stred = Math.floor((vyska - 1) / 2);
  nastav("sbernice", 2, stred);
  nastav("rozvod", 3, Math.max(0, stred - (C.some((c) => c.id === "menic") ? 1 : 0)));
  nastav("menic", 3, C.some((c) => c.id === "rozvod") ? stred + 1 : stred);
  spotrebice.forEach((c, i) => nastav(c.id, 4, i));
  nastav("zasuvky230", 4, spotrebice.length);
}
