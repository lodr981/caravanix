// Rozpis dvou kritérií průřezu (vlna 1, napsal hlavní vlákno): musí sedět s navrhVodice na celé mřížce vstupů.
import { describe, expect, it } from "vitest";
import { kriteriaPrurezu, navrhVodice, type VstupVodice } from "../src/index.ts";

describe("kriteriaPrurezu", () => {
  it("výsledný průřez je větší z obou kritérií a shoduje se s navrhVodice", () => {
    let pocet = 0;
    for (const napeti of [12, 24] as const)
      for (const hodnota of [5, 60, 300, 800, 1500, 2000])
        for (const delka of [0.3, 1, 3, 8, 20])
          for (const ubytekProc of [3, 5, 10] as const)
            for (const zpetny of [1, 2] as const)
              for (const prostredi of ["n", "h"] as const) {
                const vstup: VstupVodice = { napeti, rezim: "P", hodnota, delka, ubytekProc, zpetny, prostredi };
                const v = navrhVodice(vstup);
                const k = kriteriaPrurezu(vstup);
                expect(k.stav).toBe(v.stav);
                if (k.stav !== "ok" || v.stav !== "ok") continue;
                pocet++;
                expect(k.prurez).toBe(v.prurez);
                expect(Math.max(k.prurezUbytek, k.prurezOteplen)).toBe(v.prurez);
                expect(k.rozhodlo).toBe(v.rozhodlo);
                expect(k.pojistka).toBe(v.pojistka);
                expect(k.maxPojistkaOteplen).toBeGreaterThanOrEqual(k.pojistka);
                expect(k.ubytekNaUbytekProc).toBeLessThanOrEqual(ubytekProc + 1e-9);
                expect(k.plochaUbytek).toBeLessThanOrEqual(k.prurezUbytek);
                expect(k.shoda).toBe(k.prurezUbytek === k.prurezOteplen);
                if (k.prurez === k.prurezUbytek) expect(k.ubytekNaUbytekProc).toBeCloseTo(v.ubytekProc, 9);
              }
    expect(pocet).toBeGreaterThan(300);
  });

  it("příklad: zásuvka 60 W, 3 m, ve svazku – rozhodl úbytek (2,5 mm²), oteplení by stačilo 0,5 mm²", () => {
    const k = kriteriaPrurezu({ napeti: 12, rezim: "P", hodnota: 60, delka: 3, ubytekProc: 3, zpetny: 2, prostredi: "h" });
    expect(k).toMatchObject({ stav: "ok", prurezUbytek: 2.5, prurezOteplen: 0.5, prurez: 2.5, rozhodlo: "ubytek", pojistka: 7.5 });
  });

  it("chyba vstupu i hlavní vedení stejně jako navrhVodice", () => {
    expect(kriteriaPrurezu({ napeti: 12, rezim: "P", hodnota: 0, delka: 1, ubytekProc: 3, zpetny: 2, prostredi: "n" })).toEqual({ stav: "chyba", hlasky: ["NEPLATNY_VSTUP"] });
    const h = kriteriaPrurezu({ napeti: 12, rezim: "I", hodnota: 250, delka: 1, ubytekProc: 3, zpetny: 2, prostredi: "n" });
    expect(h.stav).toBe("chyba");
    if (h.stav === "chyba") expect(h.hlasky).toEqual(["HLAVNI_VEDENI"]);
  });
});
