import { describe, expect, it } from "vitest";
import { planVody, type VstupVody } from "../src/index.ts";

const vstup: VstupVody = {
  osoby: 2,
  dni: 7,
  pitiL: 2,
  vareniL: 1,
  nadobiL: 3,
  mytiL: 2,
  sprcha: { naOsobuDenne: 0.5, minut: 4, prutokLMin: 6 },
  wc: { druh: "kazeta", splachnutiL: 0.2, splachnutiNaOsobuDenne: 5 },
  nadrze: { cistaL: 100, sedaL: 70, bojlerL: 10 },
  cerpadlo: { prutokLMin: 10, proudA: 4, napeti: 12 },
};

describe("planVody", () => {
  it("rozpad, šedá, dny, dolévání, hmotnost a čerpadlo", () => {
    const v = planVody(vstup);
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.rozpad).toEqual({ piti: 4, vareni: 2, nadobi: 6, myti: 4, sprcha: 24, wc: 2 });
    expect(v.cistaDenneL).toBe(42);
    expect(v.sedaDenneL).toBe(34);
    expect(v.dniCista).toBeCloseTo(100 / 42, 9);
    expect(v.dniSeda).toBeCloseTo(70 / 34, 9);
    expect(v.naCestuL).toBe(294);
    expect(v.doliti).toBe(3); // 42 l/den z nádrže 100 l: dolévá se 3. 5. a 7. den, dřív než dojde
    expect(v.hmotnostCistaKg).toBe(110);
    expect(v.hmotnostSedaKg).toBe(70);
    expect(v.cerpadloMinDenne).toBeCloseTo(4.2, 9);
    expect(v.cerpadloWhDenne).toBeCloseTo((4 * 12 * 4.2) / 60, 9);
    expect(v.polozky.map((p) => p.kod)).toEqual(["SEDA_DRIV", "CISTA_DOCHAZI", "SPRCHA_VETSINA", "CERPADLO_PRUTOK"]);
  });

  it("pitná voda z lahví a toaleta bez vody nejdou z nádrže", () => {
    const v = planVody({ ...vstup, pitiZLahvi: true, wc: { druh: "bezVody" }, cerpadlo: undefined });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.cistaDenneL).toBe(36);
    expect(v.cerpadloWhDenne).toBeNull();
  });

  it("bez šedé nádrže je varování, velká nádrž vystačí", () => {
    const v = planVody({ ...vstup, nadrze: { cistaL: 400, sedaL: 0 } });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.polozky[0]).toMatchObject({ kod: "BEZ_SEDE", druh: "varovani" });
    expect(v.polozky.some((p) => p.kod === "VYSTACI")).toBe(true);
    expect(v.doliti).toBe(0);
  });

  it("neplatné vstupy", () => {
    expect(planVody({ ...vstup, osoby: 0 })).toMatchObject({ pole: "osoby" });
    expect(planVody({ ...vstup, dni: 1.5 })).toMatchObject({ pole: "dni" });
    expect(planVody({ ...vstup, sprcha: { naOsobuDenne: 4, minut: 1, prutokLMin: 6 } })).toMatchObject({ pole: "sprcha.naOsobuDenne" });
    expect(planVody({ ...vstup, wc: { druh: "kazeta" } })).toMatchObject({ pole: "wc.splachnutiL" });
    expect(planVody({ ...vstup, cerpadlo: { prutokLMin: 10, proudA: 4, napeti: 48 as never } })).toMatchObject({ pole: "cerpadlo.napeti" });
    expect(planVody(null as never)).toMatchObject({ pole: "osoby" });
  });
});

describe("planVody – průběh po dnech", () => {
  it("dolévá, když čistá na den nestačí, vylévá, když by šedá přetekla", () => {
    const v = planVody(vstup);
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.dnyPrubeh).toHaveLength(7);
    // 100 l, 42 l/den: den 1 → 58, den 2 → 16, den 3 dolít → 58
    expect(v.dnyPrubeh[1]!.cista).toBeCloseTo(0.16, 9);
    expect(v.dnyPrubeh[2]!.doliti).toBe(true);
    // šedá 70 l, 34 l/den: den 1 → 34, den 2 → 68, den 3 vylít → 34
    expect(v.dnyPrubeh[2]!.vyliti).toBe(true);
    expect(v.dnyPrubeh.filter((d) => d.doliti).length).toBe(v.doliti);
  });
});
