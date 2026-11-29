// Tester (vlna 1, 29. 11. 2026): nastaveniLifepo4(vstup) podle docs/KALKULACKY_ALFA.md, kapitola P,
// a karet docs/karty/K-LFP-0001 až 0012. Psáno ze zadání, ne z kódu; čísla spočítaná ručně.
// Hodnoty v kódu se porovnávají přímo s čísly v kartách (soubory karet se čtou z disku).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as engine from "../src/index.ts";
import { nastaveniLifepo4 } from "../src/index.ts";

type Vstup = Parameters<typeof nastaveniLifepo4>[0];
type Vysledek = Extract<ReturnType<typeof nastaveniLifepo4>, { stav: "ok" }>;

const ZAKLAD: Vstup = {
  napeti: 12,
  kapacitaAh: 100,
  typ: "hotova",
  nabijece: { solarA: 20, boosterA: 30, nabijeckaA: 0, menicNabijeckaA: 0 },
  alternatorPrimo: false,
};

function ok(vstup: Vstup): Vysledek {
  const r = nastaveniLifepo4(vstup);
  if (r.stav !== "ok") throw new Error(`čekal jsem ok, dostal chybu v poli ${(r as { pole?: string }).pole}`);
  return r;
}

function chyba(vstup: unknown, pole: string | RegExp) {
  const r = nastaveniLifepo4(vstup as Vstup) as { stav: string; hlasky?: string[]; pole?: string };
  expect(r.stav).toBe("chyba");
  expect(r.hlasky).toEqual(["NEPLATNY_VSTUP"]);
  if (typeof pole === "string") expect(r.pole).toBe(pole);
  else expect(r.pole).toMatch(pole);
}

const kody = (r: Vysledek) => r.polozky.map((p) => p.kod);
const polozka = (r: Vysledek, kod: string) => r.polozky.find((p) => p.kod === kod);
const PORADI_DRUHU = { blok: 0, varovani: 1, ok: 2, info: 3 } as const;

/** Pořadí podle zadání: blok, varování, ok, info; uvnitř druhu v pořadí výčtu v kapitole P. */
const PORADI_KODU = [
  "ALTERNATOR_PRIMO", "NAD_MEZ_CLANKU", "TEPLOTA_POD_NULOU",
  "NABIJENI_NAD_DATASHEET", "ODBER_NAD_BMS", "ODBER_NAD_1C",
  "NAPETI_DATASHEET", "BOOSTER_OK",
  "NAPETI_PRIKLAD", "NABIJENI_NAD_05C", "KOMPENZACE_VYPNOUT", "MRAZ_BLOKOVAT", "CHLADNO_PROUD", "VYVAZENI",
  "ODSTAVENI", "CLANKY_SKLAD", "CLANKY_SEVRENI", "KAPACITA_MERIT", "MOMENT",
];
const DRUH_KODU: Record<string, string> = {
  ALTERNATOR_PRIMO: "blok", NAD_MEZ_CLANKU: "blok", TEPLOTA_POD_NULOU: "blok",
  NABIJENI_NAD_DATASHEET: "varovani", ODBER_NAD_BMS: "varovani", ODBER_NAD_1C: "varovani",
  NAPETI_DATASHEET: "ok", BOOSTER_OK: "ok",
  NAPETI_PRIKLAD: "info", NABIJENI_NAD_05C: "info", KOMPENZACE_VYPNOUT: "info", MRAZ_BLOKOVAT: "info", CHLADNO_PROUD: "info",
  VYVAZENI: "info", ODSTAVENI: "info", CLANKY_SKLAD: "info", CLANKY_SEVRENI: "info", KAPACITA_MERIT: "info", MOMENT: "info",
};

/** Obecná pravidla výstupu, která musí platit pro každý platný vstup. */
function overObecne(r: Vysledek) {
  // každý kód má druh podle zadání
  for (const p of r.polozky) expect(p.druh, p.kod).toBe(DRUH_KODU[p.kod]);
  // řazení blok → varování → ok → info a uvnitř v pořadí zadání
  const idx = kody(r).map((k) => PORADI_KODU.indexOf(k));
  expect(idx.every((i) => i >= 0)).toBe(true);
  expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  const druhy = r.polozky.map((p) => PORADI_DRUHU[p.druh]);
  expect([...druhy].sort((a, b) => a - b)).toEqual(druhy);
  // žádný kód dvakrát
  expect(new Set(kody(r)).size).toBe(r.polozky.length);
  // souhrn = počty podle druhu
  expect(r.souhrn).toEqual({
    blok: r.polozky.filter((p) => p.druh === "blok").length,
    varovani: r.polozky.filter((p) => p.druh === "varovani").length,
    ok: r.polozky.filter((p) => p.druh === "ok").length,
    info: r.polozky.filter((p) => p.druh === "info").length,
  });
  // vždy přítomné položky
  for (const k of ["KOMPENZACE_VYPNOUT", "MRAZ_BLOKOVAT", "CHLADNO_PROUD", "VYVAZENI", "KAPACITA_MERIT", "MOMENT"]) expect(kody(r)).toContain(k);
  // právě jedna z NAPETI_PRIKLAD / NAPETI_DATASHEET, podle zdroje napětí
  expect(kody(r).includes("NAPETI_DATASHEET")).toBe(r.zdrojNapeti === "datasheet");
  expect(kody(r).includes("NAPETI_PRIKLAD")).toBe(r.zdrojNapeti === "priklad");
  // bulk = absorpce, storage = float, float ≤ absorpce
  expect(r.bulkV).toBe(r.absorpceV);
  expect(r.storageV).toBe(r.floatV);
  expect(r.floatV).toBeLessThanOrEqual(r.absorpceV);
}

// ---------------------------------------------------------------------------
// Kladné případy spočítané ručně
// ---------------------------------------------------------------------------
describe("nastaveniLifepo4 – 12 V hotová baterie bez datasheetu", () => {
  // 100 Ah, solár 20 A + booster 30 A = 50 A = 0,5C (ne nad), chladno 0,3 × 100 = 30 A, odběr 1C = 100 A
  const r = ok(ZAKLAD);

  it("výchozí napětí 14,2 / 13,5 V (K-LFP-0001), 4 články, bulk = absorpce, storage = float", () => {
    expect(r).toMatchObject({ clanku: 4, absorpceV: 14.2, floatV: 13.5, bulkV: 14.2, storageV: 13.5, zdrojNapeti: "priklad" });
  });

  it("absorpce 2 h, kompenzace 0 mV/°C, nejnižší teplota nabíjení 5 °C", () => {
    expect(r).toMatchObject({ absorpceHodin: 2, kompenzaceMvC: 0, minTeplotaNabijeniC: 5 });
  });

  it("proudy: nabíjení 50 A = 0,5C, chladno 30 A, nejvyšší odběr 100 A (1C)", () => {
    expect(r.nabijeciA).toBeCloseTo(50, 9);
    expect(r.nabijeciC).toBeCloseTo(0.5, 9);
    expect(r.chladnoMaxA).toBeCloseTo(30, 9);
    expect(r.maxOdberA).toBeCloseTo(100, 9);
  });

  it("položky a pořadí: BOOSTER_OK, pak info; přesně 0,5C není nad 0,5C", () => {
    expect(kody(r)).toEqual(["BOOSTER_OK", "NAPETI_PRIKLAD", "KOMPENZACE_VYPNOUT", "MRAZ_BLOKOVAT", "CHLADNO_PROUD", "VYVAZENI", "ODSTAVENI", "KAPACITA_MERIT", "MOMENT"]);
    expect(r.souhrn).toEqual({ blok: 0, varovani: 0, ok: 1, info: 8 });
    overObecne(r);
  });

  it("hodnoty položek: MRAZ_BLOKOVAT 5 °C, CHLADNO_PROUD 15 °C / 30 A, VYVAZENI 2 h, 4–8 h", () => {
    expect(polozka(r, "MRAZ_BLOKOVAT")!.hodnoty).toMatchObject({ teplota: 5 });
    expect(polozka(r, "CHLADNO_PROUD")!.hodnoty!.teplota).toBe(15);
    expect(polozka(r, "CHLADNO_PROUD")!.hodnoty!.max).toBeCloseTo(30, 9);
    expect(polozka(r, "VYVAZENI")!.hodnoty).toEqual({ hodin: 2, hodinOd: 4, hodinDo: 8 });
  });
});

describe("nastaveniLifepo4 – 24 V z článků bez datasheetu", () => {
  // 200 Ah, 40 + 0 + 30 + 50 = 120 A = 0,6C > 0,5C → doporučeno 100 A; chladno 60 A; odběr 150 A < 200 A
  const r = ok({ napeti: 24, kapacitaAh: 200, typ: "clanky", nabijece: { solarA: 40, boosterA: 0, nabijeckaA: 30, menicNabijeckaA: 50 }, alternatorPrimo: false, trvalyOdberA: 150 });

  it("napětí × 2: 28,4 / 27,0 V, 8 článků", () => {
    expect(r.clanku).toBe(8);
    expect(r.absorpceV).toBeCloseTo(28.4, 9);
    expect(r.floatV).toBeCloseTo(27.0, 9);
    expect(r.bulkV).toBeCloseTo(28.4, 9);
    expect(r.storageV).toBeCloseTo(27.0, 9);
    expect(r.zdrojNapeti).toBe("priklad");
  });

  it("proudy: 120 A, 0,6C, chladno 60 A, max. odběr 200 A", () => {
    expect(r.nabijeciA).toBeCloseTo(120, 9);
    expect(r.nabijeciC).toBeCloseTo(0.6, 9);
    expect(r.chladnoMaxA).toBeCloseTo(60, 9);
    expect(r.maxOdberA).toBeCloseTo(200, 9);
  });

  it("položky: bez boosteru žádné BOOSTER_OK, NABIJENI_NAD_05C s doporučením 100 A, články místo odstavení", () => {
    expect(kody(r)).toEqual([
      "NAPETI_PRIKLAD", "NABIJENI_NAD_05C", "KOMPENZACE_VYPNOUT", "MRAZ_BLOKOVAT", "CHLADNO_PROUD", "VYVAZENI",
      "CLANKY_SKLAD", "CLANKY_SEVRENI", "KAPACITA_MERIT", "MOMENT",
    ]);
    expect(polozka(r, "NABIJENI_NAD_05C")!.hodnoty!.doporuceno).toBeCloseTo(100, 9);
    expect(polozka(r, "CHLADNO_PROUD")!.hodnoty!.max).toBeCloseTo(60, 9);
    expect(r.souhrn).toEqual({ blok: 0, varovani: 0, ok: 0, info: 10 });
    overObecne(r);
  });
});

describe("nastaveniLifepo4 – 12 V z článků s datasheetem (EVE 280 Ah)", () => {
  // nabíječe 60 + 50 + 40 = 150 A > 140 A z datasheetu; 0,5C = 140 A, ale NABIJENI_NAD_05C jen bez max. proudu z datasheetu.
  // trvalý odběr 200 A > 150 A z datasheetu (ODBER_NAD_BMS), 200 < 280 A = 1C (bez ODBER_NAD_1C); maxOdberA = min(280, 150).
  const r = ok({
    napeti: 12,
    kapacitaAh: 280,
    typ: "clanky",
    datasheet: { absorpceV: 14.0, floatV: 13.4, maxNabijeciA: 140, trvalyProudA: 150, minTeplotaNabijeniC: 0 },
    nabijece: { solarA: 60, boosterA: 50, nabijeckaA: 40, menicNabijeckaA: 0 },
    alternatorPrimo: false,
    trvalyOdberA: 200,
  });

  it("napětí a teplota z datasheetu mají přednost", () => {
    expect(r).toMatchObject({ absorpceV: 14.0, floatV: 13.4, bulkV: 14.0, storageV: 13.4, zdrojNapeti: "datasheet", minTeplotaNabijeniC: 0 });
  });

  it("proudy: 150 A, 150 / 280 C, chladno 84 A, max. odběr 150 A", () => {
    expect(r.nabijeciA).toBeCloseTo(150, 9);
    expect(r.nabijeciC).toBeCloseTo(150 / 280, 9);
    expect(r.chladnoMaxA).toBeCloseTo(84, 9);
    expect(r.maxOdberA).toBeCloseTo(150, 9);
  });

  it("položky: dvě varování, NAPETI_DATASHEET a BOOSTER_OK, 0 °C není pod nulou", () => {
    expect(kody(r)).toEqual([
      "NABIJENI_NAD_DATASHEET", "ODBER_NAD_BMS", "NAPETI_DATASHEET", "BOOSTER_OK",
      "KOMPENZACE_VYPNOUT", "MRAZ_BLOKOVAT", "CHLADNO_PROUD", "VYVAZENI", "CLANKY_SKLAD", "CLANKY_SEVRENI", "KAPACITA_MERIT", "MOMENT",
    ]);
    expect(polozka(r, "NABIJENI_NAD_DATASHEET")!.hodnoty).toEqual({ nabijeni: 150, max: 140 });
    expect(polozka(r, "ODBER_NAD_BMS")!.hodnoty).toEqual({ odber: 200, bms: 150 });
    expect(polozka(r, "MRAZ_BLOKOVAT")!.hodnoty).toMatchObject({ teplota: 0 });
    expect(r.souhrn).toEqual({ blok: 0, varovani: 2, ok: 2, info: 8 });
    overObecne(r);
  });
});

describe("nastaveniLifepo4 – bloky", () => {
  // alternátor přímo, absorpce 14,8 V > 4 × 3,65 = 14,6 V, mez nabíjení −10 °C, odběr 120 A > 100 A (BMS) a > 100 A (1C)
  const r = ok({
    ...ZAKLAD,
    datasheet: { absorpceV: 14.8, trvalyProudA: 100, minTeplotaNabijeniC: -10 },
    alternatorPrimo: true,
    trvalyOdberA: 120,
  });

  it("tři bloky v pořadí ALTERNATOR_PRIMO, NAD_MEZ_CLANKU, TEPLOTA_POD_NULOU, pak obě varování odběru", () => {
    expect(kody(r).slice(0, 5)).toEqual(["ALTERNATOR_PRIMO", "NAD_MEZ_CLANKU", "TEPLOTA_POD_NULOU", "ODBER_NAD_BMS", "ODBER_NAD_1C"]);
    expect(r.souhrn.blok).toBe(3);
    expect(r.souhrn.varovani).toBe(2);
    overObecne(r);
  });

  it("NAD_MEZ_CLANKU nese absorpci 14,8 a mez 14,6 V", () => {
    const p = polozka(r, "NAD_MEZ_CLANKU")!;
    expect(p.hodnoty!.absorpce).toBeCloseTo(14.8, 9);
    expect(p.hodnoty!.mez).toBeCloseTo(14.6, 9);
  });

  it("odběr 120 A: ODBER_NAD_BMS (120 / 100) i ODBER_NAD_1C (120 / 100)", () => {
    expect(polozka(r, "ODBER_NAD_BMS")!.hodnoty).toEqual({ odber: 120, bms: 100 });
    expect(polozka(r, "ODBER_NAD_1C")!.hodnoty!.odber).toBe(120);
    expect(polozka(r, "ODBER_NAD_1C")!.hodnoty!.max).toBeCloseTo(100, 9);
  });

  it("alternátor přímo: žádné BOOSTER_OK, i když je booster", () => {
    expect(kody(r)).not.toContain("BOOSTER_OK");
  });

  it("jen absorpce z datasheetu: float = min(13,5, absorpce) = 13,5 V, zdroj datasheet", () => {
    expect(r.floatV).toBeCloseTo(13.5, 9);
    expect(r.zdrojNapeti).toBe("datasheet");
    expect(kody(r)).toContain("NAPETI_DATASHEET");
  });

  it("alternátor přímo i bez boosteru je blok", () => {
    const a = ok({ ...ZAKLAD, nabijece: { solarA: 0, boosterA: 0, nabijeckaA: 0, menicNabijeckaA: 0 }, alternatorPrimo: true });
    expect(kody(a)[0]).toBe("ALTERNATOR_PRIMO");
    expect(polozka(a, "ALTERNATOR_PRIMO")!.druh).toBe("blok");
  });
});

// ---------------------------------------------------------------------------
// Hraniční případy
// ---------------------------------------------------------------------------
describe("nastaveniLifepo4 – hrany", () => {
  it("absorpce přesně 14,6 V (12 V) není nad mezí, 14,61 V je", () => {
    expect(kody(ok({ ...ZAKLAD, datasheet: { absorpceV: 14.6 } }))).not.toContain("NAD_MEZ_CLANKU");
    expect(kody(ok({ ...ZAKLAD, datasheet: { absorpceV: 14.61 } }))).toContain("NAD_MEZ_CLANKU");
  });

  it("24 V: mez 8 × 3,65 = 29,2 V; 29,2 projde, 29,3 je blok s mezí 29,2", () => {
    const z = { ...ZAKLAD, napeti: 24 as const };
    expect(kody(ok({ ...z, datasheet: { absorpceV: 29.2 } }))).not.toContain("NAD_MEZ_CLANKU");
    const r = ok({ ...z, datasheet: { absorpceV: 29.3 } });
    expect(polozka(r, "NAD_MEZ_CLANKU")!.druh).toBe("blok");
    expect(polozka(r, "NAD_MEZ_CLANKU")!.hodnoty!.mez).toBeCloseTo(29.2, 9);
  });

  it("výchozí absorpce 14,2 / 28,4 V nikdy nepřekročí mez", () => {
    expect(kody(ok(ZAKLAD))).not.toContain("NAD_MEZ_CLANKU");
    expect(kody(ok({ ...ZAKLAD, napeti: 24 }))).not.toContain("NAD_MEZ_CLANKU");
  });

  it("nízká absorpce z datasheetu 13,4 V: float = min(13,5, 13,4) = 13,4 V", () => {
    const r = ok({ ...ZAKLAD, datasheet: { absorpceV: 13.4 } });
    expect(r.floatV).toBeCloseTo(13.4, 9);
    expect(r.storageV).toBeCloseTo(13.4, 9);
    overObecne(r);
  });

  it("jen float z datasheetu: absorpce výchozí 14,2 V, float z datasheetu, zdroj datasheet", () => {
    const r = ok({ ...ZAKLAD, datasheet: { floatV: 13.6 } });
    expect(r).toMatchObject({ absorpceV: 14.2, floatV: 13.6, zdrojNapeti: "datasheet" });
    overObecne(r);
  });

  it("float = absorpce z datasheetu projde", () => {
    const r = ok({ ...ZAKLAD, datasheet: { absorpceV: 13.8, floatV: 13.8 } });
    expect(r.floatV).toBe(13.8);
  });

  it("jen float z datasheetu nad výchozí absorpcí (14,4 > 14,2 V): float nesmí být nad absorpcí – buď chyba, nebo float ≤ absorpce", () => {
    const r = nastaveniLifepo4({ ...ZAKLAD, datasheet: { floatV: 14.4 } });
    if (r.stav === "ok") expect(r.floatV).toBeLessThanOrEqual(r.absorpceV);
    else expect((r as { pole?: string }).pole).toBe("datasheet.floatV");
  });

  it("jen float z datasheetu 15,0 V (12 V) a 30 V (24 V), nad mezí článku 14,6 / 29,2 V: nesmí vyjít float nad absorpcí bez bloku", () => {
    for (const [napeti, floatV] of [[12, 15.0], [24, 30]] as const) {
      const r = nastaveniLifepo4({ ...ZAKLAD, napeti, datasheet: { floatV } });
      if (r.stav === "ok") {
        expect(r.floatV, `${napeti} V`).toBeLessThanOrEqual(r.absorpceV);
        expect(r.souhrn.blok, `${napeti} V`).toBeGreaterThan(0);
      } else expect((r as { pole?: string }).pole).toBe("datasheet.floatV");
    }
  });

  it("datasheet jen s teplotou nebo proudy: napětí zůstanou příklad (NAPETI_PRIKLAD)", () => {
    const r = ok({ ...ZAKLAD, datasheet: { minTeplotaNabijeniC: 5, maxNabijeciA: 100 } });
    expect(r.zdrojNapeti).toBe("priklad");
    expect(kody(r)).toContain("NAPETI_PRIKLAD");
    expect(kody(r)).not.toContain("NAPETI_DATASHEET");
  });

  it("prázdný datasheet {} se chová jako bez datasheetu", () => {
    const a = ok({ ...ZAKLAD, datasheet: {} });
    const b = ok(ZAKLAD);
    expect(a).toEqual(b);
  });

  it("teplota z datasheetu 0 °C není pod nulou, −0,5 °C je blok", () => {
    expect(kody(ok({ ...ZAKLAD, datasheet: { minTeplotaNabijeniC: 0 } }))).not.toContain("TEPLOTA_POD_NULOU");
    const r = ok({ ...ZAKLAD, datasheet: { minTeplotaNabijeniC: -0.5 } });
    expect(polozka(r, "TEPLOTA_POD_NULOU")!.druh).toBe("blok");
    expect(r.minTeplotaNabijeniC).toBe(-0.5);
  });

  it("teplota z datasheetu 10 °C: minTeplotaNabijeniC 10 a MRAZ_BLOKOVAT s 10 °C; CHLADNO_PROUD zůstává 15 °C", () => {
    const r = ok({ ...ZAKLAD, datasheet: { minTeplotaNabijeniC: 10 } });
    expect(r.minTeplotaNabijeniC).toBe(10);
    expect(polozka(r, "MRAZ_BLOKOVAT")!.hodnoty).toMatchObject({ teplota: 10 });
    expect(polozka(r, "CHLADNO_PROUD")!.hodnoty!.teplota).toBe(15);
  });

  it("nabíjení 51 A u 100 Ah (> 0,5C) → NABIJENI_NAD_05C s doporučením 50 A", () => {
    const r = ok({ ...ZAKLAD, nabijece: { solarA: 21, boosterA: 30, nabijeckaA: 0, menicNabijeckaA: 0 } });
    expect(polozka(r, "NABIJENI_NAD_05C")!.druh).toBe("info");
    expect(polozka(r, "NABIJENI_NAD_05C")!.hodnoty!.doporuceno).toBeCloseTo(50, 9);
  });

  it("nabíjení nad 0,5C, ale s max. proudem z datasheetu → žádné NABIJENI_NAD_05C", () => {
    const r = ok({ ...ZAKLAD, datasheet: { maxNabijeciA: 100 }, nabijece: { solarA: 30, boosterA: 30, nabijeckaA: 30, menicNabijeckaA: 0 } });
    expect(kody(r)).not.toContain("NABIJENI_NAD_05C");
    expect(kody(r)).not.toContain("NABIJENI_NAD_DATASHEET"); // 90 A ≤ 100 A
  });

  it("nabíjení přesně = max z datasheetu není nad, o 1 A víc je varování", () => {
    const n = { solarA: 30, boosterA: 30, nabijeckaA: 30, menicNabijeckaA: 10 }; // 100 A
    expect(kody(ok({ ...ZAKLAD, datasheet: { maxNabijeciA: 100 }, nabijece: n }))).not.toContain("NABIJENI_NAD_DATASHEET");
    const r = ok({ ...ZAKLAD, datasheet: { maxNabijeciA: 99 }, nabijece: n });
    expect(polozka(r, "NABIJENI_NAD_DATASHEET")).toEqual({ kod: "NABIJENI_NAD_DATASHEET", druh: "varovani", hodnoty: { nabijeni: 100, max: 99 } });
  });

  it("všechny čtyři nabíječe se sčítají: 10 + 20 + 30 + 40 = 100 A = 0,25C u 400 Ah", () => {
    const r = ok({ ...ZAKLAD, kapacitaAh: 400, nabijece: { solarA: 10, boosterA: 20, nabijeckaA: 30, menicNabijeckaA: 40 } });
    expect(r.nabijeciA).toBeCloseTo(100, 9);
    expect(r.nabijeciC).toBeCloseTo(0.25, 9);
    expect(r.chladnoMaxA).toBeCloseTo(120, 9);
  });

  it("bez nabíječů: 0 A, 0C, žádné BOOSTER_OK ani NABIJENI_*", () => {
    const r = ok({ ...ZAKLAD, nabijece: { solarA: 0, boosterA: 0, nabijeckaA: 0, menicNabijeckaA: 0 } });
    expect(r.nabijeciA).toBe(0);
    expect(r.nabijeciC).toBe(0);
    expect(kody(r).filter((k) => k.startsWith("NABIJENI") || k === "BOOSTER_OK")).toEqual([]);
    overObecne(r);
  });

  it("odběr přesně 1C (100 A) není nad 1C, 100,1 A je", () => {
    expect(kody(ok({ ...ZAKLAD, trvalyOdberA: 100 }))).not.toContain("ODBER_NAD_1C");
    const r = ok({ ...ZAKLAD, trvalyOdberA: 100.1 });
    expect(polozka(r, "ODBER_NAD_1C")!.druh).toBe("varovani");
  });

  it("odběr přesně = trvalý proud z datasheetu není nad BMS", () => {
    expect(kody(ok({ ...ZAKLAD, datasheet: { trvalyProudA: 80 }, trvalyOdberA: 80 }))).not.toContain("ODBER_NAD_BMS");
  });

  it("BMS 200 A u 100 Ah: maxOdberA = min(1C, BMS) = 100 A; odběr 150 A → jen ODBER_NAD_1C", () => {
    const r = ok({ ...ZAKLAD, datasheet: { trvalyProudA: 200 }, trvalyOdberA: 150 });
    expect(r.maxOdberA).toBeCloseTo(100, 9);
    expect(kody(r)).toContain("ODBER_NAD_1C");
    expect(kody(r)).not.toContain("ODBER_NAD_BMS");
  });

  it("bez trvalého odběru žádné varování odběru, ani s malým BMS", () => {
    const r = ok({ ...ZAKLAD, datasheet: { trvalyProudA: 1 } });
    expect(r.maxOdberA).toBe(1);
    expect(kody(r).filter((k) => k.startsWith("ODBER"))).toEqual([]);
  });

  it("trvalý odběr 0 A projde bez varování", () => {
    const r = ok({ ...ZAKLAD, trvalyOdberA: 0 });
    expect(kody(r).filter((k) => k.startsWith("ODBER"))).toEqual([]);
  });

  it("typ hotová → ODSTAVENI, ne CLANKY_*; typ články → CLANKY_SKLAD a CLANKY_SEVRENI, ne ODSTAVENI", () => {
    const h = kody(ok(ZAKLAD));
    expect(h).toContain("ODSTAVENI");
    expect(h).not.toContain("CLANKY_SKLAD");
    expect(h).not.toContain("CLANKY_SEVRENI");
    const c = kody(ok({ ...ZAKLAD, typ: "clanky" }));
    expect(c).not.toContain("ODSTAVENI");
    expect(c).toContain("CLANKY_SKLAD");
    expect(c).toContain("CLANKY_SEVRENI");
  });

  it("typ nemění napětí ani počet článků", () => {
    const h = ok(ZAKLAD);
    const c = ok({ ...ZAKLAD, typ: "clanky" });
    expect([c.clanku, c.absorpceV, c.floatV]).toEqual([h.clanku, h.absorpceV, h.floatV]);
  });

  it("hrany rozsahů projdou: 10 a 2 000 Ah, nabíječ 1 000 A, odběr 2 000 A, napětí 12 a 15,5 V, teplota −40 a 30 °C, proudy 1 a 2 000 A", () => {
    for (const v of [
      { ...ZAKLAD, kapacitaAh: 10 },
      { ...ZAKLAD, kapacitaAh: 2000 },
      { ...ZAKLAD, nabijece: { solarA: 1000, boosterA: 1000, nabijeckaA: 1000, menicNabijeckaA: 1000 } },
      { ...ZAKLAD, trvalyOdberA: 2000 },
      { ...ZAKLAD, datasheet: { absorpceV: 15.5, floatV: 12 } },
      { ...ZAKLAD, napeti: 24 as const, datasheet: { absorpceV: 31, floatV: 24 } },
      { ...ZAKLAD, datasheet: { minTeplotaNabijeniC: -40 } },
      { ...ZAKLAD, datasheet: { minTeplotaNabijeniC: 30 } },
      { ...ZAKLAD, datasheet: { maxNabijeciA: 1, trvalyProudA: 1 } },
      { ...ZAKLAD, datasheet: { maxNabijeciA: 2000, trvalyProudA: 2000 } },
    ]) {
      const r = nastaveniLifepo4(v);
      expect(r.stav, JSON.stringify(v)).toBe("ok");
      if (r.stav === "ok") overObecne(r);
    }
  });

  it("4 000 A nabíjení u 10 Ah: 400C, info nad 0,5C s doporučením 5 A", () => {
    const r = ok({ ...ZAKLAD, kapacitaAh: 10, nabijece: { solarA: 1000, boosterA: 1000, nabijeckaA: 1000, menicNabijeckaA: 1000 } });
    expect(r.nabijeciC).toBeCloseTo(400, 9);
    expect(polozka(r, "NABIJENI_NAD_05C")!.hodnoty!.doporuceno).toBeCloseTo(5, 9);
  });
});

// ---------------------------------------------------------------------------
// Chybné a ošklivé vstupy
// ---------------------------------------------------------------------------
describe("nastaveniLifepo4 – chybné vstupy → NEPLATNY_VSTUP s polem, nikdy výjimka", () => {
  it("undefined, null → chyba; {} → pole napeti", () => {
    for (const v of [undefined, null]) {
      const r = nastaveniLifepo4(v as never) as { stav: string; hlasky?: string[] };
      expect(r.stav).toBe("chyba");
      expect(r.hlasky).toEqual(["NEPLATNY_VSTUP"]);
    }
    chyba({}, "napeti");
  });

  it("napětí 48, 0, text → pole napeti", () => {
    for (const napeti of [48, 0, "12", null]) chyba({ ...ZAKLAD, napeti }, "napeti");
  });

  it("kapacita 9,9 / 2 001 / 0 / −100 / NaN / Infinity / text / 1e9 → pole kapacitaAh", () => {
    for (const kapacitaAh of [9.9, 2001, 0, -100, Number.NaN, Number.POSITIVE_INFINITY, "100", 1e9, undefined]) chyba({ ...ZAKLAD, kapacitaAh }, "kapacitaAh");
  });

  it("typ jiný než hotova / clanky → pole typ", () => {
    for (const typ of ["lifepo4", "", undefined, 1]) chyba({ ...ZAKLAD, typ }, "typ");
  });

  it("alternatorPrimo není boolean → pole alternatorPrimo", () => {
    for (const alternatorPrimo of ["ne", 0, undefined, null]) chyba({ ...ZAKLAD, alternatorPrimo }, "alternatorPrimo");
  });

  it("nabijece chybí nebo nejsou objekt → pole nabijece…", () => {
    chyba({ ...ZAKLAD, nabijece: undefined }, /^nabijece/);
    chyba({ ...ZAKLAD, nabijece: "20" }, /^nabijece/);
  });

  it("každý nabíječ mimo 0–1 000 A → pole nabijece.<nabíječ>", () => {
    const n = ZAKLAD.nabijece;
    chyba({ ...ZAKLAD, nabijece: { ...n, solarA: -1 } }, "nabijece.solarA");
    chyba({ ...ZAKLAD, nabijece: { ...n, solarA: 1000.5 } }, "nabijece.solarA");
    chyba({ ...ZAKLAD, nabijece: { ...n, boosterA: Number.NaN } }, "nabijece.boosterA");
    chyba({ ...ZAKLAD, nabijece: { ...n, nabijeckaA: "5" } }, "nabijece.nabijeckaA");
    chyba({ ...ZAKLAD, nabijece: { ...n, menicNabijeckaA: Number.POSITIVE_INFINITY } }, "nabijece.menicNabijeckaA");
    chyba({ ...ZAKLAD, nabijece: { solarA: 10, boosterA: 0, nabijeckaA: 0 } }, "nabijece.menicNabijeckaA");
  });

  it("trvalý odběr mimo 0–2 000 A → pole trvalyOdberA", () => {
    for (const trvalyOdberA of [-1, 2000.1, Number.NaN, "50"]) chyba({ ...ZAKLAD, trvalyOdberA }, "trvalyOdberA");
  });

  it("datasheet není objekt → pole datasheet…", () => {
    chyba({ ...ZAKLAD, datasheet: "14,2" }, /^datasheet/);
  });

  it("napětí z datasheetu mimo 12–15,5 V × k → pole datasheet.absorpceV / floatV", () => {
    chyba({ ...ZAKLAD, datasheet: { absorpceV: 11.9 } }, "datasheet.absorpceV");
    chyba({ ...ZAKLAD, datasheet: { absorpceV: 15.6 } }, "datasheet.absorpceV");
    chyba({ ...ZAKLAD, datasheet: { absorpceV: 28.4 } }, "datasheet.absorpceV"); // 24V hodnota v 12V soustavě
    chyba({ ...ZAKLAD, datasheet: { floatV: 0 } }, "datasheet.floatV");
    chyba({ ...ZAKLAD, datasheet: { floatV: "13,5" } }, "datasheet.floatV");
    chyba({ ...ZAKLAD, napeti: 24, datasheet: { absorpceV: 14.2 } }, "datasheet.absorpceV"); // 12V hodnota v 24V soustavě
    chyba({ ...ZAKLAD, napeti: 24, datasheet: { absorpceV: 31.1 } }, "datasheet.absorpceV");
    chyba({ ...ZAKLAD, napeti: 24, datasheet: { floatV: 23.9 } }, "datasheet.floatV");
  });

  it("float nad absorpcí z datasheetu → pole datasheet.floatV", () => {
    chyba({ ...ZAKLAD, datasheet: { absorpceV: 14.0, floatV: 14.1 } }, "datasheet.floatV");
    chyba({ ...ZAKLAD, napeti: 24, datasheet: { absorpceV: 28.0, floatV: 28.4 } }, "datasheet.floatV");
  });

  it("proudy z datasheetu mimo 1–2 000 A → pole datasheet.maxNabijeciA / trvalyProudA", () => {
    chyba({ ...ZAKLAD, datasheet: { maxNabijeciA: 0 } }, "datasheet.maxNabijeciA");
    chyba({ ...ZAKLAD, datasheet: { maxNabijeciA: 2001 } }, "datasheet.maxNabijeciA");
    chyba({ ...ZAKLAD, datasheet: { trvalyProudA: 0.5 } }, "datasheet.trvalyProudA");
    chyba({ ...ZAKLAD, datasheet: { trvalyProudA: -100 } }, "datasheet.trvalyProudA");
  });

  it("teplota z datasheetu mimo −40 až 30 °C → pole datasheet.minTeplotaNabijeniC", () => {
    for (const minTeplotaNabijeniC of [-41, 31, Number.NaN, "0"]) chyba({ ...ZAKLAD, datasheet: { minTeplotaNabijeniC } }, "datasheet.minTeplotaNabijeniC");
  });
});

// ---------------------------------------------------------------------------
// Čísla v kódu proti kartám K-LFP (karty se čtou z disku)
// ---------------------------------------------------------------------------
const KARTY = fileURLToPath(new URL("../../../docs/karty/", import.meta.url));
const karta = (id: string) => readFileSync(`${KARTY}${id}.md`, "utf8");
const pole = (text: string, klic: string) => {
  const m = text.match(new RegExp(`^${klic}: (.*)$`, "m"));
  if (!m) throw new Error(`v kartě chybí ${klic}`);
  return m[1]!.trim();
};
const cisloKarty = (s: string) => Number(s.replace(",", "."));

describe("nastaveniLifepo4 – hodnoty sedí s kartami K-LFP-0001 až 0012", () => {
  it("K-LFP-0001: 12,8 V absorpce 14,2 / float 13,5 V, 25,6 V 28,4 / 27,0 V; mez článku 3,65 V", () => {
    const t = karta("K-LFP-0001");
    const tvrzeni = pole(t, "tvrzeni");
    const m12 = tvrzeni.match(/12,8 V – absorpce (\d+,\d) V a udržovací \(float\) (\d+,\d) V/);
    const m24 = tvrzeni.match(/25,6 V – absorpce (\d+,\d) V a float (\d+,\d) V/);
    expect(m12 && m24).toBeTruthy();
    const r12 = ok(ZAKLAD);
    const r24 = ok({ ...ZAKLAD, napeti: 24 });
    expect(r12.absorpceV).toBeCloseTo(cisloKarty(m12![1]!), 9);
    expect(r12.floatV).toBeCloseTo(cisloKarty(m12![2]!), 9);
    expect(r24.absorpceV).toBeCloseTo(cisloKarty(m24![1]!), 9);
    expect(r24.floatV).toBeCloseTo(cisloKarty(m24![2]!), 9);
    // mez článku 3,65 V (podmínky) → 4 × 3,65 = 14,6 V
    expect(pole(t, "podminky")).toContain("4 × 3,65 V = 14,6 V");
    expect(engine.MEZ_CLANKU_V).toBe(3.65);
    expect(engine.ABSORPCE_12V).toBe(cisloKarty(m12![1]!));
    expect(engine.FLOAT_12V).toBe(cisloKarty(m12![2]!));
    expect(pole(t, "stav")).toBe("overeno");
  });

  it("K-LFP-0002: doba absorpce 2 h a doporučený nabíjecí proud 0,5C", () => {
    const t = karta("K-LFP-0002");
    const h = Number(pole(t, "hodnota"));
    expect(h).toBe(2);
    expect(ok(ZAKLAD).absorpceHodin).toBe(h);
    expect(engine.ABSORPCE_HODIN).toBe(h);
    expect(pole(t, "podminky")).toContain("doporučený nabíjecí proud 0,5C");
    expect(engine.DOPORUCENY_NABIJECI_C).toBe(0.5);
    // NABIJENI_NAD_05C: doporučeno = 0,5 × 100 Ah = 50 A
    const r = ok({ ...ZAKLAD, nabijece: { solarA: 60, boosterA: 0, nabijeckaA: 0, menicNabijeckaA: 0 } });
    expect(polozka(r, "NABIJENI_NAD_05C")!.hodnoty!.doporuceno).toBeCloseTo(0.5 * 100, 9);
  });

  it("K-LFP-0003: teplotní kompenzace 0 mV/°C", () => {
    const t = karta("K-LFP-0003");
    expect(pole(t, "jednotka")).toBe('"mV/°C"');
    expect(ok(ZAKLAD).kompenzaceMvC).toBe(Number(pole(t, "hodnota")));
    expect(ok({ ...ZAKLAD, napeti: 24, typ: "clanky" }).kompenzaceMvC).toBe(0);
  });

  it("K-LFP-0004: dolní mez nabíjení 5 °C (Victron), nikdy pod 0 °C (rozsah [0, 5]), pod 15 °C nejvýš 0,3C", () => {
    const t = karta("K-LFP-0004");
    expect(ok(ZAKLAD).minTeplotaNabijeniC).toBe(Number(pole(t, "hodnota")));
    expect(engine.MIN_TEPLOTA_VICTRON_C).toBe(5);
    const rozsah = JSON.parse(pole(t, "rozsah")) as [number, number];
    expect(rozsah).toEqual([0, 5]);
    // dolní hranice rozsahu karty: na ní ještě ne blok, pod ní blok
    expect(kody(ok({ ...ZAKLAD, datasheet: { minTeplotaNabijeniC: rozsah[0] } }))).not.toContain("TEPLOTA_POD_NULOU");
    expect(kody(ok({ ...ZAKLAD, datasheet: { minTeplotaNabijeniC: rozsah[0] - 1 } }))).toContain("TEPLOTA_POD_NULOU");
    const tvrzeni = pole(t, "tvrzeni");
    expect(tvrzeni).toContain("pod +15 °C omezuje nabíjecí proud na nejvýš 0,3C");
    expect(engine.CHLADNO_C).toBe(15);
    expect(engine.CHLADNO_MAX_C).toBe(0.3);
    // výpočet karty: 0,3C × 100 Ah = 30 A
    expect(ok(ZAKLAD).chladnoMaxA).toBeCloseTo(30, 9);
    expect(polozka(ok(ZAKLAD), "CHLADNO_PROUD")!.hodnoty).toMatchObject({ teplota: 15 });
  });

  it("K-LFP-0005: vyvažování aspoň 2 h měsíčně, silně cyklované 4–8 h (rozsah [2, 8])", () => {
    const t = karta("K-LFP-0005");
    expect(Number(pole(t, "hodnota"))).toBe(2);
    expect(JSON.parse(pole(t, "rozsah"))).toEqual([2, 8]);
    expect(pole(t, "tvrzeni")).toContain("4–8 h měsíčně");
    expect(polozka(ok(ZAKLAD), "VYVAZENI")!.hodnoty).toEqual({ hodin: 2, hodinOd: 4, hodinDo: 8 });
    expect([...engine.VYVAZENI_HODIN_MESICNE]).toEqual([2, 4, 8]);
  });

  it("K-LFP-0010: trvalý odběr nejvýš 1C (100 Ah → 100 A)", () => {
    const t = karta("K-LFP-0010");
    const c = Number(pole(t, "hodnota"));
    expect(c).toBe(1);
    expect(engine.MAX_ODBER_C).toBe(c);
    expect(ok(ZAKLAD).maxOdberA).toBeCloseTo(c * 100, 9);
    expect(ok({ ...ZAKLAD, kapacitaAh: 240 }).maxOdberA).toBeCloseTo(c * 240, 9);
  });

  it("karty K-LFP-0006 až 0009, 0011 a 0012 existují, jsou ověřené a jejich pravidla mají položku", () => {
    for (const id of ["K-LFP-0006", "K-LFP-0007", "K-LFP-0008", "K-LFP-0009", "K-LFP-0011", "K-LFP-0012"]) {
      expect(pole(karta(id), "id")).toBe(id);
      expect(pole(karta(id), "stav")).toBe("overeno");
    }
    // 0006 odstavení hotové baterie, 0007/0008 články, 0009 kapacita, 0011 moment, 0012 alternátor (blok)
    expect(kody(ok(ZAKLAD))).toEqual(expect.arrayContaining(["ODSTAVENI", "KAPACITA_MERIT", "MOMENT"]));
    expect(kody(ok({ ...ZAKLAD, typ: "clanky" }))).toEqual(expect.arrayContaining(["CLANKY_SKLAD", "CLANKY_SEVRENI", "KAPACITA_MERIT", "MOMENT"]));
    expect(polozka(ok({ ...ZAKLAD, alternatorPrimo: true }), "ALTERNATOR_PRIMO")!.druh).toBe("blok");
    // K-LFP-0012 třída A: alternátor jen přes prvek omezující proud
    expect(pole(karta("K-LFP-0012"), "tvrzeni")).toContain("jen přes prvek, který omezí proud");
  });

  it("všechny karty K-LFP-0001 až 0012 jsou na disku", () => {
    for (let i = 1; i <= 12; i++) {
      const id = `K-LFP-${String(i).padStart(4, "0")}`;
      expect(() => karta(id), id).not.toThrow();
    }
  });
});
