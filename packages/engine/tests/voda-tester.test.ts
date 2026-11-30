// Tester (vlna 2, 30. 11. 2026): planVody podle docs/KALKULACKY_ALFA.md, kapitola R + doplněk R,
// karta K-VODA-0010 (minimum 15–20 l/os/den). Psáno ze zadání; hodnoty spočítané ručně v komentářích.
import { describe, expect, it } from "vitest";
import { planVody } from "../src/index.ts";

type Vstup = Parameters<typeof planVody>[0];
// Základ: 2 osoby, 10 dní; pití 2, vaření 3, nádobí 5, mytí 4 l/os/den;
// sprcha 0,5 × 6 min × 8 l/min; WC kazeta 0,5 l × 4/os/den; čistá 200, šedá 100, bojler 10.
// Za den celá posádka: pití 4, vaření 6, nádobí 10, mytí 8, sprcha 2×0,5×6×8 = 48, WC 2×4×0,5 = 4 → čistá 80, šedá 66.
const Z = (z: Record<string, unknown> = {}): Vstup =>
  ({
    osoby: 2,
    dni: 10,
    pitiL: 2,
    vareniL: 3,
    nadobiL: 5,
    mytiL: 4,
    sprcha: { naOsobuDenne: 0.5, minut: 6, prutokLMin: 8 },
    wc: { druh: "kazeta", splachnutiL: 0.5, splachnutiNaOsobuDenne: 4 },
    nadrze: { cistaL: 200, sedaL: 100, bojlerL: 10 },
    ...z,
  }) as Vstup;

function ok(v: Vstup) {
  const r = planVody(v);
  if (r.stav !== "ok") throw new Error(`čekal jsem ok, dostal chybu v poli ${(r as { pole?: string }).pole}`);
  return r;
}
function chyba(v: unknown) {
  const r = planVody(v as Vstup) as { stav: string; hlasky?: string[]; pole?: string };
  expect(r.stav).toBe("chyba");
  expect(r.hlasky).toEqual(["NEPLATNY_VSTUP"]);
  expect(typeof r.pole).toBe("string");
}
const kody = (v: Vstup) => ok(v).polozky.map((k) => k.kod);
const nuly = {
  pitiL: 0,
  vareniL: 0,
  nadobiL: 0,
  mytiL: 0,
  sprcha: { naOsobuDenne: 0, minut: 0, prutokLMin: 0 },
  wc: { druh: "bezVody" },
};

describe("výpočet (ruční příklad)", () => {
  const r = ok(Z({ cerpadlo: { prutokLMin: 6, proudA: 3, napeti: 12 } }));
  it("rozpad a součty za den", () => {
    expect(r.rozpad).toEqual({ piti: 4, vareni: 6, nadobi: 10, myti: 8, sprcha: 48, wc: 4 });
    expect(r.cistaDenneL).toBe(80);
    expect(r.sedaDenneL).toBe(66);
    expect(r.naOsobuDenneL).toBe(40);
  });
  it("dny, cesta, hmotnosti", () => {
    expect(r.dniCista).toBeCloseTo(2.5, 9);
    expect(r.dniSeda).toBeCloseTo(100 / 66, 9);
    expect(r.naCestuL).toBe(800);
    expect(r.hmotnostCistaKg).toBe(210);
    expect(r.hmotnostSedaKg).toBe(100);
  });
  it("čerpadlo: 80 / 6 = 13,33 min, 3 A × 12 V × 13,33 / 60 = 8 Wh", () => {
    expect(r.cerpadloMinDenne!).toBeCloseTo(13.3333, 3);
    expect(r.cerpadloWhDenne!).toBeCloseTo(8, 6);
  });
  it("dolití 4× (dny 3, 5, 7, 9: 200 → 120 → 40 → dolít), průběh po dnech", () => {
    expect(r.doliti).toBe(4);
    expect(r.dnyPrubeh).toHaveLength(10);
    expect(r.dnyPrubeh[0]).toMatchObject({ den: 1, doliti: false, vyliti: false });
    expect(r.dnyPrubeh[0].cista).toBeCloseTo(0.6, 9);
    expect(r.dnyPrubeh[0].seda).toBeCloseTo(0.66, 9);
    expect(r.dnyPrubeh[1].cista).toBeCloseTo(0.2, 9);
    expect(r.dnyPrubeh[1].vyliti).toBe(true); // 66 + 66 > 100: šedá se na začátku dne vylije
    expect(r.dnyPrubeh[2].doliti).toBe(true); // zbývá 40 l, den potřebuje 80
    expect(r.dnyPrubeh[2].cista).toBeCloseTo(0.6, 9);
    expect(r.dnyPrubeh.filter((d) => d.doliti).map((d) => d.den)).toEqual([3, 5, 7, 9]);
    for (const d of r.dnyPrubeh) {
      expect(d.cista).toBeGreaterThanOrEqual(0);
      expect(d.cista).toBeLessThanOrEqual(1);
      expect(d.seda).toBeGreaterThanOrEqual(0);
      expect(d.seda).toBeLessThanOrEqual(1);
    }
  });
  it("kontroly: SEDA_DRIV varování před info; souhrn sedí", () => {
    const k = r.polozky;
    expect(k.find((x) => x.kod === "SEDA_DRIV")!.druh).toBe("varovani");
    expect(k.find((x) => x.kod === "CISTA_DOCHAZI")!.druh).toBe("info");
    expect(k.find((x) => x.kod === "SPRCHA_VETSINA")!.druh).toBe("info");
    expect(k.find((x) => x.kod === "CERPADLO_PRUTOK")!.druh).toBe("info");
    const poradi = { blok: 0, varovani: 1, ok: 2, info: 3 } as const;
    const d = k.map((x) => poradi[x.druh]);
    expect([...d].sort((a, b) => a - b)).toEqual(d);
    expect(k.map((x) => x.kod)).not.toContain("VYSTACI");
    for (const druh of ["blok", "varovani", "ok", "info"] as const) {
      expect(r.souhrn[druh]).toBe(k.filter((x) => x.druh === druh).length);
    }
  });
});

describe("hranice a zvláštní případy", () => {
  it("pití z lahví: pití neubírá z nádrže, ale počítá se do litrů na osobu", () => {
    const r = ok(Z({ pitiZLahvi: true }));
    expect(r.rozpad.piti).toBe(0);
    expect(r.cistaDenneL).toBe(76);
    expect(r.naOsobuDenneL).toBe(40);
  });
  it("šedá nádrž 0 l: BEZ_SEDE varování, SEDA_DRIV ne", () => {
    const r = ok(Z({ nadrze: { cistaL: 200, sedaL: 0 } }));
    const k = r.polozky.map((x) => x.kod);
    expect(k).toContain("BEZ_SEDE");
    expect(k).not.toContain("SEDA_DRIV");
    expect(r.polozky.find((x) => x.kod === "BEZ_SEDE")!.druh).toBe("varovani");
    expect(r.hmotnostSedaKg).toBe(0);
  });
  it("šedá nádrž 0 l a žádná šedá voda: žádné BEZ_SEDE, dniSeda null", () => {
    const r = ok(Z({ ...nuly, pitiL: 20, nadrze: { cistaL: 200, sedaL: 0 } }));
    expect(r.sedaDenneL).toBe(0);
    expect(r.dniSeda).toBeNull();
    expect(r.polozky.map((x) => x.kod)).not.toContain("BEZ_SEDE");
  });
  it("1 den: žádné dolití, průběh má 1 záznam", () => {
    const r = ok(Z({ dni: 1 }));
    expect(r.doliti).toBe(0);
    expect(r.dnyPrubeh).toHaveLength(1);
    expect(r.naCestuL).toBe(80);
  });
  it("čistá vystačí: VYSTACI ok bez CISTA_DOCHAZI", () => {
    const k = kody(Z({ nadrze: { cistaL: 1000, sedaL: 1000 } }));
    expect(k).toContain("VYSTACI");
    expect(k).not.toContain("CISTA_DOCHAZI");
  });
  it("přesně vystačí (800 l nádrž na 10 × 80 l) nevyžaduje dolití", () => {
    const r = ok(Z({ nadrze: { cistaL: 800, sedaL: 1000 } }));
    expect(r.doliti).toBe(0);
    expect(r.polozky.map((x) => x.kod)).toContain("VYSTACI");
  });
  it("vše nulové: dniCista a dniSeda null, bez NaN", () => {
    const r = ok(Z({ ...nuly }));
    expect(r.cistaDenneL).toBe(0);
    expect(r.dniCista).toBeNull();
    expect(r.dniSeda).toBeNull();
    expect(r.doliti).toBe(0);
    expect(JSON.stringify(r)).not.toMatch(/NaN|Infinity/);
  });
  it("čistá nádrž 0 l při spotřebě: nepadá, konečná čísla", () => {
    const r = ok(Z({ nadrze: { cistaL: 0, sedaL: 100 } }));
    expect(r.dniCista).toBe(0);
    expect(r.hmotnostCistaKg).toBe(0);
    expect(JSON.stringify(r)).not.toMatch(/NaN|Infinity/);
  });
  it("POD_MINIMEM (K-VODA-0010): 4 l na osobu je varování; 15 l přesně ne", () => {
    const m = { ...nuly, pitiL: 1, vareniL: 1, nadobiL: 1, mytiL: 1, osoby: 1 };
    const r = ok(Z(m));
    expect(r.naOsobuDenneL).toBe(4);
    expect(r.polozky.find((x) => x.kod === "POD_MINIMEM")!.druh).toBe("varovani");
    expect(kody(Z({ ...m, pitiL: 12 }))).not.toContain("POD_MINIMEM");
    expect(kody(Z({ ...m, pitiL: 11.9 }))).toContain("POD_MINIMEM");
  });
  it("POD_MINIMEM počítá i vodu z lahví", () => {
    const m = { ...nuly, osoby: 1, pitiL: 5, vareniL: 5, nadobiL: 5, mytiL: 0, pitiZLahvi: true };
    const r = ok(Z(m));
    expect(r.naOsobuDenneL).toBe(15);
    expect(r.polozky.map((x) => x.kod)).not.toContain("POD_MINIMEM");
  });
  it("WC bez vody neubírá z nádrže; kazeta ano", () => {
    expect(ok(Z({ wc: { druh: "bezVody" } })).rozpad.wc).toBe(0);
    expect(ok(Z()).rozpad.wc).toBe(4);
  });
  it("bez čerpadla jsou hodnoty čerpadla null", () => {
    const r = ok(Z());
    expect(r.cerpadloMinDenne).toBeNull();
    expect(r.cerpadloWhDenne).toBeNull();
    expect(r.polozky.map((x) => x.kod)).not.toContain("CERPADLO_PRUTOK");
  });
  it("sprcha pod 50 % nehlásí SPRCHA_VETSINA", () => {
    expect(kody(Z({ sprcha: { naOsobuDenne: 0.1, minut: 5, prutokLMin: 8 } }))).not.toContain("SPRCHA_VETSINA");
  });
  it("bojler se počítá do hmotnosti čisté nádrže", () => {
    expect(ok(Z({ nadrze: { cistaL: 100, sedaL: 50 } })).hmotnostCistaKg).toBe(100);
    expect(ok(Z({ nadrze: { cistaL: 100, sedaL: 50, bojlerL: 100 } })).hmotnostCistaKg).toBe(200);
  });
  it("maximální vstup 12 osob × 60 dní nepadá", () => {
    const r = ok(
      Z({ osoby: 12, dni: 60, pitiL: 100, vareniL: 100, nadobiL: 100, mytiL: 100, nadrze: { cistaL: 1000, sedaL: 1000, bojlerL: 100 } }),
    );
    expect(r.dnyPrubeh).toHaveLength(60);
    expect(JSON.stringify(r)).not.toMatch(/NaN|Infinity/);
  });
});

describe("validace", () => {
  it("hranice platné", () => {
    ok(Z({ osoby: 1, dni: 1 }));
    ok(Z({ osoby: 12, dni: 60 }));
    ok(Z({ pitiL: 100, vareniL: 100, nadobiL: 100, mytiL: 100 }));
    ok(Z({ sprcha: { naOsobuDenne: 3, minut: 30, prutokLMin: 20 } }));
    ok(Z({ wc: { druh: "kazeta", splachnutiL: 3, splachnutiNaOsobuDenne: 20 } }));
    ok(Z({ nadrze: { cistaL: 1000, sedaL: 1000, bojlerL: 100 } }));
    ok(Z({ cerpadlo: { prutokLMin: 1, proudA: 0, napeti: 24 } }));
    ok(Z({ cerpadlo: { prutokLMin: 40, proudA: 30, napeti: 12 } }));
  });
  it("osoby a dny: 0, nad mez, necelé, NaN, text", () => {
    for (const z of [
      { osoby: 0 },
      { osoby: 13 },
      { osoby: 1.5 },
      { osoby: -1 },
      { osoby: NaN },
      { osoby: "2" },
      { osoby: undefined },
      { dni: 0 },
      { dni: 61 },
      { dni: 2.5 },
      { dni: NaN },
      { dni: -3 },
    ])
      chyba(Z(z));
  });
  it("spotřeby: záporné, nad 100, NaN, Infinity, text", () => {
    for (const k of ["pitiL", "vareniL", "nadobiL", "mytiL"])
      for (const h of [-0.1, 100.1, NaN, Infinity, "5"]) chyba(Z({ [k]: h }));
  });
  it("sprcha", () => {
    chyba(Z({ sprcha: undefined }));
    chyba(Z({ sprcha: { naOsobuDenne: 3.1, minut: 5, prutokLMin: 8 } }));
    chyba(Z({ sprcha: { naOsobuDenne: -1, minut: 5, prutokLMin: 8 } }));
    chyba(Z({ sprcha: { naOsobuDenne: 1, minut: 31, prutokLMin: 8 } }));
    chyba(Z({ sprcha: { naOsobuDenne: 1, minut: 5, prutokLMin: 20.1 } }));
    chyba(Z({ sprcha: { naOsobuDenne: 1, minut: 5 } }));
  });
  it("wc", () => {
    chyba(Z({ wc: undefined }));
    chyba(Z({ wc: { druh: "jine" } }));
    chyba(Z({ wc: { druh: "kazeta" } }));
    chyba(Z({ wc: { druh: "kazeta", splachnutiL: 3.1, splachnutiNaOsobuDenne: 2 } }));
    chyba(Z({ wc: { druh: "kazeta", splachnutiL: 1, splachnutiNaOsobuDenne: 21 } }));
    chyba(Z({ wc: { druh: "kazeta", splachnutiL: -1, splachnutiNaOsobuDenne: 2 } }));
  });
  it("nádrže a čerpadlo", () => {
    chyba(Z({ nadrze: undefined }));
    chyba(Z({ nadrze: { cistaL: 1001, sedaL: 0 } }));
    chyba(Z({ nadrze: { cistaL: -1, sedaL: 0 } }));
    chyba(Z({ nadrze: { cistaL: 100, sedaL: 1001 } }));
    chyba(Z({ nadrze: { cistaL: 100 } }));
    chyba(Z({ nadrze: { cistaL: 100, sedaL: 10, bojlerL: 101 } }));
    chyba(Z({ cerpadlo: { prutokLMin: 0.9, proudA: 1, napeti: 12 } }));
    chyba(Z({ cerpadlo: { prutokLMin: 41, proudA: 1, napeti: 12 } }));
    chyba(Z({ cerpadlo: { prutokLMin: 5, proudA: 31, napeti: 12 } }));
    chyba(Z({ cerpadlo: { prutokLMin: 5, proudA: -1, napeti: 12 } }));
    chyba(Z({ cerpadlo: { prutokLMin: 5, proudA: 1, napeti: 13 } }));
    chyba(Z({ cerpadlo: { prutokLMin: NaN, proudA: 1, napeti: 12 } }));
  });
  it("vstup null / undefined / prázdný objekt", () => {
    chyba(null);
    chyba(undefined);
    chyba({});
  });
});
