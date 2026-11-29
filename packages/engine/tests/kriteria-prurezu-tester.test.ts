// Testy rozpisu dvou kritérií průřezu `kriteriaPrurezu` (tester, 29. 11. 2026).
//
// Specifikace: docs/KALKULACKA_PRUREZU.md, oddíl „Dvě kritéria vedle sebe (vlna 1, Radek 29. 11. 2026)“,
// výpočet v1.1 (docs/reset/KALKULACKA_V1_1.md, „Čtyři změny proti v1“) a nezávislá reference
// tests/golden-v11/reference-v11.ts (skript docs/reference/kalkulacka-prurezu-v1.html se čtyřmi změnami v1.1).
//
// Obě kritéria jsou v referenci vidět přímo (calc(), řádek s iDrop a iFuse): iFuse = první průřez z MM, jehož
// maxFuse snese pojistku (oteplení), iDrop = první průřez z MM ≥ potřebné ploše Areq (úbytek). Test je počítá
// funkcemi a tabulkami reference (MM, FUSES bez 300 A, maxFuse) a ručně na příkladech.
// Kód enginu jsem nečetl kromě typů rozhraní (KriteriaPrurezuOk).

import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { kriteriaPrurezu, navrhVodice, type VstupVodice } from "../src/index.ts";
import { referenceV11 as ref } from "./golden-v11/reference-v11.ts";
import { kombinace, mrizka, neplatne, vse } from "./golden-v11/grid-v11.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const kp = (v: unknown): Any => (kriteriaPrurezu as (x: unknown) => Any)(v);
const nv = (v: unknown): Any => (navrhVodice as (x: unknown) => Any)(v);

/** Řada průřezů a max. pojistky spočítané ručně: min(AMP × k, CAPN/CAPH) → nejbližší nižší z FUSES bez 300 A. */
const MM = [0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120];
const MAX_N = [7.5, 10, 15, 15, 20, 30, 40, 60, 80, 100, 125, 150, 200, 250, 250];
const MAX_H = [7.5, 10, 10, 15, 20, 25, 35, 50, 60, 80, 100, 125, 150, 200, 225];
const RHO_N = 0.0175;
const RHO_H = 0.0216;

const refMM = vm.runInContext("MM", ref.ctx) as number[];

/**
 * Kritéria podle reference: řádky calc() z reference v1.1 (stejné pořadí operací), funkce maxFuse, MM a FUSES
 * z jejího kontextu. Jediné doplnění: číselné hodnoty kritérií, které reference jen porovná (iDrop, iFuse).
 */
const kriteriaRef = vm.runInContext(
  `(function(U,mode,vIn,LIn,drop,ret,env){
    const v=num(vIn), L=num(LIn);
    if(!(v>0)||!(L>0))return {stav:"chyba",kod:"NEPLATNY_VSTUP"};
    const I=mode==="P"?v/U:v;
    const hot=env==="h";
    const rho=hot?0.0216:0.0175, k=hot?0.7:1;
    const dU=U*drop/100;
    const Lc=L*ret;
    const Areq=rho*Lc*I/dU;
    const fuse=FUSES.find(f=>f>=I*1.25);
    if(!fuse)return {stav:"chyba",kod:"HLAVNI_VEDENI",I};
    const ok=a=>a>=Areq && maxFuse(a,k)>=fuse;
    const idx=MM.findIndex(ok);
    if(idx<0)return {stav:"chyba",kod:"ANI_120_NESTACI"};
    const iDrop=MM.findIndex(m=>m>=Areq), iFuse=MM.findIndex(m=>maxFuse(m,k)>=fuse);
    return {stav:"ok",I,fuse,Areq,prurez:MM[idx],
      prurezUbytek:MM[iDrop],prurezOteplen:MM[iFuse],maxPojistkaOteplen:maxFuse(MM[iFuse],k),
      ubytekNaUbytekProc:rho*Lc*I/MM[iDrop]/U*100, ubytekNaOteplenProc:rho*Lc*I/MM[iFuse]/U*100,
      rozhodlo: iDrop>=iFuse?"ubytek":"oteplen", shoda: iDrop===iFuse};
  })`,
  ref.ctx,
) as (U: number, mode: string, v: unknown, L: unknown, drop: number, ret: number, env: string) => Any;

const krRef = (v: VstupVodice) => kriteriaRef(v.napeti, v.rezim, v.hodnota, v.delka, v.ubytekProc, v.zpetny, v.prostredi);

const relBlizko = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const popis = (v: VstupVodice) => `${v.napeti} V ${v.rezim}=${v.hodnota} L=${v.delka} ${v.ubytekProc} % zp${v.zpetny} ${v.prostredi}`;

const ZAKLAD: VstupVodice = { napeti: 12, rezim: "I", hodnota: 10, delka: 4, ubytekProc: 3, zpetny: 2, prostredi: "n" };
const z = (x: Partial<VstupVodice>): VstupVodice => ({ ...ZAKLAD, ...x });

// =============================================================================================
describe("kontrola testu: ruční tabulka maxFuse a pomocná reference", () => {
  it("ručně spočítané max. pojistky (samostatně / ve svazku) sedí s maxFuse reference v1.1 (bez 300 A)", () => {
    expect(refMM).toEqual(MM);
    const maxFuse = vm.runInContext("maxFuse", ref.ctx) as (a: number, k: number) => number;
    expect(MM.map((m) => maxFuse(m, 1))).toEqual(MAX_N);
    expect(MM.map((m) => maxFuse(m, 0.7))).toEqual(MAX_H);
  });

  it("pomocná reference kritérií dává stejný průřez, pojistku, rozhodlo i chyby jako celá reference (HTML)", () => {
    const chyby: string[] = [];
    let n = 0;
    for (const k of kombinace().filter((_, i) => i % 5 === 0))
      for (const v of mrizka(k)) {
        const a = ref.navrh(v);
        const b = krRef(v);
        n++;
        if (a.stav !== b.stav) chyby.push(`${popis(v)}: stav ${a.stav} × ${b.stav}`);
        else if (a.stav === "chyba") {
          if (a.hlasky[0] !== b.kod) chyby.push(`${popis(v)}: ${a.hlasky[0]} × ${b.kod}`);
        } else if (a.prurez !== b.prurez || a.pojistka !== b.fuse || a.rozhodlo !== b.rozhodlo)
          chyby.push(`${popis(v)}: ${a.prurez}/${a.pojistka}/${a.rozhodlo} × ${b.prurez}/${b.fuse}/${b.rozhodlo}`);
        if (chyby.length > 10) break;
      }
    expect(chyby).toEqual([]);
    expect(n).toBeGreaterThan(20_000);
  }, 120_000);
});

// =============================================================================================
describe("ruční příklady", () => {
  const PRIKLADY: [string, VstupVodice, Record<string, unknown>][] = [
    [
      "120 W, 12 V, 4 m, 3 %, vlastní mínus, samostatně: rozhodl úbytek",
      z({ rezim: "P", hodnota: 120 }),
      // I = 10 A; pojistka ≥ 12,5 → 15 A → 1 mm² (max 15 A); plocha = 0,0175 × 4 × 2 × 10 / 0,36 = 3,888… → 4 mm²
      {
        proud: 10,
        pojistka: 15,
        prurezOteplen: 1,
        maxPojistkaOteplen: 15,
        plochaUbytek: 1.4 / 0.36,
        prurezUbytek: 4,
        ubytekNaUbytekProc: (0.35 / 12) * 100,
        ubytekNaOteplenProc: (1.4 / 12) * 100,
        prurez: 4,
        rozhodlo: "ubytek",
        shoda: false,
      },
    ],
    [
      "50 A, 12 V, 0,5 m, 10 %: rozhodlo oteplení",
      z({ hodnota: 50, delka: 0.5, ubytekProc: 10 }),
      // pojistka ≥ 62,5 → 70 A → 16 mm² (80 A); plocha = 0,0175 × 0,5 × 2 × 50 / 1,2 = 0,729… → 0,75 mm²
      {
        proud: 50,
        pojistka: 70,
        prurezOteplen: 16,
        maxPojistkaOteplen: 80,
        plochaUbytek: 0.875 / 1.2,
        prurezUbytek: 0.75,
        ubytekNaUbytekProc: (0.875 / 0.75 / 12) * 100,
        ubytekNaOteplenProc: (0.875 / 16 / 12) * 100,
        prurez: 16,
        rozhodlo: "oteplen",
        shoda: false,
      },
    ],
    [
      "24 A, 1 m, 10 %, samostatně: 4 mm² podle oteplení, ρ 0,0175",
      z({ hodnota: 24, delka: 1, ubytekProc: 10 }),
      // pojistka 24 × 1,25 = 30 → 30 A (≥) → 4 mm² (30 A); plocha = 0,0175 × 2 × 24 / 1,2 = 0,7 → 0,75 mm²
      { pojistka: 30, prurezOteplen: 4, maxPojistkaOteplen: 30, plochaUbytek: 0.7, prurezUbytek: 0.75, prurez: 4, rozhodlo: "oteplen" },
    ],
    [
      "24 A, 1 m, 10 %, ve svazku: 6 mm² podle oteplení (max 35 A), ρ 0,0216",
      z({ hodnota: 24, delka: 1, ubytekProc: 10, prostredi: "h" }),
      // ve svazku 4 mm² snese jen 25 A → 6 mm² (35 A); plocha = 0,0216 × 2 × 24 / 1,2 = 0,864 → 1 mm²
      {
        pojistka: 30,
        prurezOteplen: 6,
        maxPojistkaOteplen: 35,
        plochaUbytek: 0.864,
        prurezUbytek: 1,
        ubytekNaUbytekProc: 8.64,
        prurez: 6,
        rozhodlo: "oteplen",
      },
    ],
    [
      "mínus přes kostru: plocha poloviční (×1 místo ×2), 2,5 mm² místo 4 mm²",
      z({ zpetny: 1 }),
      // plocha = 0,0175 × 4 × 1 × 10 / 0,36 = 1,944… → 2,5 mm²; úbytek 0,28 V = 2,333 %
      {
        pojistka: 15,
        prurezOteplen: 1,
        plochaUbytek: 0.7 / 0.36,
        prurezUbytek: 2.5,
        ubytekNaUbytekProc: (0.28 / 12) * 100,
        prurez: 2.5,
        rozhodlo: "ubytek",
        shoda: false,
      },
    ],
    [
      "shoda kritérií: 10 A, 1 m, 3 % → obě 1 mm², rozhodlo „ubytek“",
      z({ delka: 1 }),
      // plocha = 0,0175 × 2 × 10 / 0,36 = 0,972… → 1 mm²; pojistka 15 A → 1 mm²
      { pojistka: 15, prurezOteplen: 1, prurezUbytek: 1, plochaUbytek: 0.35 / 0.36, prurez: 1, rozhodlo: "ubytek", shoda: true },
    ],
    [
      "shoda ve svazku: 24 V, 20 A, 3 m, 3 % → obě 4 mm²",
      z({ napeti: 24, hodnota: 20, delka: 3, prostredi: "h" }),
      // pojistka 25 A → ve svazku 4 mm² (25 A); plocha = 0,0216 × 3 × 2 × 20 / 0,72 = 3,6 → 4 mm²; úbytek 2,7 %
      { pojistka: 25, prurezOteplen: 4, maxPojistkaOteplen: 25, plochaUbytek: 3.6, prurezUbytek: 4, ubytekNaUbytekProc: 2.7, prurez: 4, rozhodlo: "ubytek", shoda: true },
    ],
    [
      "24 V, 480 W, 2 m, kostra, ve svazku: 4 mm² oteplení × 1,5 mm² úbytek",
      z({ napeti: 24, rezim: "P", hodnota: 480, delka: 2, zpetny: 1, prostredi: "h" }),
      // I = 20 A, pojistka 25 A → 4 mm²; plocha = 0,0216 × 2 × 1 × 20 / 0,72 = 1,2 → 1,5 mm²; úbytek 2,4 %
      { proud: 20, pojistka: 25, prurezOteplen: 4, plochaUbytek: 1.2, prurezUbytek: 1.5, ubytekNaUbytekProc: 2.4, prurez: 4, rozhodlo: "oteplen", shoda: false },
    ],
    [
      "pojistka 1,25× a ne 1,1×: 8,5 A → 15 A (v1 by dala 10 A) → 1 mm²",
      z({ hodnota: 8.5, delka: 0.2, ubytekProc: 10 }),
      { pojistka: 15, prurezOteplen: 1, maxPojistkaOteplen: 15, prurezUbytek: 0.5, prurez: 1, rozhodlo: "oteplen" },
    ],
  ];

  for (const [nazev, vstup, ocek] of PRIKLADY)
    it(nazev, () => {
      const r = kp(vstup);
      expect(r.stav, JSON.stringify(r)).toBe("ok");
      for (const [pole, hodnota] of Object.entries(ocek)) {
        if (typeof hodnota === "number" && !Number.isInteger(hodnota)) expect(r[pole], pole).toBeCloseTo(hodnota, 9);
        else expect(r[pole], pole).toBe(hodnota);
      }
      const n = nv(vstup);
      expect(r.prurez).toBe(n.prurez);
      expect(r.rozhodlo).toBe(n.rozhodlo);
      expect(r.pojistka).toBe(n.pojistka);
    });

  it("120 W na 4 m odpovídá výchozímu příkladu reference (4 mm², 15 A)", () => {
    const a = ref.navrh(z({ rezim: "P", hodnota: 120 }));
    expect(a).toMatchObject({ stav: "ok", prurez: 4, pojistka: 15 });
  });
});

// =============================================================================================
describe("pojistka ≥ 1,25 × proud a řada bez 300 A: hrany", () => {
  // 0,2 m a 10 %: úbytek nerozhoduje, prurezOteplen = výsledek.
  const KRATKY = { delka: 0.2, ubytekProc: 10 as const };
  const HRANY: [number, "n" | "h", number, number, number][] = [
    // proud, prostředí, pojistka, prurezOteplen, maxPojistkaOteplen
    [6, "n", 7.5, 0.5, 7.5],
    [6.01, "n", 10, 0.75, 10],
    [12, "n", 15, 1, 15],
    [12.01, "n", 20, 2.5, 20],
    [12, "h", 15, 1.5, 15],
    [100, "n", 125, 35, 125],
    [100.01, "n", 150, 50, 150],
    [160, "n", 200, 70, 200],
    [160.01, "n", 225, 95, 250],
    [200, "n", 250, 95, 250],
    [160, "h", 200, 95, 200],
    [180, "h", 225, 120, 225],
  ];
  for (const [proud, prostredi, poj, prurez, maxPoj] of HRANY)
    it(`${proud} A ${prostredi === "n" ? "samostatně" : "ve svazku"} → pojistka ${poj} A, oteplení ${prurez} mm² (max ${maxPoj} A)`, () => {
      const r = kp(z({ hodnota: proud, prostredi, ...KRATKY }));
      expect(r.stav, JSON.stringify(r)).toBe("ok");
      expect(r.pojistka).toBe(poj);
      expect(r.pojistka).toBeGreaterThanOrEqual(1.25 * proud);
      expect(r.prurezOteplen).toBe(prurez);
      expect(r.maxPojistkaOteplen).toBe(maxPoj);
      expect(r.prurez).toBe(prurez);
      // úbytek tu dá nejvýš 1,5 mm² (≤ oteplení); při 0,5 mm² nastane shoda a rozhoduje „ubytek“ (jako v1.1)
      if (prurez === 0.5) expect(r).toMatchObject({ prurezUbytek: 0.5, shoda: true, rozhodlo: "ubytek" });
      else {
        expect(r.prurezUbytek).toBeLessThan(prurez);
        expect(r).toMatchObject({ shoda: false, rozhodlo: "oteplen" });
      }
    });

  it("200 A samostatně: 95 mm² a max. pojistka 250 A (300 A z řady pryč i v maxFuse)", () => {
    const r = kp(z({ hodnota: 200, ...KRATKY }));
    expect(r).toMatchObject({ stav: "ok", pojistka: 250, prurezOteplen: 95, maxPojistkaOteplen: 250 });
  });

  it("režim příkon: 2 400 W na 12 V = 200 A → ok, 4 800 W na 24 V = 200 A → ok", () => {
    expect(kp(z({ rezim: "P", hodnota: 2400, ...KRATKY }))).toMatchObject({ stav: "ok", proud: 200, pojistka: 250 });
    expect(kp(z({ napeti: 24, rezim: "P", hodnota: 4800, ...KRATKY }))).toMatchObject({ stav: "ok", proud: 200, pojistka: 250 });
  });
});

// =============================================================================================
describe("chybové stavy stejně jako navrhVodice", () => {
  it("nad 200 A → HLAVNI_VEDENI s proudem", () => {
    for (const v of [z({ hodnota: 200.01 }), z({ hodnota: 1000, prostredi: "h" }), z({ napeti: 24, rezim: "P", hodnota: 4800.24 })]) {
      const r = kp(v);
      expect(r, popis(v)).toEqual(nv(v));
      expect(r.stav).toBe("chyba");
      expect(r.hlasky).toEqual(["HLAVNI_VEDENI"]);
      expect(r.proud).toBeCloseTo(v.rezim === "P" ? v.hodnota / v.napeti : v.hodnota, 9);
    }
  });

  it("200 A ve svazku: pojistku 250 A nesnese ani 120 mm² (max 225 A) → ANI_120_NESTACI jen s kódem", () => {
    const v = z({ hodnota: 200, delka: 0.2, ubytekProc: 10, prostredi: "h" });
    expect(kp(v)).toEqual({ stav: "chyba", hlasky: ["ANI_120_NESTACI"] });
    expect(kp(v)).toEqual(nv(v));
  });

  it("úbytek přes 120 mm² (100 A, 20 m, 3 %) → ANI_120_NESTACI jen s kódem", () => {
    // plocha = 0,0175 × 20 × 2 × 100 / 0,36 = 194,4 mm² > 120 mm²
    const v = z({ hodnota: 100, delka: 20 });
    expect(kp(v)).toEqual({ stav: "chyba", hlasky: ["ANI_120_NESTACI"] });
    expect(kp(v)).toEqual(nv(v));
  });

  it("neplatné hodnoty a délky (0, −0, záporné, NaN) → NEPLATNY_VSTUP na všech kombinacích přepínačů", () => {
    const chyby: string[] = [];
    for (const k of kombinace())
      for (const v of neplatne(k)) {
        const r = kp(v);
        const ocek = { stav: "chyba", hlasky: ["NEPLATNY_VSTUP"] };
        if (JSON.stringify(r) !== JSON.stringify(ocek) || JSON.stringify(r) !== JSON.stringify(nv(v)))
          chyby.push(`${popis(v)}: ${JSON.stringify(r)} × navrhVodice ${JSON.stringify(nv(v))}`);
      }
    expect(chyby.slice(0, 10)).toEqual([]);
  });

  it("ošklivé vstupy: chování (výsledek nebo výjimka) stejné jako navrhVodice", () => {
    const zkus = (f: () => unknown) => {
      try {
        return { vysledek: f() };
      } catch (e) {
        return { vyjimka: e instanceof Error ? e.constructor.name : String(e) };
      }
    };
    const OSKLIVE: unknown[] = [
      z({ hodnota: Number.POSITIVE_INFINITY }),
      z({ delka: Number.POSITIVE_INFINITY }),
      z({ hodnota: 1e308 }),
      z({ delka: 1e6 }),
      z({ delka: 1e-300 }),
      z({ hodnota: 1e-300 }),
      { ...ZAKLAD, hodnota: "10" },
      { ...ZAKLAD, hodnota: "abc" },
      { ...ZAKLAD, delka: "" },
      { ...ZAKLAD, napeti: 48 },
      { ...ZAKLAD, ubytekProc: 4 },
      { ...ZAKLAD, zpetny: 3 },
      { ...ZAKLAD, prostredi: "x" },
      { ...ZAKLAD, rezim: "W" },
      {},
      undefined,
      null,
    ];
    for (const v of OSKLIVE) {
      const a = zkus(() => kp(v));
      const b = zkus(() => nv(v));
      if ("vysledek" in b && (b.vysledek as Any)?.stav === "ok") {
        expect(a, JSON.stringify(v)).toHaveProperty("vysledek");
        const r = (a as Any).vysledek;
        expect(r.stav, JSON.stringify(v)).toBe("ok");
        expect(r.prurez).toBe((b.vysledek as Any).prurez);
        expect(r.pojistka).toBe((b.vysledek as Any).pojistka);
        expect(r.rozhodlo).toBe((b.vysledek as Any).rozhodlo);
      } else expect(a, JSON.stringify(v)).toEqual(b);
    }
  });

  it("nekonečný proud ani délka nedají kladný výsledek", () => {
    expect(kp(z({ hodnota: Number.POSITIVE_INFINITY })).stav).toBe("chyba");
    expect(kp(z({ delka: Number.POSITIVE_INFINITY })).stav).toBe("chyba");
  });

  it("zmrazený vstup se nemění a funkce nespadne", () => {
    const v = Object.freeze(z({ rezim: "P", hodnota: 120 }));
    expect(() => kp(v)).not.toThrow();
    expect(v).toEqual(z({ rezim: "P", hodnota: 120 }));
  });
});

// =============================================================================================
describe("mřížka golden testu v1.1: kritéria proti referenci a shoda s navrhVodice", () => {
  it("každý vstup: stav a chyby jako navrhVodice; obě kritéria, plocha, úbytky, rozhodlo a shoda jako reference", () => {
    const chyby: string[] = [];
    let ok = 0;
    let shody = 0;
    let ubytek = 0;
    let oteplen = 0;
    const pridej = (v: VstupVodice, co: string) => {
      if (chyby.length < 15) chyby.push(`[${popis(v)}] ${co}`);
    };
    for (const k of kombinace())
      for (const v of vse(k, refMM)) {
        const r = kp(v);
        const n = nv(v);
        const e = krRef(v);
        if (r.stav !== n.stav) {
          pridej(v, `stav ${r.stav} × navrhVodice ${n.stav}`);
          continue;
        }
        if (r.stav !== e.stav) {
          pridej(v, `stav ${r.stav} × reference ${e.stav}`);
          continue;
        }
        if (e.stav === "chyba") {
          if (JSON.stringify(r) !== JSON.stringify(n)) pridej(v, `chyba ${JSON.stringify(r)} × navrhVodice ${JSON.stringify(n)}`);
          if (r.hlasky?.[0] !== e.kod || r.hlasky?.length !== 1) pridej(v, `chyba ${JSON.stringify(r.hlasky)} × reference ${e.kod}`);
          if (e.kod === "HLAVNI_VEDENI" && !relBlizko(r.proud, e.I)) pridej(v, `proud v chybě ${r.proud} × ${e.I}`);
          continue;
        }
        ok++;
        // shoda s navrhVodice (spec: prurez = navrhVodice().prurez, rozhodlo jako v1.1)
        if (r.prurez !== n.prurez) pridej(v, `prurez ${r.prurez} × navrhVodice ${n.prurez}`);
        if (r.rozhodlo !== n.rozhodlo) pridej(v, `rozhodlo ${r.rozhodlo} × navrhVodice ${n.rozhodlo}`);
        if (r.pojistka !== n.pojistka) pridej(v, `pojistka ${r.pojistka} × navrhVodice ${n.pojistka}`);
        if (!relBlizko(r.proud, n.proud)) pridej(v, `proud ${r.proud} × navrhVodice ${n.proud}`);
        // proti referenci
        if (r.pojistka !== e.fuse) pridej(v, `pojistka ${r.pojistka} × ref ${e.fuse}`);
        if (r.prurezOteplen !== e.prurezOteplen) pridej(v, `prurezOteplen ${r.prurezOteplen} × ref ${e.prurezOteplen}`);
        if (r.maxPojistkaOteplen !== e.maxPojistkaOteplen) pridej(v, `maxPojistkaOteplen ${r.maxPojistkaOteplen} × ref ${e.maxPojistkaOteplen}`);
        if (!relBlizko(r.plochaUbytek, e.Areq, 1e-12)) pridej(v, `plochaUbytek ${r.plochaUbytek} × ref ${e.Areq}`);
        if (r.prurezUbytek !== e.prurezUbytek) pridej(v, `prurezUbytek ${r.prurezUbytek} × ref ${e.prurezUbytek} (plocha ${e.Areq})`);
        if (!relBlizko(r.ubytekNaUbytekProc, e.ubytekNaUbytekProc)) pridej(v, `ubytekNaUbytekProc ${r.ubytekNaUbytekProc} × ref ${e.ubytekNaUbytekProc}`);
        if (!relBlizko(r.ubytekNaOteplenProc, e.ubytekNaOteplenProc)) pridej(v, `ubytekNaOteplenProc ${r.ubytekNaOteplenProc} × ref ${e.ubytekNaOteplenProc}`);
        if (r.prurez !== e.prurez) pridej(v, `prurez ${r.prurez} × ref ${e.prurez}`);
        if (r.rozhodlo !== e.rozhodlo) pridej(v, `rozhodlo ${r.rozhodlo} × ref ${e.rozhodlo}`);
        if (r.shoda !== e.shoda) pridej(v, `shoda ${r.shoda} × ref ${e.shoda}`);
        // vnitřní souvislosti ze zadání
        if (r.prurez !== Math.max(r.prurezOteplen, r.prurezUbytek)) pridej(v, `prurez není větší z obou`);
        if (r.shoda !== (r.prurezOteplen === r.prurezUbytek)) pridej(v, `shoda nesedí s průřezy`);
        if (r.rozhodlo !== (r.prurezUbytek >= r.prurezOteplen ? "ubytek" : "oteplen")) pridej(v, `rozhodlo nesedí s průřezy`);
        if (r.prurezUbytek < r.plochaUbytek) pridej(v, `prurezUbytek < plochaUbytek`);
        const iU = MM.indexOf(r.prurezUbytek);
        if (iU > 0 && MM[iU - 1]! >= r.plochaUbytek) pridej(v, `prurezUbytek není nejmenší ≥ ploše`);
        const tab = v.prostredi === "h" ? MAX_H : MAX_N;
        const iO = MM.indexOf(r.prurezOteplen);
        if (iO < 0 || tab[iO]! < r.pojistka) pridej(v, `prurezOteplen nesnese pojistku`);
        if (iO > 0 && tab[iO - 1]! >= r.pojistka) pridej(v, `prurezOteplen není nejmenší`);
        if (r.ubytekNaUbytekProc > v.ubytekProc * (1 + 1e-12)) pridej(v, `úbytek na prurezUbytek přes zadané %`);
        const nUbytek = n.ubytekProc as number;
        if (!relBlizko(r.rozhodlo === "ubytek" ? r.ubytekNaUbytekProc : r.ubytekNaOteplenProc, nUbytek))
          pridej(v, `úbytek rozhodujícího kritéria ${r.rozhodlo} × navrhVodice ${nUbytek}`);
        if (r.shoda) shody++;
        if (r.rozhodlo === "ubytek") ubytek++;
        else oteplen++;
      }
    expect(chyby).toEqual([]);
    // mřížka musí pokrýt obě kritéria i shodu
    expect(ok).toBeGreaterThan(100_000);
    expect(shody).toBeGreaterThan(1_000);
    expect(ubytek).toBeGreaterThan(10_000);
    expect(oteplen).toBeGreaterThan(10_000);
  }, 300_000);

  it("samostatně × ve svazku: ve svazku plocha × 0,0216 / 0,0175 a oteplení nikdy menší průřez", () => {
    for (const k of kombinace().filter((x) => x.prostredi === "n"))
      for (const v of mrizka(k).filter((_, i) => i % 7 === 0)) {
        const a = kp(v);
        const b = kp({ ...v, prostredi: "h" });
        if (a.stav !== "ok" || b.stav !== "ok") continue;
        expect(b.plochaUbytek / a.plochaUbytek).toBeCloseTo(RHO_H / RHO_N, 9);
        expect(b.prurezOteplen).toBeGreaterThanOrEqual(a.prurezOteplen);
        expect(b.pojistka).toBe(a.pojistka);
      }
  });

  it("mínus přes kostru: plocha poloviční proti vlastnímu mínusu, oteplení stejné", () => {
    for (const k of kombinace().filter((x) => x.zpetny === 2))
      for (const v of mrizka(k).filter((_, i) => i % 7 === 0)) {
        const a = kp(v);
        const b = kp({ ...v, zpetny: 1 });
        if (a.stav !== "ok" || b.stav !== "ok") continue;
        expect(b.plochaUbytek * 2).toBeCloseTo(a.plochaUbytek, 9);
        expect(b.prurezOteplen).toBe(a.prurezOteplen);
        expect(b.prurezUbytek).toBeLessThanOrEqual(a.prurezUbytek);
      }
  });
});
