// Tester (vlna 2, 30. 11. 2026): hmotnostANapravy a rozlozeniNaNapravy podle docs/KALKULACKY_ALFA.md,
// kapitola Q + doplněk Q, a karet K-HMOT-0003 (ruční příklad), 0004, 0005, 0006. Psáno ze zadání, ne z kódu.
import { describe, expect, it } from "vitest";
import { hmotnostANapravy, rozlozeniNaNapravy } from "../src/index.ts";

type Vstup = Parameters<typeof hmotnostANapravy>[0];
const TP = { maxKg: 3500, rozvorMm: 3800 };
const zakl = (predniKg = 1300, zadniKg = 900) => ({ druh: "vazeni" as const, predniKg, zadniKg });
const V = (z: Record<string, unknown> = {}): Vstup =>
  ({ tp: { ...TP }, zaklad: zakl(), polozky: [], ...z }) as unknown as Vstup;

function ok(v: Vstup) {
  const r = hmotnostANapravy(v);
  if (r.stav !== "ok") throw new Error(`čekal jsem ok, dostal chybu v poli ${(r as { pole?: string }).pole}`);
  return r;
}
function chyba(v: unknown) {
  const r = hmotnostANapravy(v as Vstup) as { stav: string; hlasky?: string[]; pole?: string };
  expect(r.stav).toBe("chyba");
  expect(r.hlasky).toEqual(["NEPLATNY_VSTUP"]);
  expect(typeof r.pole).toBe("string");
}
const kody = (v: Vstup) => ok(v).kontroly.map((k) => k.kod);

describe("karta K-HMOT-0003: ruční příklad", () => {
  const r = ok(
    V({
      polozky: [
        { id: "voda", hmotnostKg: 100, polohaMm: 3000 },
        { id: "bat", hmotnostKg: 50, polohaMm: 2000 },
        { id: "nafta", hmotnostKg: 40, polohaMm: 4500 },
      ],
    }),
  );
  it("celek 2 390, zadní 1 052,6, přední 1 337,4, podíl 56,0 %", () => {
    expect(r.celkemKg).toBeCloseTo(2390, 6);
    expect(r.zadniKg!).toBeCloseTo(1052.63, 1);
    expect(r.predniKg!).toBeCloseTo(1337.37, 1);
    expect(r.podilPredniProc!).toBeCloseTo(55.96, 1);
    expect(r.pridanoKg).toBeCloseTo(190, 6);
    expect(r.pridanoZadniKg).toBeCloseTo(152.63, 1);
  });
  it("rezervy podle TP (maxKg 3 500), bez mezí náprav null", () => {
    expect(r.rezervaKg).toBeCloseTo(1110, 6);
    expect(r.rezervaPredniKg).toBeNull();
    expect(r.rezervaZadniKg).toBeNull();
  });
  it("nafta za zadní nápravou: přední podíl záporný, ZA_NAPRAVOU info s počtem 1", () => {
    const p = r.polozky.find((x) => x.id === "nafta")!;
    expect(p.predniKg).toBeCloseTo(40 - (40 * 4500) / 3800, 6);
    expect(p.predniKg).toBeLessThan(0);
    const k = r.kontroly.find((x) => x.kod === "ZA_NAPRAVOU")!;
    expect(k.druh).toBe("info");
    expect(k.hodnoty!.pocet).toBe(1);
    expect(r.kontroly.map((x) => x.kod)).toContain("V_MEZICH");
  });
});

describe("rozlozeniNaNapravy", () => {
  it("momentová rovnováha, součet zachován", () => {
    const d = rozlozeniNaNapravy(100, 3000, 3800);
    expect(d.zadniKg).toBeCloseTo(78.947, 2);
    expect(d.predniKg + d.zadniKg).toBeCloseTo(100, 9);
  });
  it("přesně nad přední nápravou: vše na přední", () => {
    expect(rozlozeniNaNapravy(80, 0, 3800)).toEqual({ predniKg: 80, zadniKg: 0 });
  });
  it("přesně nad zadní nápravou: vše na zadní, přední 0", () => {
    const d = rozlozeniNaNapravy(80, 3800, 3800);
    expect(d.zadniKg).toBeCloseTo(80, 9);
    expect(Math.abs(d.predniKg)).toBeLessThan(1e-9);
  });
  it("před přední nápravou je zadní záporná", () => {
    expect(rozlozeniNaNapravy(50, -380, 3800).zadniKg).toBeCloseTo(-5, 9);
  });
});

describe("kontroly: hranice a řazení", () => {
  it("položka přesně nad zadní nápravou NENÍ ZA_NAPRAVOU, o 1 mm za ní ano", () => {
    expect(kody(V({ polozky: [{ id: "a", hmotnostKg: 100, polohaMm: 3800 }] }))).not.toContain("ZA_NAPRAVOU");
    expect(kody(V({ polozky: [{ id: "a", hmotnostKg: 100, polohaMm: 3801 }] }))).toContain("ZA_NAPRAVOU");
  });
  it("položka přesně nad přední nápravou: přidá se jen na přední", () => {
    const r = ok(V({ polozky: [{ id: "a", hmotnostKg: 100, polohaMm: 0 }] }));
    expect(r.pridanoPredniKg).toBeCloseTo(100, 9);
    expect(r.pridanoZadniKg).toBeCloseTo(0, 9);
    expect(r.predniKg!).toBeCloseTo(1400, 9);
  });
  it("celek přesně roven maxKg není blok, o kilo víc je CELKEM_NAD", () => {
    expect(kody(V({ polozky: [{ id: "a", hmotnostKg: 1300, polohaMm: 1900 }] }))).not.toContain("CELKEM_NAD");
    const r = ok(V({ polozky: [{ id: "a", hmotnostKg: 1301, polohaMm: 1900 }] }));
    const b = r.kontroly.find((k) => k.kod === "CELKEM_NAD")!;
    expect(b.druh).toBe("blok");
    expect(b.hodnoty!.nad).toBeCloseTo(1, 6);
    expect(r.kontroly.map((k) => k.kod)).not.toContain("V_MEZICH");
  });
  it("NAD_3500: 3 500 kg ne, nad ní ano (maxKg i celek)", () => {
    expect(kody(V())).not.toContain("NAD_3500");
    expect(kody(V({ tp: { maxKg: 3501, rozvorMm: 3800 } }))).toContain("NAD_3500");
    expect(kody(V({ zaklad: zakl(2000, 1000), polozky: [{ id: "a", hmotnostKg: 500, polohaMm: 1900 }] }))).not.toContain("NAD_3500"); // celek 3 500
    expect(kody(V({ zaklad: zakl(2000, 1000), polozky: [{ id: "a", hmotnostKg: 501, polohaMm: 1900 }] }))).toContain("NAD_3500"); // celek 3 501
    expect(kody(V({ tp: { maxKg: 5000, rozvorMm: 3800 }, zaklad: zakl(1500, 1500) }))).toContain("NAD_3500"); // maxKg z TP nad 3 500
  });
  it("PREDNI_NAD / ZADNI_NAD: rovnost projde, nad mezí blok", () => {
    const tp = { maxKg: 3500, maxPredniKg: 1300, maxZadniKg: 900, rozvorMm: 3800 };
    const r0 = ok(V({ tp }));
    expect(r0.rezervaPredniKg).toBeCloseTo(0, 9);
    expect(r0.rezervaZadniKg).toBeCloseTo(0, 9);
    expect(r0.kontroly.map((k) => k.kod)).toEqual(expect.not.arrayContaining(["PREDNI_NAD", "ZADNI_NAD"]));
    const r1 = ok(V({ tp, polozky: [{ id: "a", hmotnostKg: 10, polohaMm: 0 }] }));
    const p = r1.kontroly.find((k) => k.kod === "PREDNI_NAD")!;
    expect(p.druh).toBe("blok");
    expect(p.hodnoty!.nad).toBeCloseTo(10, 6);
    const r2 = ok(V({ tp, polozky: [{ id: "a", hmotnostKg: 10, polohaMm: 3800 }] }));
    expect(r2.kontroly.find((k) => k.kod === "ZADNI_NAD")!.druh).toBe("blok");
    expect(r2.rezervaZadniKg!).toBeCloseTo(-10, 6);
  });
  it("PREDNI_MALO (K-HMOT-0004): 1 250 / 3 300 = 37,9 % < 40 % varování; 40 % přesně ne", () => {
    const r = ok(V({ zaklad: zakl(1250, 2050), minPredniProc: 40 }));
    expect(r.podilPredniProc!).toBeCloseTo(37.88, 1);
    const k = r.kontroly.find((x) => x.kod === "PREDNI_MALO")!;
    expect(k.druh).toBe("varovani");
    expect(k.hodnoty!.min).toBe(40);
    expect(kody(V({ zaklad: zakl(1320, 1980), minPredniProc: 40 }))).not.toContain("PREDNI_MALO");
    expect(kody(V({ zaklad: zakl(1250, 2050) }))).not.toContain("PREDNI_MALO");
  });
  it("řazení blok, varování, ok, info a souhrn odpovídá", () => {
    const r = ok(
      V({
        tp: { maxKg: 3500, maxPredniKg: 1300, rozvorMm: 3800 },
        zaklad: zakl(1250, 2050),
        minPredniProc: 40,
        polozky: [
          { id: "a", hmotnostKg: 50, polohaMm: 4200 },
          { id: "b", hmotnostKg: 1000, polohaMm: 0 },
        ],
      }),
    );
    const poradi = { blok: 0, varovani: 1, ok: 2, info: 3 } as const;
    const druhy = r.kontroly.map((k) => poradi[k.druh]);
    expect([...druhy].sort((a, b) => a - b)).toEqual(druhy);
    expect(druhy).toContain(0);
    expect(druhy).toContain(3);
    for (const d of ["blok", "varovani", "ok", "info"] as const) {
      expect(r.souhrn[d]).toBe(r.kontroly.filter((k) => k.druh === d).length);
    }
  });
  it("odhad: nápravy null, ODHAD + NAPRAVY_NEZNAME info s řidičem 75 kg, CELKEM_OK ok", () => {
    const r = ok(
      V({
        tp: { maxKg: 3500, maxPredniKg: 1800, maxZadniKg: 2000, rozvorMm: 3800 },
        zaklad: { druh: "odhad", celkemKg: 2500 },
        polozky: [{ id: "a", hmotnostKg: 100, polohaMm: 1000 }],
      }),
    );
    expect(r.celkemKg).toBe(2600);
    expect(r.predniKg).toBeNull();
    expect(r.zadniKg).toBeNull();
    expect(r.podilPredniProc).toBeNull();
    const k = r.kontroly;
    expect(k.find((x) => x.kod === "ODHAD")!.druh).toBe("info");
    expect(k.find((x) => x.kod === "ODHAD")!.hodnoty!.ridic).toBe(75);
    expect(k.find((x) => x.kod === "NAPRAVY_NEZNAME")!.druh).toBe("info");
    expect(k.find((x) => x.kod === "CELKEM_OK")!.druh).toBe("ok");
    expect(k.map((x) => x.kod)).not.toContain("V_MEZICH");
  });
});

describe("položky: ks, litry, doplněk Q", () => {
  it("ks násobí hmotnost", () => {
    const r = ok(V({ polozky: [{ id: "a", hmotnostKg: 10, ks: 5, polohaMm: 1900 }] }));
    expect(r.pridanoKg).toBe(50);
    expect(r.polozky[0].celkemKg).toBe(50);
    expect(r.polozky[0].predniKg + r.polozky[0].zadniKg).toBeCloseTo(50, 9);
  });
  it("litry: voda 1 kg/l, nafta 0,845 kg/l (doc: horní mez K-HMOT-0005)", () => {
    expect(ok(V({ polozky: [{ id: "v", litru: 100, latka: "voda", polohaMm: 1900 }] })).pridanoKg).toBeCloseTo(100, 9);
    expect(ok(V({ polozky: [{ id: "n", litru: 100, latka: "nafta", polohaMm: 1900 }] })).pridanoKg).toBeCloseTo(84.5, 9);
  });
  it("litry × ks", () => {
    expect(ok(V({ polozky: [{ id: "v", litru: 10, latka: "voda", ks: 3, polohaMm: 1900 }] })).pridanoKg).toBeCloseTo(30, 9);
  });
  it("hmotnostKg i litru zároveň = chyba; ani jedno = chyba; litry bez/s cizí látkou = chyba", () => {
    chyba(V({ polozky: [{ id: "x", hmotnostKg: 10, litru: 10, latka: "voda", polohaMm: 0 }] }));
    chyba(V({ polozky: [{ id: "x", polohaMm: 0 }] }));
    chyba(V({ polozky: [{ id: "x", litru: 10, polohaMm: 0 }] }));
    chyba(V({ polozky: [{ id: "x", litru: 10, latka: "benzin", polohaMm: 0 }] }));
    chyba(V({ polozky: [{ id: "x", litru: 1001, latka: "voda", polohaMm: 0 }] }));
    chyba(V({ polozky: [{ id: "x", litru: -1, latka: "voda", polohaMm: 0 }] }));
  });
  it("vazeniPredniCelkem: zadní = celkem − přední", () => {
    const r = ok(V({ zaklad: { druh: "vazeniPredniCelkem", predniKg: 1300, celkemKg: 2200 } }));
    expect(r.celkemKg).toBe(2200);
    expect(r.predniKg).toBe(1300);
    expect(r.zadniKg).toBe(900);
  });
  it("vazeniPredniCelkem: zadní < 200 a přední > celek jsou chyby, zadní přesně 200 projde", () => {
    chyba(V({ zaklad: { druh: "vazeniPredniCelkem", predniKg: 2100, celkemKg: 2200 } }));
    chyba(V({ zaklad: { druh: "vazeniPredniCelkem", predniKg: 2300, celkemKg: 2200 } }));
    expect(ok(V({ zaklad: { druh: "vazeniPredniCelkem", predniKg: 2000, celkemKg: 2200 } })).zadniKg).toBe(200);
  });
});

describe("validace", () => {
  it("prázdné položky jsou v pořádku, základ se jen vrátí", () => {
    const r = ok(V());
    expect(r.celkemKg).toBe(2200);
    expect(r.pridanoKg).toBe(0);
    expect(r.polozky).toEqual([]);
  });
  it("100 položek ok, 101 chyba", () => {
    const p = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, hmotnostKg: 1, polohaMm: 1000 }));
    expect(ok(V({ polozky: p(100) })).pridanoKg).toBe(100);
    chyba(V({ polozky: p(101) }));
  });
  it("tp: hranice maxKg 1000–7500, rozvor 1800–5500, meze náprav 300–5000", () => {
    ok(V({ tp: { maxKg: 1000, rozvorMm: 1800 }, zaklad: zakl(300, 300) }));
    ok(V({ tp: { maxKg: 7500, rozvorMm: 5500 } }));
    for (const tp of [
      { maxKg: 999, rozvorMm: 3800 },
      { maxKg: 7501, rozvorMm: 3800 },
      { maxKg: 3500, rozvorMm: 1799 },
      { maxKg: 3500, rozvorMm: 5501 },
      { maxKg: NaN, rozvorMm: 3800 },
      { maxKg: 3500, rozvorMm: Infinity },
      { maxKg: "3500", rozvorMm: 3800 },
      { rozvorMm: 3800 },
      { maxKg: 3500 },
      { maxKg: 3500, rozvorMm: 3800, maxPredniKg: 299 },
      { maxKg: 3500, rozvorMm: 3800, maxZadniKg: 5001 },
    ])
      chyba(V({ tp }));
  });
  it("základ: hranice 200–5000 a 500–7500, chybějící pole, neznámý druh", () => {
    ok(V({ zaklad: zakl(200, 200) }));
    ok(V({ tp: { maxKg: 7500, rozvorMm: 3800 }, zaklad: zakl(5000, 2500) }));
    chyba(V({ zaklad: zakl(199, 900) }));
    chyba(V({ zaklad: zakl(1300, 5001) }));
    chyba(V({ zaklad: { druh: "vazeni", predniKg: 1300 } }));
    chyba(V({ zaklad: { druh: "odhad", celkemKg: 499 } }));
    chyba(V({ zaklad: { druh: "odhad", celkemKg: 7501 } }));
    chyba(V({ zaklad: { druh: "odhad", celkemKg: NaN } }));
    chyba(V({ zaklad: { druh: "neco" } }));
    ok(V({ zaklad: { druh: "odhad", celkemKg: 500 } }));
  });
  it("položka: hmotnost, ks, poloha", () => {
    const P = (z: Record<string, unknown>) => V({ polozky: [{ id: "a", hmotnostKg: 10, polohaMm: 1000, ...z }] });
    ok(P({ hmotnostKg: 0 }));
    ok(P({ hmotnostKg: 3000 }));
    ok(P({ ks: 1 }));
    ok(P({ ks: 50 }));
    ok(P({ polohaMm: -1500 }));
    ok(P({ polohaMm: 3800 + 3500 }));
    for (const z of [
      { hmotnostKg: -1 },
      { hmotnostKg: 3001 },
      { hmotnostKg: NaN },
      { hmotnostKg: "10" },
      { ks: 0 },
      { ks: 51 },
      { ks: 1.5 },
      { ks: -2 },
      { polohaMm: -1501 },
      { polohaMm: 3800 + 3501 },
      { polohaMm: NaN },
      { polohaMm: undefined },
    ])
      chyba(P(z));
  });
  it("polozky chybí / nejsou pole, vstup null, minPredniProc mimo 0–60", () => {
    chyba(V({ polozky: undefined }));
    chyba(V({ polozky: "nic" }));
    chyba(null);
    chyba(undefined);
    chyba({});
    ok(V({ minPredniProc: 0 }));
    ok(V({ minPredniProc: 60 }));
    chyba(V({ minPredniProc: 61 }));
    chyba(V({ minPredniProc: -1 }));
    chyba(V({ minPredniProc: NaN }));
  });
  it("výsledek nemá NaN ani Infinity", () => {
    const r = ok(V({ polozky: [{ id: "a", hmotnostKg: 0, polohaMm: 0 }] }));
    const hlidej = (x: unknown) => {
      if (typeof x === "number") expect(Number.isFinite(x)).toBe(true);
      else if (x && typeof x === "object") Object.values(x).forEach(hlidej);
    };
    hlidej(r);
  });
});
