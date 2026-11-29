// Schéma ke kontrole (vlna 1, Radek 29. 11. 2026; docs/KALKULACKY_ALFA.md, kapitola N).
// Automatický kontrolní seznam nad výsledkem průvodce zapojením. Nic nového nepočítá: jen čte, co už spočítaly
// navrhZapojeni a navrhSchematu (průřezy a pojistky kalkulačky v1.1, tabulky výrobců), a třídí to na
// v pořádku / informace / varování / blok. Texty jsou v content/cs/zapojeni.json (klíče kontrola.*).

import { navrhSchematu, type KabelSchematu } from "./schema.ts";
import { navrhZapojeni, type VstupZapojeni, type Zapojeni } from "./zapojeni.ts";

export type DruhKontroly = "blok" | "varovani" | "ok" | "info";

export type KodKontroly =
  | "KABEL_BEZ_PRUREZU" // blok: kalkulačka pro kabel nenašla průřez (hlavní vedení nebo ani 120 mm²)
  | "HLAVNI_POJISTKA_MIMO_RADU" // blok: proud hlavním vedením přesahuje řadu pojistek v1.1
  | "POJISTKA_CHYBI" // blok: stejnosměrný kabel bez pojistky
  | "POJISTKA_NA_SPATNE_STRANE" // blok: pojistka není u baterie, přípojnice, startovací baterie nebo skříňky
  | "HLAVNI_POJISTKA" // ok: hlavní pojistka u baterie s hodnotou
  | "POJISTKY_U_ZDROJE" // ok: každý kabel jištěný na straně baterie / přípojnice / skříňky
  | "BOOSTER_OBE_STRANY" // ok: booster jištěný u startovací i u obytné strany
  | "POJISTKA_NAD_KABEL" // varování: pojistka podle výrobce je větší, než kabel snese
  | "POJISTKY_V_MEZI" // ok: žádná pojistka není větší, než její kabel snese
  | "HLAVNI_VYPINAC" // ok / varování
  | "BOCNIK" // ok
  | "MINUSY" // info
  | "ODPOJOVAC_FV" // ok
  | "REGULATOR_NAD_100A" // varování
  | "MENIC_NAD_150A" // varování
  | "NAD_BMS" // varování
  | "NAD_NABIJECI" // varování
  | "BMS_ZADEJTE" // info: bez zadaného proudu BMS se nekontroluje
  | "DVE_BATERIE" // info: každá baterie vlastní pojistku, stejné propojky
  | "STRANA_230" // info: přípojka a zásuvky 230 V – elektrikář
  | "PREPINAC_230" // ok: zásuvky přes přepínač měnič / přípojka
  | "PODLE_VYROBCE" // ok: kabely spotřebičů s tabulkou výrobce
  | "MRAZ" // info: LiFePO4 nenabíjet pod 0 °C
  | "PODKLAD"; // info: podklad, ne revize

export interface PolozkaKontroly {
  kod: KodKontroly;
  druh: DruhKontroly;
  /** Id kabelů, kterých se položka týká (web doplní názvy komponent). */
  kabely?: string[];
  /** Čísla do textu (A, W …), vždy z výsledku enginu nebo ze vstupu. */
  hodnoty?: Record<string, number>;
}

export interface VysledekKontroly {
  stav: "ok";
  zapojeni: Zapojeni;
  kabely: KabelSchematu[];
  polozky: PolozkaKontroly[];
  souhrn: Record<DruhKontroly, number>;
}

export interface VstupKontroly extends VstupZapojeni {
  /** Počet obytných baterií paralelně (1 nebo 2), jen pro informaci o pojistce u každé baterie. */
  pocetBaterii?: 1 | 2;
}

/**
 * Uzly, které do zkratu na kabelu dodají proud, a proto u nich musí být pojistka: baterie, přípojnice a startovací
 * baterie na obou koncích kabelu; pojistková skříňka jen pro kabely, které z ní vedou (její přívod jistí přípojnice).
 */
const ZDROJE_OD = new Set(["baterie", "sbernice", "startovaci", "rozvod"]);
const ZDROJE_DO = new Set(["baterie", "sbernice", "startovaci"]);

const PORADI: Record<DruhKontroly, number> = { blok: 0, varovani: 1, ok: 2, info: 3 };

export function kontrolaZapojeni(vstup: VstupKontroly) {
  if (vstup && vstup.pocetBaterii !== undefined && vstup.pocetBaterii !== 1 && vstup.pocetBaterii !== 2)
    return { stav: "chyba" as const, hlasky: ["NEPLATNY_VSTUP"] as ["NEPLATNY_VSTUP"], pole: "pocetBaterii" };
  const z = navrhZapojeni(vstup);
  if (z.stav !== "ok") return z;
  const kabely = navrhSchematu(z.projekt);
  const P: PolozkaKontroly[] = [];
  const pridej = (p: PolozkaKontroly) => P.push(p);
  const dc = kabely.filter((k) => k.vysledek !== null);
  const ma = (id: string) => z.projekt.komponenty.some((c) => c.id === id);
  const hlavni = kabely.find((k) => k.prvky.some((p) => p.typ === "hlavni-pojistka"));

  // 1. Průřez u každého kabelu.
  const bezPrurezu = dc.filter((k) => k.vysledek?.stav !== "ok").map((k) => k.id);
  if (bezPrurezu.length > 0) pridej({ kod: "KABEL_BEZ_PRUREZU", druh: "blok", kabely: bezPrurezu });

  // 2. Hlavní pojistka u baterie (úplné zapojení).
  if (hlavni) {
    if (z.hlavniPojistkaA === null) pridej({ kod: "HLAVNI_POJISTKA_MIMO_RADU", druh: "blok", kabely: [hlavni.id], hodnoty: { proud: z.hlavniProudA } });
    else pridej({ kod: "HLAVNI_POJISTKA", druh: "ok", kabely: [hlavni.id], hodnoty: { a: z.hlavniPojistkaA, proud: z.hlavniProudA } });
  }

  // 3. Každý stejnosměrný kabel jištěný, a to na straně zdroje proudu do zkratu.
  const bezPojistky: string[] = [];
  const spatnaStrana: string[] = [];
  for (const k of dc) {
    if (k.prvky.some((p) => p.typ === "hlavni-pojistka")) continue;
    if (k.pojistkaU === "zadna") {
      bezPojistky.push(k.id);
      continue;
    }
    const potrebaOd = ZDROJE_OD.has(k.od);
    const potrebaDo = ZDROJE_DO.has(k.do);
    const jeOd = k.pojistkaU === "od" || k.pojistkaU === "obe";
    const jeDo = k.pojistkaU === "do" || k.pojistkaU === "obe";
    if ((potrebaOd && !jeOd) || (potrebaDo && !jeDo)) spatnaStrana.push(k.id);
  }
  if (bezPojistky.length > 0) pridej({ kod: "POJISTKA_CHYBI", druh: "blok", kabely: bezPojistky });
  if (spatnaStrana.length > 0) pridej({ kod: "POJISTKA_NA_SPATNE_STRANE", druh: "blok", kabely: spatnaStrana });
  if (dc.length > 0 && bezPojistky.length === 0 && spatnaStrana.length === 0) pridej({ kod: "POJISTKY_U_ZDROJE", druh: "ok", hodnoty: { pocet: dc.length } });
  const booster = dc.find((k) => k.od === "startovaci");
  if (booster && booster.pojistkaU === "obe") pridej({ kod: "BOOSTER_OBE_STRANY", druh: "ok", kabely: [booster.id] });

  // 4. Pojistka vs. kabel (u tabulek výrobců může pojistka kabel přesahovat).
  const nadKabel = dc
    .filter((k) => k.vysledek?.stav === "ok" && k.pojistkaU !== "zadna" && (k.pojistkaNadKabel === true || k.vysledek.pojistka > k.vysledek.maxPojistka + 1e-9))
    .map((k) => k.id);
  if (nadKabel.length > 0) pridej({ kod: "POJISTKA_NAD_KABEL", druh: "varovani", kabely: nadKabel });
  else if (dc.some((k) => k.vysledek?.stav === "ok")) pridej({ kod: "POJISTKY_V_MEZI", druh: "ok" });

  // 5. Hlavní vypínač, bočník, mínusy.
  if (hlavni?.prvky.some((p) => p.typ === "vypinac")) pridej({ kod: "HLAVNI_VYPINAC", druh: "ok", kabely: [hlavni.id] });
  else pridej({ kod: "HLAVNI_VYPINAC", druh: "varovani" });
  if (hlavni?.prvky.some((p) => p.typ === "bocnik")) pridej({ kod: "BOCNIK", druh: "ok", kabely: [hlavni.id] });
  pridej({ kod: "MINUSY", druh: "info" });

  // 6. Solár, měnič, BMS, nabíjení.
  const fv = kabely.find((k) => k.od === "panel");
  if (fv?.prvky.some((p) => p.typ === "odpojovac-fv")) pridej({ kod: "ODPOJOVAC_FV", druh: "ok", kabely: [fv.id] });
  if (z.hlasky.includes("REGULATOR_NAD_100A")) pridej({ kod: "REGULATOR_NAD_100A", druh: "varovani", hodnoty: { proud: z.proudSolaruA ?? 0 } });
  if (z.hlasky.includes("MENIC_NAD_150A")) pridej({ kod: "MENIC_NAD_150A", druh: "varovani", hodnoty: { proud: z.proudMeniceA ?? 0 } });
  if (vstup.maxProudBmsA !== undefined) {
    if (z.nadBms) pridej({ kod: "NAD_BMS", druh: "varovani", hodnoty: { odber: z.odberA, bms: vstup.maxProudBmsA } });
  } else pridej({ kod: "BMS_ZADEJTE", druh: "info", hodnoty: { odber: z.odberA } });
  if (vstup.maxNabijeciA !== undefined && z.nadNabijeci) pridej({ kod: "NAD_NABIJECI", druh: "varovani", hodnoty: { nabijeni: z.nabijeniA, max: vstup.maxNabijeciA } });
  if (vstup.pocetBaterii === 2) pridej({ kod: "DVE_BATERIE", druh: "info" });

  // 7. Strana 230 V.
  if (ma("sit") || ma("zasuvky230")) pridej({ kod: "STRANA_230", druh: "info" });
  const zasuvky = kabely.find((k) => k.do === "zasuvky230");
  if (zasuvky?.prvky.some((p) => p.typ === "prepinac")) pridej({ kod: "PREPINAC_230", druh: "ok", kabely: [zasuvky.id] });

  // 8. Spotřebiče podle tabulek výrobců, mráz, podklad.
  const podleVyrobce = z.projekt.kabely.filter((k) => k.vyrobce !== undefined).map((k) => k.id);
  if (podleVyrobce.length > 0) pridej({ kod: "PODLE_VYROBCE", druh: "ok", kabely: podleVyrobce });
  pridej({ kod: "MRAZ", druh: "info" });
  pridej({ kod: "PODKLAD", druh: "info" });

  const polozky = P.map((p, i) => ({ p, i }))
    .sort((a, b) => PORADI[a.p.druh] - PORADI[b.p.druh] || a.i - b.i)
    .map((x) => x.p);
  const souhrn: Record<DruhKontroly, number> = { blok: 0, varovani: 0, ok: 0, info: 0 };
  for (const p of polozky) souhrn[p.druh]++;
  return { stav: "ok" as const, zapojeni: z, kabely, polozky, souhrn } satisfies VysledekKontroly;
}
