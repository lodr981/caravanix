import { describe, expect, it } from "vitest";
import { hmotnostANapravy, rozlozeniNaNapravy, type VstupHmotnosti } from "../src/index.ts";

const zaklad: VstupHmotnosti = {
  tp: { maxKg: 3500, maxPredniKg: 1850, maxZadniKg: 2000, rozvorMm: 4000 },
  zaklad: { druh: "vazeni", predniKg: 1500, zadniKg: 1300 },
  polozky: [],
};

describe("rozlozeniNaNapravy (momentová rovnováha)", () => {
  it("nad přední nápravou jde vše na přední, nad zadní vše na zadní", () => {
    expect(rozlozeniNaNapravy(100, 0, 4000)).toEqual({ predniKg: 100, zadniKg: 0 });
    expect(rozlozeniNaNapravy(100, 4000, 4000)).toEqual({ predniKg: 0, zadniKg: 100 });
  });
  it("uprostřed půl na půl, za zadní nápravou odlehčí přední", () => {
    expect(rozlozeniNaNapravy(100, 2000, 4000)).toEqual({ predniKg: 50, zadniKg: 50 });
    const r = rozlozeniNaNapravy(100, 5000, 4000);
    expect(r.zadniKg).toBeCloseTo(125, 9);
    expect(r.predniKg).toBeCloseTo(-25, 9);
  });
});

describe("hmotnostANapravy", () => {
  it("vážený vůz s položkami: celek, nápravy, rezervy a podíl přední", () => {
    const v = hmotnostANapravy({
      ...zaklad,
      polozky: [
        { id: "posadka", hmotnostKg: 75, ks: 2, polohaMm: 500 },
        { id: "voda", hmotnostKg: 100, polohaMm: 3000 },
      ],
    });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.celkemKg).toBe(3050);
    expect(v.rezervaKg).toBe(450);
    // posádka 150 kg: zadní 150 · 500/4000 = 18,75; voda 100 kg: zadní 75
    expect(v.zadniKg).toBeCloseTo(1300 + 18.75 + 75, 9);
    expect(v.predniKg).toBeCloseTo(1500 + 131.25 + 25, 9);
    expect(v.rezervaPredniKg).toBeCloseTo(1850 - 1656.25, 9);
    expect(v.podilPredniProc).toBeCloseTo((1656.25 / 3050) * 100, 9);
    expect(v.kontroly.map((k) => k.kod)).toEqual(["V_MEZICH"]);
  });

  it("přetížená zadní náprava je blok, i když celek projde", () => {
    const v = hmotnostANapravy({ ...zaklad, polozky: [{ id: "garaz", hmotnostKg: 400, polohaMm: 5000 }] });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.celkemKg).toBe(3200);
    expect(v.zadniKg).toBeCloseTo(1800, 9);
    const v2 = hmotnostANapravy({ ...zaklad, polozky: [{ id: "garaz", hmotnostKg: 600, polohaMm: 5000 }] });
    if (v2.stav !== "ok") throw new Error(v2.pole);
    expect(v2.kontroly[0]).toMatchObject({ kod: "ZADNI_NAD", druh: "blok" });
    expect(v2.kontroly.some((k) => k.kod === "CELKEM_NAD")).toBe(false);
    expect(v2.kontroly.some((k) => k.kod === "ZA_NAPRAVOU")).toBe(true);
  });

  it("nad největší hmotností je blok a nad 3 500 kg info o řidičském oprávnění", () => {
    const v = hmotnostANapravy({ ...zaklad, polozky: [{ id: "x", hmotnostKg: 800, polohaMm: 2000 }] });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.kontroly[0]).toMatchObject({ kod: "CELKEM_NAD", druh: "blok", hodnoty: { nad: 100 } });
    expect(v.kontroly.some((k) => k.kod === "NAD_3500")).toBe(true);
  });

  it("odhad z provozní hmotnosti: nápravy nejsou známé", () => {
    const v = hmotnostANapravy({ ...zaklad, zaklad: { druh: "odhad", celkemKg: 2600 }, polozky: [{ id: "a", hmotnostKg: 200, polohaMm: 2000 }] });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.celkemKg).toBe(2800);
    expect(v.predniKg).toBeNull();
    expect(v.kontroly.map((k) => k.kod)).toEqual(["CELKEM_OK", "ODHAD", "NAPRAVY_NEZNAME"]);
  });

  it("málo zatížená přední náprava proti podílu výrobce je varování", () => {
    const v = hmotnostANapravy({ ...zaklad, zaklad: { druh: "vazeni", predniKg: 1000, zadniKg: 1700 }, minPredniProc: 40 });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.kontroly.find((k) => k.kod === "PREDNI_MALO")).toMatchObject({ druh: "varovani" });
  });

  it("neplatné vstupy vrací pole", () => {
    expect(hmotnostANapravy({ ...zaklad, tp: { ...zaklad.tp, rozvorMm: 0 } })).toMatchObject({ stav: "chyba", pole: "tp.rozvorMm" });
    expect(hmotnostANapravy({ ...zaklad, polozky: [{ id: "a", hmotnostKg: -1, polohaMm: 0 }] })).toMatchObject({ pole: "polozky[0].hmotnostKg" });
    expect(hmotnostANapravy({ ...zaklad, polozky: [{ id: "a", hmotnostKg: 1, polohaMm: 9000 }] })).toMatchObject({ pole: "polozky[0].polohaMm" });
    expect(hmotnostANapravy({ ...zaklad, zaklad: { druh: "x" } as never })).toMatchObject({ pole: "zaklad.druh" });
    expect(hmotnostANapravy(null as never)).toMatchObject({ pole: "tp" });
  });
});

describe("hmotnostANapravy – vážení přední + celkem a položky v litrech", () => {
  it("zadní dopočte engine, nafta a voda podle hustoty", () => {
    const v = hmotnostANapravy({
      ...zaklad,
      zaklad: { druh: "vazeniPredniCelkem", predniKg: 1500, celkemKg: 2800 },
      polozky: [
        { id: "nafta", litru: 40, latka: "nafta", polohaMm: 2000 },
        { id: "voda", litru: 100, latka: "voda", polohaMm: 4000 },
      ],
    });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.polozky[0]!.celkemKg).toBeCloseTo(40 * 0.845, 9);
    expect(v.polozky[1]!.celkemKg).toBe(100);
    expect(v.zadniKg).toBeCloseTo(1300 + 16.9 + 100, 9);
  });
  it("hmotnost i litry zároveň, nebo neznámá látka, je chyba", () => {
    expect(hmotnostANapravy({ ...zaklad, polozky: [{ id: "a", hmotnostKg: 1, litru: 1, latka: "voda", polohaMm: 0 }] })).toMatchObject({ pole: "polozky[0].hmotnostKg" });
    expect(hmotnostANapravy({ ...zaklad, polozky: [{ id: "a", litru: 1, latka: "olej" as never, polohaMm: 0 }] })).toMatchObject({ pole: "polozky[0].latka" });
    expect(hmotnostANapravy({ ...zaklad, zaklad: { druh: "vazeniPredniCelkem", predniKg: 1500, celkemKg: 1600 } })).toMatchObject({ pole: "zaklad.celkemKg" });
  });
});
