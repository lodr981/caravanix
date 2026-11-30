// Tester (vlna 2, 30. 11. 2026): kondenzace, vlhkostVozu, tlakNasycenePary, rosnyBod, absolutniVlhkost
// podle docs/KALKULACKY_ALFA.md, kapitola S, a karet K-IZOL-0001 (Vaisala 40 °C / 50 % → 27,6 °C), 0002, 0003, 0005, 0011, 0012, 0017, 0018.
// Psáno ze zadání. Referenční fyzika se v testu počítá nezávisle z konstant karty (Magnus Vaisala).
import { describe, expect, it } from "vitest";
import { absolutniVlhkost, kondenzace, rosnyBod, tlakNasycenePary, vlhkostVozu } from "../src/index.ts";

const pws = (t: number) => 6.116441 * 100 * 10 ** ((7.591386 * t) / (t + 240.7263)); // Pa
const rb = (t: number, rh: number) => {
  const x = Math.log10((pws(t) * rh) / 100 / 100 / 6.116441);
  return 240.7263 / (7.591386 / x - 1);
};
const absV = (t: number, rh: number) => (2.16679 * ((pws(t) * rh) / 100)) / (t + 273.15);

describe("Magnus a vlhkost vzduchu (karty K-IZOL-0001, 0002)", () => {
  it("Vaisala: 40 °C / 50 % → rosný bod 27,6 °C (ruční příklad karty)", () => {
    expect(rosnyBod(40, 50)).toBeCloseTo(27.6, 1);
  });
  it("tlak nasycené páry v Pa: 0 °C = 611,64 Pa, 20 °C ≈ 2 339 Pa, 40 °C ≈ 7 384 Pa", () => {
    expect(tlakNasycenePary(0)).toBeCloseTo(611.6441, 3);
    expect(tlakNasycenePary(20)).toBeCloseTo(pws(20), 3);
    expect(tlakNasycenePary(20)).toBeGreaterThan(2330);
    expect(tlakNasycenePary(20)).toBeLessThan(2345);
    expect(tlakNasycenePary(40)).toBeGreaterThan(7370);
    expect(tlakNasycenePary(40)).toBeLessThan(7400);
    expect(tlakNasycenePary(-10)).toBeGreaterThan(280);
    expect(tlakNasycenePary(-10)).toBeLessThan(290);
  });
  it("rosný bod při 100 % = teplota, při 20 °C / 50 % ≈ 9,3 °C, při nízké vlhkosti je pod teplotou", () => {
    for (const t of [-10, 0, 20, 35]) expect(rosnyBod(t, 100)).toBeCloseTo(t, 6);
    expect(Math.abs(rosnyBod(20, 50) - 9.3)).toBeLessThan(0.1);
    expect(rosnyBod(20, 50)).toBeCloseTo(rb(20, 50), 6);
    expect(rosnyBod(20, 1)).toBeLessThan(rosnyBod(20, 50));
    expect(Number.isFinite(rosnyBod(-10, 1))).toBe(true);
  });
  it("absolutní vlhkost: 20 °C / 100 % ≈ 17,3 g/m³, lineární ve vlhkosti, 0 % → 0", () => {
    expect(absolutniVlhkost(20, 100)).toBeCloseTo(absV(20, 100), 6);
    expect(Math.abs(absolutniVlhkost(20, 100) - 17.3)).toBeLessThan(0.1);
    expect(absolutniVlhkost(20, 50)).toBeCloseTo(absolutniVlhkost(20, 100) / 2, 9);
    expect(absolutniVlhkost(20, 0)).toBe(0);
    expect(absolutniVlhkost(30, 50)).toBeGreaterThan(absolutniVlhkost(10, 50));
  });
});

type VstupK = Parameters<typeof kondenzace>[0];
const vrstva = (z: Record<string, unknown> = {}) => ({ id: "iz", tloustkaMm: 50, lambda: 0.04, mu: 1, ...z });
const K = (z: Record<string, unknown> = {}): VstupK =>
  ({ vnitrniC: 20, vlhkostProc: 50, venkovniC: 0, venkovniVlhkostProc: 80, skladba: [vrstva()], smer: "stena", plech: false, ...z }) as VstupK;

function ok(v: VstupK) {
  const r = kondenzace(v);
  if (r.stav !== "ok") throw new Error(`čekal jsem ok, dostal chybu v poli ${(r as { pole?: string }).pole}`);
  return r;
}
function chyba(v: unknown) {
  const r = kondenzace(v as VstupK) as { stav: string; hlasky?: string[]; pole?: string };
  expect(r.stav).toBe("chyba");
  expect(r.hlasky).toEqual(["NEPLATNY_VSTUP"]);
  expect(typeof r.pole).toBe("string");
}
const kodyK = (v: VstupK) => ok(v).polozky.map((p) => p.kod);
const finite = (x: unknown) => expect(JSON.stringify(x)).not.toMatch(/NaN|Infinity/);

describe("kondenzace: tepelný výpočet (K-IZOL-0003, 0011)", () => {
  // 50 mm, λ 0,04 → R 1,25; RT = 0,13 + 1,25 + 0,04 = 1,42; U = 0,7042; q = 20/1,42; θsi = 20 − 20 · 0,13/1,42 = 18,169
  const r = ok(K({ plochaM2: 10 }));
  it("R, U a ztráta", () => {
    expect(r.odporSkladby).toBeCloseTo(1.25, 9);
    expect(r.odporCelkem).toBeCloseTo(1.42, 9);
    expect(r.u).toBeCloseTo(1 / 1.42, 9);
    expect(r.ztrataW!).toBeCloseTo((10 * 20) / 1.42, 6);
  });
  it("teplota vnitřního povrchu, rosný bod, tlaky par", () => {
    expect(r.teplotaPovrchuC).toBeCloseTo(20 - (20 * 0.13) / 1.42, 6);
    expect(r.rosnyBodC).toBeCloseTo(rb(20, 50), 6);
    expect(r.parVnitrniPa).toBeCloseTo(pws(20) * 0.5, 4);
    expect(r.parVenkovniPa).toBeCloseTo(pws(0) * 0.8, 4);
  });
  it("rozhraní: vrstev + 1, první na hloubce 0 s teplotou povrchu", () => {
    expect(r.rozhrani).toHaveLength(2);
    expect(r.rozhrani[0].hloubkaMm).toBe(0);
    expect(r.rozhrani[0].teplotaC).toBeCloseTo(r.teplotaPovrchuC, 9);
    expect(r.rozhrani[1].hloubkaMm).toBeCloseTo(50, 9);
    expect(r.rozhrani[1].teplotaC).toBeCloseTo(20 - (20 * 1.38) / 1.42, 6);
  });
  it("směr toku mění vnitřní odpor: strop 0,10, podlaha 0,17", () => {
    expect(ok(K({ smer: "strop" })).odporCelkem).toBeCloseTo(0.1 + 1.25 + 0.04, 9);
    expect(ok(K({ smer: "podlaha" })).odporCelkem).toBeCloseTo(0.17 + 1.25 + 0.04, 9);
  });
  it("bez plochy ztráta null; více vrstev sčítá odpory", () => {
    expect(ok(K()).ztrataW).toBeNull();
    const d = ok(K({ skladba: [vrstva({ tloustkaMm: 10, lambda: 0.2 }), vrstva({ tloustkaMm: 40, lambda: 0.04 }), vrstva({ tloustkaMm: 1, lambda: 50 })] }));
    expect(d.odporSkladby).toBeCloseTo(0.05 + 1 + 0.02 / 1000, 6);
    expect(d.rozhrani).toHaveLength(4);
  });
  it("plech tepelně nic nemění (nulový odpor)", () => {
    const a = ok(K({ plech: false }));
    const b = ok(K({ plech: true }));
    expect(b.odporSkladby).toBeCloseTo(a.odporSkladby, 12);
    expect(b.u).toBeCloseTo(a.u, 12);
    expect(ok(K({ plech: undefined })).kondenzatZaObdobiKgM2).toBeCloseTo(b.kondenzatZaObdobiKgM2, 9);
  });
});

describe("kondenzace: Glaser a kontroly", () => {
  it("skladba bez plechu, otevřená ven: BEZ_KONDENZACE ok, žádný blok ani varování", () => {
    const r = ok(K());
    expect(r.kondenzace).toEqual([]);
    expect(r.kondenzatZaObdobiKgM2).toBe(0);
    expect(r.polozky.find((p) => p.kod === "BEZ_KONDENZACE")!.druh).toBe("ok");
    expect(r.souhrn.blok).toBe(0);
    expect(r.souhrn.varovani).toBe(0);
    // rosný bod 9,27 °C leží uvnitř vrstvy (povrch 18,17 °C, vnější líc 0,56 °C): jen info, ne varování
    expect(r.hloubkaRosnehoBoduMm!).toBeCloseTo(((20 - (20 * 0.13) / 1.42 - rb(20, 50)) * 0.04 * 1000) / (20 / 1.42), 4);
  });
  it("PROUDENI je info vždy", () => {
    for (const v of [K(), K({ plech: true }), K({ venkovniC: -20 })]) expect(ok(v).polozky.find((p) => p.kod === "PROUDENI")!.druh).toBe("info");
  });
  it("izolace s plechem, 20 °C / 60 % uvnitř, −10 °C / 80 % venku: kondenzace u plechu, varování, rosný bod ve vrstvě", () => {
    // RT = 0,13 + 0,75 + 0,04 = 0,92; q = 30/0,92; θsi = 20 − q·0,13; teplota klesne na rosný bod po d = (θsi − Td) · λ / q
    const v = K({ vlhkostProc: 60, venkovniC: -10, skladba: [vrstva({ tloustkaMm: 30 })], plech: true });
    const r = ok(v);
    expect(r.kondenzace.length).toBeGreaterThan(0);
    expect(r.kondenzace.every((x) => x.gNaM2Den > 0)).toBe(true);
    expect(r.kondenzatZaObdobiKgM2).toBeGreaterThan(0.5);
    const g = r.kondenzace.reduce((s, x) => s + x.gNaM2Den, 0);
    expect(r.kondenzatZaObdobiKgM2).toBeCloseTo((g * 90) / 1000, 6);
    const k = r.polozky.find((p) => p.kod === "KONDENZACE_NAD_MERITKEM")!;
    expect(k.druh).toBe("varovani");
    expect(k.hodnoty!.dni).toBe(90);
    expect(k.hodnoty!.meritko).toBe(0.5);
    expect(r.polozky.map((p) => p.kod)).not.toContain("BEZ_KONDENZACE");
    const q = 30 / 0.92;
    const thetaSi = 20 - q * 0.13;
    const td = rb(20, 60);
    expect(r.rosnyBodC).toBeCloseTo(td, 6);
    expect(r.hloubkaRosnehoBoduMm!).toBeCloseTo(((thetaSi - td) * 0.04 * 1000) / q, 2);
    expect(r.polozky.find((p) => p.kod === "ROSNY_BOD_VE_STENE")!.druh).toBe("info");
    expect(r.zonaPodRosnymBodemMm).not.toBeNull();
    expect(r.zonaPodRosnymBodemMm!.od).toBeCloseTo(r.hloubkaRosnehoBoduMm!, 6);
  });
  it("Glaser: měřítko 0,5 kg/m² a 90 dní; kontroly řazeny blok, varování, ok, info", () => {
    const r = ok(K({ vlhkostProc: 60, venkovniC: -10, skladba: [vrstva({ tloustkaMm: 30 })], plech: true }));
    const poradi = { blok: 0, varovani: 1, ok: 2, info: 3 } as const;
    const d = r.polozky.map((p) => poradi[p.druh]);
    expect([...d].sort((a, b) => a - b)).toEqual(d);
    for (const druh of ["blok", "varovani", "ok", "info"] as const) expect(r.souhrn[druh]).toBe(r.polozky.filter((p) => p.druh === druh).length);
  });
  it("tenký plech s nízkým odporem: vnitřní povrch pod rosným bodem → POVRCH_ROSI blok jako první", () => {
    const r = ok(K({ vlhkostProc: 70, venkovniC: -20, skladba: [vrstva({ tloustkaMm: 1, lambda: 50, mu: 1e6 })] }));
    expect(r.teplotaPovrchuC).toBeLessThan(r.rosnyBodC);
    expect(r.polozky[0].kod).toBe("POVRCH_ROSI");
    expect(r.polozky[0].druh).toBe("blok");
    expect(r.polozky[0].hodnoty!.povrch).toBeCloseTo(r.teplotaPovrchuC, 6);
    expect(r.polozky[0].hodnoty!.rosnyBod).toBeCloseTo(r.rosnyBodC, 6);
    expect(r.souhrn.blok).toBe(1);
    expect(r.vlhkostUPovrchuProc).toBeGreaterThanOrEqual(100 - 1e-6);
  });
  it("teplota venku = uvnitř a stejná vlhkost: tok nulový, žádná kondenzace, bez NaN", () => {
    const r = ok(K({ venkovniC: 20, venkovniVlhkostProc: 50, plochaM2: 5, plech: true }));
    expect(r.ztrataW).toBeCloseTo(0, 9);
    expect(r.teplotaPovrchuC).toBeCloseTo(20, 9);
    expect(r.kondenzace).toEqual([]);
    expect(r.kondenzatZaObdobiKgM2).toBe(0);
    expect(r.hloubkaRosnehoBoduMm).toBeNull();
    expect(r.polozky.map((p) => p.kod)).toContain("BEZ_KONDENZACE");
    finite(r);
  });
  it("venku vlhčeji a tepleji než uvnitř: pára jde dovnitř, nepadá, bez NaN", () => {
    const r = ok(K({ vnitrniC: 15, vlhkostProc: 30, venkovniC: 30, venkovniVlhkostProc: 90, plech: false }));
    finite(r);
    expect(r.parVenkovniPa).toBeGreaterThan(r.parVnitrniPa);
    expect(r.ztrataW === null || Number.isFinite(r.ztrataW)).toBe(true);
  });
  it("sdM má přednost před μ a sdM 10 = mu 1 000 při 10 mm", () => {
    const a = ok(K({ vlhkostProc: 60, venkovniC: -10, skladba: [vrstva({ tloustkaMm: 10, mu: 100000 })] }));
    const b = ok(K({ vlhkostProc: 60, venkovniC: -10, skladba: [vrstva({ tloustkaMm: 10, mu: 1, sdM: 1000 })] }));
    expect(b.kondenzatZaObdobiKgM2).toBeCloseTo(a.kondenzatZaObdobiKgM2, 9);
    const c = ok(K({ vlhkostProc: 60, venkovniC: -10, skladba: [vrstva({ tloustkaMm: 10, mu: 100000, sdM: 0 })] }));
    expect(c.rozhrani[1].sdOdVnitrkuM).toBeCloseTo(0, 9);
    expect(a.rozhrani[1].sdOdVnitrkuM).toBeCloseTo(1000, 6);
  });
  it("sd rozhraní roste jako Σ μ·d (K-IZOL-0012)", () => {
    const r = ok(K({ skladba: [vrstva({ tloustkaMm: 10, mu: 5 }), vrstva({ tloustkaMm: 20, mu: 50 })] }));
    expect(r.rozhrani[1].sdOdVnitrkuM).toBeCloseTo(0.05, 9);
    expect(r.rozhrani[2].sdOdVnitrkuM).toBeCloseTo(0.05 + 1, 9);
  });
  it("vrstva s nulovou tloušťkou je chyba, nejtenčí 0,01 mm projde", () => {
    chyba(K({ skladba: [vrstva({ tloustkaMm: 0 })] }));
    ok(K({ skladba: [vrstva({ tloustkaMm: 0.01 })] }));
  });
  it("vrstva bez μ i bez sdM je chyba (doc: „mu nebo sdM“, bez výchozí hodnoty)", () => {
    chyba(K({ skladba: [vrstva({ mu: undefined })] }));
  });
  it("hrubé vstupy: hranice a nesmysly", () => {
    ok(K({ vnitrniC: -10, venkovniC: -40 }));
    ok(K({ vnitrniC: 40, venkovniC: 40, vlhkostProc: 100, venkovniVlhkostProc: 100 }));
    ok(K({ vlhkostProc: 1 }));
    ok(K({ plochaM2: 0 }));
    ok(K({ plochaM2: 100 }));
    ok(K({ skladba: Array.from({ length: 10 }, (_, i) => vrstva({ id: `v${i}` })) }));
    ok(K({ skladba: [vrstva({ tloustkaMm: 500, lambda: 400, mu: 1e7 })] }));
    ok(K({ skladba: [vrstva({ sdM: 1e5, mu: undefined })] }));
    for (const z of [
      { vnitrniC: -10.1 },
      { vnitrniC: 40.1 },
      { vnitrniC: NaN },
      { venkovniC: -40.1 },
      { venkovniC: 41 },
      { vlhkostProc: 0 },
      { vlhkostProc: 101 },
      { vlhkostProc: NaN },
      { venkovniVlhkostProc: 0 },
      { venkovniVlhkostProc: 101 },
      { skladba: [] },
      { skladba: undefined },
      { skladba: Array.from({ length: 11 }, (_, i) => vrstva({ id: `v${i}` })) },
      { skladba: [vrstva({ tloustkaMm: 501 })] },
      { skladba: [vrstva({ tloustkaMm: -5 })] },
      { skladba: [vrstva({ tloustkaMm: NaN })] },
      { skladba: [vrstva({ lambda: 0 })] },
      { skladba: [vrstva({ lambda: 0.009 })] },
      { skladba: [vrstva({ lambda: 401 })] },
      { skladba: [vrstva({ mu: 0.5 })] },
      { skladba: [vrstva({ mu: 1e7 + 1 })] },
      { skladba: [vrstva({ sdM: -1 })] },
      { skladba: [vrstva({ sdM: 1e5 + 1 })] },
      { smer: "bok" },
      { smer: undefined },
      { plochaM2: -1 },
      { plochaM2: 100.1 },
    ])
      chyba(K(z));
    chyba(null);
    chyba({});
  });
});

type VstupV = Parameters<typeof vlhkostVozu>[0];
// 2 osoby: 8 h spánku + 4 h činnosti = 2 · (8·40 + 4·90) = 1 360 g; vaření 60 min × 1 500 g/h = 1 500 g;
// plyn 2 kW × 1 h × 0,13 kg/kWh = 260 g; sprcha 10 min × 2 600 g/h = 433,33 g; bez sušení → 3 553,33 g/den, 148,06 g/h.
const Vv = (z: Record<string, unknown> = {}): VstupV =>
  ({
    osoby: 2,
    spankuHodin: 8,
    aktivnichHodin: 4,
    vareniMinut: 60,
    varicPlynKw: 2,
    sprchaMinut: 10,
    suseni: "ne",
    suseniHodin: 0,
    vnitrniC: 20,
    venkovniC: 5,
    venkovniVlhkostProc: 80,
    cilovaVlhkostProc: 60,
    ...z,
  }) as VstupV;
function okV(v: VstupV) {
  const r = vlhkostVozu(v);
  if (r.stav !== "ok") throw new Error(`čekal jsem ok, dostal chybu v poli ${(r as { pole?: string }).pole}`);
  return r;
}
function chybaV(v: unknown) {
  const r = vlhkostVozu(v as VstupV) as { stav: string; hlasky?: string[]; pole?: string };
  expect(r.stav).toBe("chyba");
  expect(r.hlasky).toEqual(["NEPLATNY_VSTUP"]);
  expect(typeof r.pole).toBe("string");
}

describe("vlhkostVozu: produkce a větrání (K-IZOL-0005 až 0010)", () => {
  const r = okV(Vv({ objemM3: 12 }));
  it("produkce po zdrojích a průměr za hodinu", () => {
    expect(r.produkce.osoby).toBeCloseTo(1360, 6);
    expect(r.produkce.vareni).toBeCloseTo(1500, 6);
    expect(r.produkce.spalovani).toBeCloseTo(260, 6);
    expect(r.produkce.sprcha).toBeCloseTo(433.333, 2);
    expect(r.produkce.suseni).toBe(0);
    expect(r.produkceDenG).toBeCloseTo(3553.333, 2);
    expect(r.prumerGH).toBeCloseTo(3553.333 / 24, 3);
  });
  it("absolutní vlhkost a potřebné větrání = g/h ÷ (A cíl − A venku)", () => {
    expect(r.absVenkuGM3).toBeCloseTo(absV(5, 80), 6);
    expect(r.absCilGM3).toBeCloseTo(absV(20, 60), 6);
    const potreba = 3553.333 / 24 / (absV(20, 60) - absV(5, 80));
    expect(r.potrebneVetraniM3h!).toBeCloseTo(potreba, 4);
    expect(r.ztrataVetranimW!).toBeCloseTo(0.34 * potreba * 15, 3);
    expect(r.potrebnychVymenH!).toBeCloseTo(potreba / 12, 4);
  });
  it("bez zadaného větrání: ustálená vlhkost null, žádné VETRANI_MALO / STACI, vždy BEZPECNOSTNI_VETRANI info, plyn → PLYN_SPALINY info", () => {
    expect(r.ustalenaVlhkostProc).toBeNull();
    const k = r.polozky.map((p) => p.kod);
    expect(k).not.toContain("VETRANI_MALO");
    expect(k).not.toContain("VETRANI_STACI");
    expect(r.polozky.find((p) => p.kod === "BEZPECNOSTNI_VETRANI")!.druh).toBe("info");
    expect(r.polozky.find((p) => p.kod === "PLYN_SPALINY")!.druh).toBe("info");
  });
  it("bez objemu výměny null; bez plynu žádné PLYN_SPALINY", () => {
    const b = okV(Vv({ varicPlynKw: 0 }));
    expect(b.potrebnychVymenH).toBeNull();
    expect(b.produkce.spalovani).toBe(0);
    expect(b.polozky.map((p) => p.kod)).not.toContain("PLYN_SPALINY");
    expect(b.polozky.map((p) => p.kod)).toContain("BEZPECNOSTNI_VETRANI");
  });
  it("sušení: mokré 500 g/h, odstředěné 200 g/h", () => {
    expect(okV(Vv({ suseni: "mokre", suseniHodin: 3 })).produkce.suseni).toBeCloseTo(1500, 6);
    expect(okV(Vv({ suseni: "odstredene", suseniHodin: 3 })).produkce.suseni).toBeCloseTo(600, 6);
  });
  it("zadané větrání: málo → varování, hodně → ok; ustálená vlhkost klesá s větráním", () => {
    const potreba = r.potrebneVetraniM3h!;
    const malo = okV(Vv({ vetraniM3h: potreba * 0.5 }));
    const moc = okV(Vv({ vetraniM3h: potreba * 2 }));
    expect(malo.polozky.find((p) => p.kod === "VETRANI_MALO")!.druh).toBe("varovani");
    expect(moc.polozky.find((p) => p.kod === "VETRANI_STACI")!.druh).toBe("ok");
    expect(malo.ustalenaVlhkostProc!).toBeGreaterThan(60);
    expect(moc.ustalenaVlhkostProc!).toBeLessThan(60);
    expect(moc.ustalenaVlhkostProc!).toBeGreaterThan(0);
    // větrání přesně na potřebu dává přesně cílovou vlhkost
    expect(okV(Vv({ vetraniM3h: potreba })).ustalenaVlhkostProc!).toBeCloseTo(60, 3);
    const poradi = { blok: 0, varovani: 1, ok: 2, info: 3 } as const;
    const d = malo.polozky.map((p) => poradi[p.druh]);
    expect([...d].sort((a, b) => a - b)).toEqual(d);
  });
  it("venku vlhčeji než cíl: větráním nejde, potřebné větrání i ztráta null, VENKU_VLHCEJI info", () => {
    const b = okV(Vv({ venkovniC: 20, venkovniVlhkostProc: 100 }));
    expect(b.potrebneVetraniM3h).toBeNull();
    expect(b.ztrataVetranimW).toBeNull();
    expect(b.polozky.find((p) => p.kod === "VENKU_VLHCEJI")!.druh).toBe("info");
    finite(b);
  });
  it("venku stejně vlhko jako cíl (rozdíl 0): bez dělení nulou", () => {
    const b = okV(Vv({ venkovniC: 20, venkovniVlhkostProc: 60 }));
    finite(b);
    expect(b.potrebneVetraniM3h).toBeNull();
  });
  it("teplota venku = uvnitř: ztráta větráním 0", () => {
    const b = okV(Vv({ venkovniC: 20, venkovniVlhkostProc: 10 }));
    expect(b.ztrataVetranimW!).toBeCloseTo(0, 9);
    finite(b);
  });
  it("nulová produkce (osoby bez činností): potřeba větrání 0, nepadá", () => {
    const b = okV(Vv({ spankuHodin: 0, aktivnichHodin: 0, vareniMinut: 0, varicPlynKw: 0, sprchaMinut: 0 }));
    expect(b.produkceDenG).toBe(0);
    expect(b.potrebneVetraniM3h!).toBeCloseTo(0, 9);
    finite(b);
  });
});

describe("vlhkostVozu: validace", () => {
  it("24 h spánku + 0 h činnosti ok; 24 h spánku + 1 h činnosti je chyba", () => {
    okV(Vv({ spankuHodin: 24, aktivnichHodin: 0 }));
    okV(Vv({ spankuHodin: 12, aktivnichHodin: 12 }));
    chybaV(Vv({ spankuHodin: 24, aktivnichHodin: 1 }));
    chybaV(Vv({ spankuHodin: 12, aktivnichHodin: 12.5 }));
  });
  it("cílová vlhkost 30–80", () => {
    okV(Vv({ cilovaVlhkostProc: 30 }));
    okV(Vv({ cilovaVlhkostProc: 80 }));
    chybaV(Vv({ cilovaVlhkostProc: 29.9 }));
    chybaV(Vv({ cilovaVlhkostProc: 80.1 }));
    chybaV(Vv({ cilovaVlhkostProc: NaN }));
  });
  it("záporné a nesmyslné vstupy", () => {
    for (const z of [
      { osoby: 0 },
      { osoby: -1 },
      { osoby: NaN },
      { osoby: "2" },
      { spankuHodin: -1 },
      { aktivnichHodin: -1 },
      { aktivnichHodin: NaN },
      { vareniMinut: -1 },
      { varicPlynKw: -1 },
      { sprchaMinut: -1 },
      { suseni: "ano" },
      { suseniHodin: -1 },
      { vnitrniC: NaN },
      { venkovniC: NaN },
      { venkovniVlhkostProc: 0 },
      { venkovniVlhkostProc: 101 },
      { vetraniM3h: -5 },
      { objemM3: 0 },
      { objemM3: -3 },
    ])
      chybaV(Vv(z));
    chybaV(null);
    chybaV({});
  });
});
