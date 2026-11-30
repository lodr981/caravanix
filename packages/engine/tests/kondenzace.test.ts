import { describe, expect, it } from "vitest";
import { absolutniVlhkost, kondenzace, rosnyBod, tlakNasycenePary, vlhkostVozu, type VstupKondenzace, type VstupVlhkosti } from "../src/index.ts";

describe("Magnus (K-IZOL-0001) a absolutní vlhkost (K-IZOL-0002)", () => {
  it("tlak nasycené páry a rosný bod podle příkladu Vaisaly (40 °C, 50 % → 27,6 °C)", () => {
    expect(tlakNasycenePary(0)).toBeCloseTo(611.6441, 3);
    expect(rosnyBod(40, 50)).toBeCloseTo(27.6, 1);
    expect(rosnyBod(20, 100)).toBeCloseTo(20, 9);
  });
  it("absolutní vlhkost 20 °C při 1870 Pa ≈ 13,82 g/m³", () => {
    const rh = (1870 / tlakNasycenePary(20)) * 100;
    expect(absolutniVlhkost(20, rh)).toBeCloseTo(13.82, 2);
  });
});

const zaklad: VstupKondenzace = { vnitrniC: 20, vlhkostProc: 60, venkovniC: -5, smer: "stena", skladba: [] };
const vlna = { id: "vlna", tloustkaMm: 50, lambda: 0.038, mu: 1 };

describe("kondenzace (skladba s plechem)", () => {
  it("U a teplota povrchu z Rsi 0,13 a Rse 0,04 (K-IZOL-0003), plech bez odporu", () => {
    const v = kondenzace({ ...zaklad, skladba: [vlna], plochaM2: 10 });
    if (v.stav !== "ok") throw new Error(v.pole);
    const rt = 0.13 + 0.05 / 0.038 + 0.04;
    expect(v.u).toBeCloseTo(1 / rt, 9);
    expect(v.teplotaPovrchuC).toBeCloseTo(20 - (25 * 0.13) / rt, 9);
    expect(v.ztrataW).toBeCloseTo((10 * 25) / rt, 9);
    expect(v.rozhrani).toHaveLength(3);
  });

  it("vlna bez parozábrany: kondenzát na plechu nad měřítkem a málo parozábrany", () => {
    const v = kondenzace({ ...zaklad, skladba: [vlna] });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.kondenzace).toHaveLength(1);
    expect(v.kondenzace[0]!.rozhrani).toBe(1);
    // Glaser: přítok δ0·(pi − psat,plech)/sd vlny, odtok přes plech zanedbatelný.
    const pi = tlakNasycenePary(20) * 0.6;
    const ps = v.rozhrani[1]!.nasycenyPa;
    const pe = tlakNasycenePary(-5) * 0.8;
    const g = (2e-10 * (pi - ps)) / 0.05 - (2e-10 * (ps - pe)) / 1e5;
    expect(v.kondenzace[0]!.gNaM2Den).toBeCloseTo(g * 86400 * 1000, 6);
    expect(v.kondenzatZaObdobiKgM2).toBeGreaterThan(0.5);
    expect(v.polozky.map((p) => p.kod)).toEqual(["KONDENZACE_NAD_MERITKEM", "MALO_PAROZABRANY", "ROSNY_BOD_VE_STENE", "PROUDENI"]);
  });

  it("souvislá parozábrana sd 100 m: kondenzát pod měřítkem (jen info)", () => {
    const v = kondenzace({ ...zaklad, skladba: [{ id: "folie", tloustkaMm: 0.2, lambda: 0.4, sdM: 100 }, vlna] });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.kondenzatZaObdobiKgM2).toBeLessThan(0.5);
    expect(v.polozky.some((p) => p.kod === "KONDENZACE_POD_MERITKEM")).toBe(true);
    expect(v.polozky.some((p) => p.druh === "varovani")).toBe(false);
  });

  it("holý plech se rosí (blok)", () => {
    const v = kondenzace({ ...zaklad, skladba: [{ id: "lak", tloustkaMm: 0.1, lambda: 0.2, mu: 1000 }] });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.polozky[0]).toMatchObject({ kod: "POVRCH_ROSI", druh: "blok" });
  });

  it("v létě bez kondenzace", () => {
    const v = kondenzace({ ...zaklad, venkovniC: 25, skladba: [vlna] });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.kondenzace).toEqual([]);
    expect(v.polozky.map((p) => p.kod)).toEqual(["BEZ_KONDENZACE", "PROUDENI"]);
  });

  it("neplatné vstupy", () => {
    expect(kondenzace({ ...zaklad, skladba: [] })).toMatchObject({ pole: "skladba" });
    expect(kondenzace({ ...zaklad, skladba: [{ ...vlna, lambda: 0 }] })).toMatchObject({ pole: "skladba[0].lambda" });
    expect(kondenzace({ ...zaklad, skladba: [vlna], smer: "bok" as never })).toMatchObject({ pole: "smer" });
    expect(kondenzace({ ...zaklad, skladba: [vlna], vlhkostProc: 0 })).toMatchObject({ pole: "vlhkostProc" });
  });
});

const posadka: VstupVlhkosti = {
  osoby: 2,
  spankuHodin: 8,
  aktivnichHodin: 4,
  vareniMinut: 30,
  varicPlynKw: 1.5,
  sprchaMinut: 0,
  suseni: "ne",
  suseniHodin: 0,
  vnitrniC: 20,
  venkovniC: 0,
  venkovniVlhkostProc: 80,
  cilovaVlhkostProc: 60,
};

describe("vlhkostVozu", () => {
  it("produkce podle karet a potřebné větrání z rozdílu absolutní vlhkosti", () => {
    const v = vlhkostVozu({ ...posadka, objemM3: 10, vetraniM3h: 10 });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.produkce).toEqual({ osoby: 2 * (8 * 40 + 4 * 90), vareni: 750, spalovani: 0.5 * 1.5 * 0.13 * 1000, sprcha: 0, suseni: 0 });
    expect(v.produkceDenG).toBeCloseTo(1360 + 750 + 97.5, 9);
    const g = v.produkceDenG / 24;
    const rozdil = absolutniVlhkost(20, 60) - absolutniVlhkost(0, 80);
    expect(v.potrebneVetraniM3h).toBeCloseTo(g / rozdil, 9);
    expect(v.ztrataVetranimW).toBeCloseTo(0.34 * (g / rozdil) * 20, 9);
    expect(v.potrebnychVymenH).toBeCloseTo(g / rozdil / 10, 9);
    expect(v.polozky[0]).toMatchObject({ kod: "VETRANI_MALO", druh: "varovani" });
    expect(v.ustalenaVlhkostProc!).toBeGreaterThan(60);
    expect(v.polozky.some((p) => p.kod === "PLYN_SPALINY")).toBe(true);
  });

  it("dost větrání: ustálená vlhkost pod cílem", () => {
    const v = vlhkostVozu({ ...posadka, vetraniM3h: 200 });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.polozky[0]).toMatchObject({ kod: "VETRANI_STACI" });
    expect(v.ustalenaVlhkostProc!).toBeLessThan(60);
  });

  it("venku vlhčeji než cíl: větráním to nejde", () => {
    const v = vlhkostVozu({ ...posadka, venkovniC: 25, venkovniVlhkostProc: 90, vnitrniC: 20 });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.potrebneVetraniM3h).toBeNull();
    expect(v.polozky[0]).toMatchObject({ kod: "VENKU_VLHCEJI" });
  });

  it("neplatné vstupy", () => {
    expect(vlhkostVozu({ ...posadka, spankuHodin: 20, aktivnichHodin: 10 })).toMatchObject({ pole: "aktivnichHodin" });
    expect(vlhkostVozu({ ...posadka, suseni: "x" as never })).toMatchObject({ pole: "suseni" });
    expect(vlhkostVozu({ ...posadka, cilovaVlhkostProc: 90 })).toMatchObject({ pole: "cilovaVlhkostProc" });
  });
});

describe("větrání kvůli CO₂, okna a vzduchová mezera (revize stavitele, K-IZOL-0024 až 0029)", () => {
  it("doporučené větrání je vyšší z vlhkosti a 25 m³/h na osobu; málo pro dýchání je varování", () => {
    const v = vlhkostVozu({ ...posadka, vetraniM3h: 20 });
    if (v.stav !== "ok") throw new Error(v.pole);
    expect(v.vetraniCo2M3h).toBe(50);
    expect(v.doporuceneVetraniM3h).toBe(Math.max(v.potrebneVetraniM3h!, 50));
    expect(v.ztrataDoporucenymW).toBeCloseTo(0.34 * v.doporuceneVetraniM3h * 20, 9);
    expect(v.polozky.some((p) => p.kod === "VETRANI_STACI")).toBe(true);
    expect(v.polozky.find((p) => p.kod === "VETRANI_CO2_MALO")).toMatchObject({ druh: "varovani", hodnoty: { potreba: 50 } });
  });
  it("ztráta okny a odpor mezery podle směru a tloušťky", async () => {
    const { ztrataOken, odporMezery } = await import("../src/index.ts");
    expect(ztrataOken(3, 1, 30)).toBeCloseTo((5.2 * 3 + 2.8) * 30, 9);
    expect(odporMezery(10, "stena")).toBe(0.15);
    expect(odporMezery(30, "stena")).toBe(0.18);
    expect(odporMezery(30, "strop")).toBe(0.16);
    expect(odporMezery(30, "podlaha")).toBe(0.19);
    expect(odporMezery(50, "podlaha")).toBe(0.21);
  });
});
