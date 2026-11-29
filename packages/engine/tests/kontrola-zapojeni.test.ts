// Testy kontroly schématu `kontrolaZapojeni` (tester, 29. 11. 2026).
//
// Specifikace: docs/KALKULACKY_ALFA.md, kapitola N (tabulka kódů, druhy, řazení, souhrn), navazuje na kapitoly H, I a K
// (navrhZapojeni, úplné zapojení `uplne: true`, navrhSchematu) a na nové výstupy navrhZapojeni `odberA` a `nabijeniA`.
// Psáno ze zadání; z kódu převzata jen jména typů a polí rozhraní (src/kontrola.ts, src/zapojeni.ts, @caravanix/data)
// a id kabelů a komponent z kapitol H a K (stejně jako tests/uplne-zapojeni.test.ts).
//
// Dvě pravidla nejdou vyvolat vstupem: POJISTKA_CHYBI (navrhZapojeni nikdy nedá stejnosměrný kabel bez pojistky)
// a pojistka na špatné straně v úplném zapojení. Podle zadání kontrola „zavolá navrhZapojeni a navrhSchematu“, proto
// je navrhZapojeni obalené: bez `uprav` vrací přesně svůj výsledek, s `uprav` test pozmění kopii projektu.

import { afterEach, describe, expect, it, vi } from "vitest";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

const hook = vi.hoisted(() => ({ uprav: null as null | ((z: Any) => void) }));

vi.mock("../src/zapojeni.ts", async (importOriginal) => {
  const orig = (await importOriginal()) as Any;
  return {
    ...orig,
    navrhZapojeni: (v: unknown) => {
      const z = orig.navrhZapojeni(v);
      if (hook.uprav && z && z.stav === "ok") {
        const kopie = structuredClone(z);
        hook.uprav(kopie);
        return kopie;
      }
      return z;
    },
  };
});

import { kontrolaZapojeni, navrhSchematu, navrhZapojeni } from "../src/index.ts";

afterEach(() => {
  hook.uprav = null;
});

const kontrola = (v: unknown): Any => (kontrolaZapojeni as (x: unknown) => Any)(v);
const zap = (v: unknown): Any => (navrhZapojeni as (x: unknown) => Any)(v);

// ---------------------------------------------------------------------------------------------
// Tabulka z kapitoly N v pořadí pravidel.
// ---------------------------------------------------------------------------------------------
type Druh = "blok" | "varovani" | "ok" | "info";
const PRAVIDLA: [string, Druh[]][] = [
  ["KABEL_BEZ_PRUREZU", ["blok"]],
  ["HLAVNI_POJISTKA_MIMO_RADU", ["blok"]],
  ["HLAVNI_POJISTKA", ["ok"]],
  ["POJISTKA_CHYBI", ["blok"]],
  ["POJISTKA_NA_SPATNE_STRANE", ["blok"]],
  ["POJISTKY_U_ZDROJE", ["ok"]],
  ["BOOSTER_OBE_STRANY", ["ok"]],
  ["POJISTKA_NAD_KABEL", ["varovani"]],
  ["POJISTKY_V_MEZI", ["ok"]],
  ["HLAVNI_VYPINAC", ["ok", "varovani"]],
  ["BOCNIK", ["ok"]],
  ["MINUSY", ["info"]],
  ["ODPOJOVAC_FV", ["ok"]],
  ["REGULATOR_NAD_100A", ["varovani"]],
  ["MENIC_NAD_150A", ["varovani"]],
  ["NAD_BMS", ["varovani"]],
  ["BMS_ZADEJTE", ["info"]],
  ["NAD_NABIJECI", ["varovani"]],
  ["DVE_BATERIE", ["info"]],
  ["STRANA_230", ["info"]],
  ["PREPINAC_230", ["ok"]],
  ["PODLE_VYROBCE", ["ok"]],
  ["MRAZ", ["info"]],
  ["PODKLAD", ["info"]],
];
const PORADI_PRAVIDEL = new Map(PRAVIDLA.map(([k], i) => [k, i]));
const DRUHY_PRAVIDEL = new Map(PRAVIDLA);
const PORADI_DRUHU: Druh[] = ["blok", "varovani", "ok", "info"];

/** Očekávané pořadí položek: podle druhu (blok, varování, ok, info), uvnitř podle pořadí pravidel. */
const serad = (polozky: { kod: string; druh: Druh }[]) =>
  [...polozky].sort(
    (a, b) => PORADI_DRUHU.indexOf(a.druh) - PORADI_DRUHU.indexOf(b.druh) || PORADI_PRAVIDEL.get(a.kod)! - PORADI_PRAVIDEL.get(b.kod)!,
  );

// ---------------------------------------------------------------------------------------------
// Sestavy
// ---------------------------------------------------------------------------------------------
const spotrebic = (id: string, prikonW: number, ubytekProc: 3 | 5 | 10 = 5, extra: Record<string, unknown> = {}) => ({
  id,
  typ: "zasuvka",
  nazev: id,
  prikonW,
  ubytekProc,
  rezimy: ["den", "noc"],
  ...extra,
});
const ZAKLAD = { napeti: 12, baterieAh: 100, solarWp: 0, boosterA: 0, nabijeckaA: 0, menicW: 0, spotrebice: [] as Any[] };
const s = (zmena: Record<string, unknown>) => ({ ...ZAKLAD, ...zmena });
const U = (v: Record<string, unknown>) => ({ ...v, uplne: true });

const TYPICKA = s({
  solarWp: 200,
  boosterA: 30,
  nabijeckaA: 20,
  menicW: 1000,
  spotrebice: [
    spotrebic("lednice", 60, 3, { rezimy: ["den", "noc", "jizda", "kemp"] }),
    spotrebic("svetla", 20, 10, { rezimy: ["noc"] }),
    spotrebic("cerpadlo", 50, 5, { rezimy: ["den"] }),
  ],
});
const MALA = s({ solarWp: 100, spotrebice: [spotrebic("lednice", 60, 3)] });
const SECOP = spotrebic("lednice", 45, 3, { typ: "lednice", vyrobce: "secop-bd35f-bd50f" });
// Měnič Victron Smart 12/1600 jako spotřebič: výrobce chce 70 mm² a pojistku 250 A; 70 mm² snese v řadě v1.1 jen 200 A.
const SMART1600 = spotrebic("smart1600", 1300, 3, { vyrobce: "victron-smart-12-1600" });

const SCENARE: [string, Any][] = [
  ["prázdná", ZAKLAD],
  ["prázdná úplná", U(ZAKLAD)],
  ["typická", TYPICKA],
  ["typická úplná", U(TYPICKA)],
  ["typická úplná 24 V", U({ ...TYPICKA, napeti: 24 })],
  ["malá", MALA],
  ["malá úplná", U(MALA)],
  ["BMS a nabíjení nad mez", U({ ...TYPICKA, maxProudBmsA: 50, maxNabijeciA: 40 })],
  ["BMS a nabíjení v mezi", U({ ...TYPICKA, maxProudBmsA: 1000, maxNabijeciA: 1000 })],
  ["měnič 5000 W úplná", U(s({ menicW: 5000 }))],
  ["měnič 5000 W", s({ menicW: 5000 })],
  ["měnič 2000 W úplná", U(s({ menicW: 2000 }))],
  ["solár 2000 Wp úplná", U(s({ solarWp: 2000 }))],
  ["spotřebič 3000 W úplná", U(s({ spotrebice: [spotrebic("varic", 3000, 3)] }))],
  ["dlouhý kabel úplná", U(s({ spotrebice: [spotrebic("x", 500, 3)], delky: { "rozvod-x": 100 } }))],
  ["Secop úplná", U(s({ spotrebice: [SECOP] }))],
  ["Smart 1600 úplná", U(s({ spotrebice: [SMART1600] }))],
  ["dvě baterie", { ...U(TYPICKA), pocetBaterii: 2 }],
  ["jedna baterie", { ...U(TYPICKA), pocetBaterii: 1 }],
  ["jen nabíječka úplná", U(s({ nabijeckaA: 20 }))],
  ["měnič bez přípojky úplná", U(s({ menicW: 1000, solarWp: 200 }))],
  ["měnič bez zásuvek úplná", { ...U(s({ menicW: 1000 })), zasuvky230: false }],
  ["přívod na pojistky úplná", U({ ...TYPICKA, privodNaPojistky: true })],
  ["24 V, vůz 12 V úplná", U({ ...TYPICKA, napeti: 24, napetiVozu: 12 })],
];

const ok = (r: Any) => {
  expect(r?.stav, JSON.stringify(r)?.slice(0, 400)).toBe("ok");
  return r;
};
const kody = (r: Any): string[] => r.polozky.map((p: Any) => p.kod);
const pol = (r: Any, kod: string) => r.polozky.find((p: Any) => p.kod === kod);
const ma = (r: Any, kod: string) => kody(r).includes(kod);
const bezPoctu = (v: Any) => {
  const { pocetBaterii: _p, ...zbytek } = v;
  return zbytek;
};
const kabelProjektu = (z: Any, id: string) => z.projekt.kabely.find((k: Any) => k.id === id);
const sch = (r: Any, id: string) => r.kabely.find((k: Any) => k.id === id);
const dc = (r: Any) => r.kabely.filter((k: Any) => k.druh === null);
const mnozina = (a: string[] | undefined) => [...(a ?? [])].sort();

// =============================================================================================
describe("N výstup a obecná pravidla (všechny sestavy)", () => {
  it("stav ok, zapojeni = navrhZapojeni(vstup), kabely = navrhSchematu(zapojeni.projekt)", () => {
    for (const [nazev, v] of SCENARE) {
      const r = ok(kontrola(v));
      expect(r.zapojeni, nazev).toEqual(zap(bezPoctu(v)));
      expect(r.kabely, nazev).toEqual(navrhSchematu(r.zapojeni.projekt));
    }
  });

  it("každá položka má kód z tabulky a druh podle tabulky; každý kód nejvýš jednou", () => {
    for (const [nazev, v] of SCENARE) {
      const r = ok(kontrola(v));
      for (const p of r.polozky) {
        expect(DRUHY_PRAVIDEL.has(p.kod), `${nazev}: ${p.kod}`).toBe(true);
        expect(DRUHY_PRAVIDEL.get(p.kod), `${nazev}: ${p.kod}`).toContain(p.druh);
      }
      expect(new Set(kody(r)).size, `${nazev}: ${kody(r).join(", ")}`).toBe(r.polozky.length);
    }
  });

  it("řazení: blok, varování, ok, info; uvnitř druhu podle pořadí pravidel v tabulce", () => {
    for (const [nazev, v] of SCENARE) {
      const r = ok(kontrola(v));
      expect(kody(r), nazev).toEqual(serad(r.polozky).map((p) => p.kod));
    }
  });

  it("souhrn = počty položek podle druhu, se všemi čtyřmi druhy (i nulovými)", () => {
    for (const [nazev, v] of SCENARE) {
      const r = ok(kontrola(v));
      const pocty = Object.fromEntries(PORADI_DRUHU.map((d) => [d, r.polozky.filter((p: Any) => p.druh === d).length]));
      expect(r.souhrn, nazev).toEqual(pocty);
    }
  });

  it("vždy MINUSY, MRAZ a PODKLAD (info) a právě jedno HLAVNI_VYPINAC", () => {
    for (const [nazev, v] of SCENARE) {
      const r = ok(kontrola(v));
      for (const kod of ["MINUSY", "MRAZ", "PODKLAD"]) expect(pol(r, kod)?.druh, `${nazev}: ${kod}`).toBe("info");
      expect(kody(r).filter((k) => k === "HLAVNI_VYPINAC"), nazev).toHaveLength(1);
    }
  });

  it("kabely v položkách jsou id kabelů výstupu, hodnoty jsou konečná čísla", () => {
    for (const [nazev, v] of SCENARE) {
      const r = ok(kontrola(v));
      const idKabelu = new Set(r.kabely.map((k: Any) => k.id));
      for (const p of r.polozky) {
        if (p.kabely !== undefined) {
          expect(Array.isArray(p.kabely), `${nazev}: ${p.kod}`).toBe(true);
          for (const id of p.kabely) expect(idKabelu.has(id), `${nazev}: ${p.kod} → ${id}`).toBe(true);
        }
        if (p.hodnoty !== undefined)
          for (const [k, x] of Object.entries(p.hodnoty)) expect(Number.isFinite(x), `${nazev}: ${p.kod}.${k} = ${x}`).toBe(true);
      }
    }
  });

  it("dvojice pravidel se vylučují: U_ZDROJE × (CHYBI, SPATNE), V_MEZI × NAD_KABEL, HLAVNI_POJISTKA × MIMO_RADU, NAD_BMS × BMS_ZADEJTE", () => {
    // Sestavy bez stejnosměrných kabelů nebo s kabelem bez průřezu se tu nehodnotí: kód pak „ok“ položky
    // POJISTKY_U_ZDROJE / POJISTKY_V_MEZI vynechá, zadání ten případ neřeší (bezpečná strana, NALEZY_VLNA1.md N3).
    const chyby: string[] = [];
    for (const [nazev, v] of SCENARE) {
      const r = ok(kontrola(v));
      const vsechnyOk = dc(r).length > 0 && dc(r).every((k: Any) => k.vysledek?.stav === "ok");
      if (vsechnyOk && ma(r, "POJISTKY_U_ZDROJE") !== (!ma(r, "POJISTKA_CHYBI") && !ma(r, "POJISTKA_NA_SPATNE_STRANE")))
        chyby.push(`${nazev}: POJISTKY_U_ZDROJE`);
      if (vsechnyOk && ma(r, "POJISTKY_V_MEZI") !== !ma(r, "POJISTKA_NAD_KABEL")) chyby.push(`${nazev}: POJISTKY_V_MEZI`);
      if (ma(r, "POJISTKY_U_ZDROJE") && (ma(r, "POJISTKA_CHYBI") || ma(r, "POJISTKA_NA_SPATNE_STRANE"))) chyby.push(`${nazev}: U_ZDROJE s nálezem`);
      if (ma(r, "POJISTKY_V_MEZI") && ma(r, "POJISTKA_NAD_KABEL")) chyby.push(`${nazev}: V_MEZI s NAD_KABEL`);
      if (ma(r, "HLAVNI_POJISTKA") && ma(r, "HLAVNI_POJISTKA_MIMO_RADU")) chyby.push(`${nazev}: HLAVNI_POJISTKA`);
      if (ma(r, "NAD_BMS") && ma(r, "BMS_ZADEJTE")) chyby.push(`${nazev}: BMS`);
    }
    expect(chyby).toEqual([]);
  });

  it("hlášky navrhZapojeni se přenesou: REGULATOR_NAD_100A a MENIC_NAD_150A právě tehdy, když je navrhZapojeni vrátí", () => {
    for (const [nazev, v] of SCENARE) {
      const r = ok(kontrola(v));
      for (const kod of ["REGULATOR_NAD_100A", "MENIC_NAD_150A"]) expect(ma(r, kod), `${nazev}: ${kod}`).toBe(r.zapojeni.hlasky.includes(kod));
    }
  });

  it("KABEL_BEZ_PRUREZU: je, když stejnosměrný kabel má HLAVNI_VEDENI nebo ANI_120_NESTACI (a uvádí ho); bez chyby kabelu není", () => {
    for (const [nazev, v] of SCENARE) {
      const r = ok(kontrola(v));
      const chybne = dc(r).filter((k: Any) => k.vysledek?.stav === "chyba");
      const spatne = chybne.filter((k: Any) => ["HLAVNI_VEDENI", "ANI_120_NESTACI"].includes(k.vysledek.hlasky[0])).map((k: Any) => k.id);
      if (spatne.length > 0) {
        expect(ma(r, "KABEL_BEZ_PRUREZU"), nazev).toBe(true);
        expect(mnozina(pol(r, "KABEL_BEZ_PRUREZU").kabely), nazev).toEqual(expect.arrayContaining(spatne));
      }
      if (chybne.length === 0) expect(ma(r, "KABEL_BEZ_PRUREZU"), nazev).toBe(false);
      // Kabel s nulovým proudem (prázdná sestava) dává od navrhVodice NEPLATNY_VSTUP; zadání to neřeší (viz NALEZY_VLNA1.md).
    }
  });

  it("stejný vstup → stejný výsledek, vstup se nemění", () => {
    const v = structuredClone(U(TYPICKA));
    const a = kontrola(v);
    expect(v).toEqual(U(TYPICKA));
    expect(kontrola(v)).toEqual(a);
  });
});

// =============================================================================================
describe("N typická sestava: celý výsledek", () => {
  it("úplné zapojení: žádný blok ani varování, osm ok a pět informací v daném pořadí", () => {
    const r = ok(kontrola(U(TYPICKA)));
    expect(kody(r)).toEqual([
      "HLAVNI_POJISTKA",
      "POJISTKY_U_ZDROJE",
      "BOOSTER_OBE_STRANY",
      "POJISTKY_V_MEZI",
      "HLAVNI_VYPINAC",
      "BOCNIK",
      "ODPOJOVAC_FV",
      "PREPINAC_230",
      "MINUSY",
      "BMS_ZADEJTE",
      "STRANA_230",
      "MRAZ",
      "PODKLAD",
    ]);
    expect(r.souhrn).toEqual({ blok: 0, varovani: 0, ok: 8, info: 5 });
    expect(pol(r, "HLAVNI_VYPINAC").druh).toBe("ok");
  });

  it("úplné zapojení 24 V: stejné kódy jako 12 V", () => {
    expect(kody(ok(kontrola(U({ ...TYPICKA, napeti: 24 }))))).toEqual(kody(ok(kontrola(U(TYPICKA)))));
  });

  it("bez uplne: blok POJISTKA_NA_SPATNE_STRANE u nabíjecích kabelů, varování bez vypínače", () => {
    const r = ok(kontrola(TYPICKA));
    expect(kody(r)).toEqual(["POJISTKA_NA_SPATNE_STRANE", "HLAVNI_VYPINAC", "POJISTKY_V_MEZI", "MINUSY", "BMS_ZADEJTE", "STRANA_230", "MRAZ", "PODKLAD"]);
    expect(r.souhrn).toEqual({ blok: 1, varovani: 1, ok: 1, info: 5 });
    // regulátor, booster a nabíječka končí v baterii a mají pojistku „od“ (u sebe), ne u baterie
    expect(mnozina(pol(r, "POJISTKA_NA_SPATNE_STRANE").kabely)).toEqual(["booster-baterie", "nabijecka-baterie", "regulator-baterie"]);
    expect(pol(r, "HLAVNI_VYPINAC").druh).toBe("varovani");
  });
});

// =============================================================================================
describe("N kódy jednotlivě: vyvolat i nevyvolat", () => {
  it("KABEL_BEZ_PRUREZU (hlavní vedení): spotřebič 3000 W na 12 V → blok, mezi kabely jeho okruh, přívod a hlavní vedení", () => {
    const r = ok(kontrola(U(s({ spotrebice: [spotrebic("varic", 3000, 3)] }))));
    const p = pol(r, "KABEL_BEZ_PRUREZU");
    expect(p?.druh).toBe("blok");
    expect(p.kabely).toEqual(expect.arrayContaining(["rozvod-varic", "sbernice-rozvod", "baterie-sbernice"]));
    expect(sch(r, "rozvod-varic").vysledek.hlasky).toEqual(["HLAVNI_VEDENI"]);
  });

  it("KABEL_BEZ_PRUREZU (ani 120 mm²): 500 W na 100 m při 3 % → blok jen pro tento okruh", () => {
    const r = ok(kontrola(U(s({ spotrebice: [spotrebic("x", 500, 3)], delky: { "rozvod-x": 100 } }))));
    expect(sch(r, "rozvod-x").vysledek).toEqual({ stav: "chyba", hlasky: ["ANI_120_NESTACI"] });
    expect(pol(r, "KABEL_BEZ_PRUREZU")).toMatchObject({ druh: "blok", kabely: ["rozvod-x"] });
  });

  it("KABEL_BEZ_PRUREZU nevyvolán: typická sestava (12 i 24 V, s i bez uplne)", () => {
    for (const v of [TYPICKA, U(TYPICKA), U({ ...TYPICKA, napeti: 24 }), MALA]) expect(ma(ok(kontrola(v)), "KABEL_BEZ_PRUREZU")).toBe(false);
  });

  it("HLAVNI_POJISTKA_MIMO_RADU: měnič 5000 W (úplné zapojení) → blok s proudem hlavního vedení", () => {
    const r = ok(kontrola(U(s({ menicW: 5000 }))));
    expect(r.zapojeni.hlavniPojistkaA).toBeNull();
    expect(pol(r, "HLAVNI_POJISTKA_MIMO_RADU")).toMatchObject({ druh: "blok", hodnoty: { proud: r.zapojeni.hlavniProudA } });
    expect(ma(r, "HLAVNI_POJISTKA")).toBe(false);
    // řazení uvnitř bloků podle tabulky
    expect(kody(r).slice(0, 2)).toEqual(["KABEL_BEZ_PRUREZU", "HLAVNI_POJISTKA_MIMO_RADU"]);
  });

  it("HLAVNI_POJISTKA_MIMO_RADU ani HLAVNI_POJISTKA bez uplne (žádný prvek hlavní pojistka)", () => {
    for (const v of [s({ menicW: 5000 }), TYPICKA]) {
      const r = ok(kontrola(v));
      expect(ma(r, "HLAVNI_POJISTKA_MIMO_RADU")).toBe(false);
      expect(ma(r, "HLAVNI_POJISTKA")).toBe(false);
    }
  });

  it("HLAVNI_POJISTKA: ok s hodnotou a = hlavniPojistkaA a proud = hlavniProudA (typicky 125 A)", () => {
    const r = ok(kontrola(U(TYPICKA)));
    expect(r.zapojeni.hlavniPojistkaA).toBe(125);
    expect(pol(r, "HLAVNI_POJISTKA")).toMatchObject({ druh: "ok", hodnoty: { a: 125, proud: r.zapojeni.hlavniProudA } });
    const prvek = kabelProjektu(r.zapojeni, "baterie-sbernice").prvky.find((x: Any) => x.typ === "hlavni-pojistka");
    expect(prvek.hodnotaA).toBe(125);
  });

  it("POJISTKA_CHYBI: okruh spotřebiče s pojistkou „zadna“ → blok s tímto kabelem, POJISTKY_U_ZDROJE zmizí", () => {
    hook.uprav = (z) => {
      kabelProjektu(z, "rozvod-lednice").pojistkaU = "zadna";
    };
    const r = ok(kontrola(U(TYPICKA)));
    expect(sch(r, "rozvod-lednice").pojistkaU).toBe("zadna");
    const p = pol(r, "POJISTKA_CHYBI");
    expect(p?.druh).toBe("blok");
    expect(p.kabely).toContain("rozvod-lednice");
    expect(p.kabely).not.toContain("baterie-sbernice");
    expect(ma(r, "POJISTKY_U_ZDROJE")).toBe(false);
  });

  it("POJISTKA_CHYBI: hlavní vedení „zadna“ bez prvku hlavní pojistka → blok; bez vypínače varování, bez bočníku", () => {
    hook.uprav = (z) => {
      kabelProjektu(z, "baterie-sbernice").prvky = [];
    };
    const r = ok(kontrola(U(TYPICKA)));
    expect(pol(r, "POJISTKA_CHYBI")).toMatchObject({ druh: "blok" });
    expect(pol(r, "POJISTKA_CHYBI").kabely).toEqual(["baterie-sbernice"]);
    expect(ma(r, "HLAVNI_POJISTKA")).toBe(false);
    expect(pol(r, "HLAVNI_VYPINAC").druh).toBe("varovani");
    expect(ma(r, "BOCNIK")).toBe(false);
  });

  it("POJISTKA_CHYBI nevyvolán: hlavní vedení „zadna“ s hlavní pojistkou, solární a AC kabely „zadna“", () => {
    const r = ok(kontrola(U(TYPICKA)));
    expect(sch(r, "baterie-sbernice").pojistkaU).toBe("zadna");
    expect(sch(r, "panel-regulator").pojistkaU).toBe("zadna");
    expect(sch(r, "sit-nabijecka").pojistkaU).toBe("zadna");
    expect(ma(r, "POJISTKA_CHYBI")).toBe(false);
    expect(ma(r, "POJISTKA_NA_SPATNE_STRANE")).toBe(false);
  });

  const SPATNE: [string, string, "od" | "do" | "obe"][] = [
    ["regulátor → přípojnice s pojistkou u regulátoru", "regulator-sbernice", "od"],
    ["booster → přípojnice s pojistkou u boosteru", "booster-sbernice", "od"],
    ["nabíječka → přípojnice s pojistkou u nabíječky", "nabijecka-sbernice", "od"],
    ["startovací baterie → booster jen u boosteru", "startovaci-booster", "do"],
    ["přípojnice → skříňka s pojistkou u skříňky", "sbernice-rozvod", "do"],
    ["přípojnice → měnič s pojistkou u měniče", "sbernice-menic", "do"],
    ["skříňka → spotřebič s pojistkou u spotřebiče", "rozvod-lednice", "do"],
  ];
  for (const [nazev, id, pojistkaU] of SPATNE)
    it(`POJISTKA_NA_SPATNE_STRANE (úplné zapojení): ${nazev}`, () => {
      hook.uprav = (z) => {
        kabelProjektu(z, id).pojistkaU = pojistkaU;
      };
      const r = ok(kontrola(U(TYPICKA)));
      expect(sch(r, id).pojistkaU).toBe(pojistkaU);
      expect(pol(r, "POJISTKA_NA_SPATNE_STRANE")).toMatchObject({ druh: "blok", kabely: [id] });
      expect(ma(r, "POJISTKY_U_ZDROJE")).toBe(false);
      if (id === "startovaci-booster") expect(ma(r, "BOOSTER_OBE_STRANY")).toBe(false);
    });

  it("POJISTKA_NA_SPATNE_STRANE nevyvolán: pojistka „obe“ vyhoví na každém konci", () => {
    hook.uprav = (z) => {
      for (const id of ["regulator-sbernice", "sbernice-rozvod", "rozvod-lednice", "sbernice-menic"]) kabelProjektu(z, id).pojistkaU = "obe";
    };
    const r = ok(kontrola(U(TYPICKA)));
    expect(ma(r, "POJISTKA_NA_SPATNE_STRANE")).toBe(false);
    expect(ma(r, "POJISTKY_U_ZDROJE")).toBe(true);
  });

  it("POJISTKA_NA_SPATNE_STRANE nevyvolán bez uplne, když nic nenabíjí (jen odběry „od“ baterie a skříňky)", () => {
    const r = ok(kontrola(s({ menicW: 800, spotrebice: [spotrebic("a", 100), spotrebic("b", 30, 10)] })));
    expect(ma(r, "POJISTKA_NA_SPATNE_STRANE")).toBe(false);
    expect(pol(r, "POJISTKY_U_ZDROJE")).toMatchObject({ druh: "ok", hodnoty: { pocet: dc(r).length } });
  });

  it("POJISTKY_U_ZDROJE: ok s počtem stejnosměrných kabelů (typická úplná: 10)", () => {
    const r = ok(kontrola(U(TYPICKA)));
    expect(dc(r)).toHaveLength(10);
    expect(pol(r, "POJISTKY_U_ZDROJE")).toMatchObject({ druh: "ok", hodnoty: { pocet: 10 } });
  });

  it("BOOSTER_OBE_STRANY: úplné zapojení s boosterem → ok; bez boosteru a bez uplne ne", () => {
    expect(pol(ok(kontrola(U(TYPICKA))), "BOOSTER_OBE_STRANY")?.druh).toBe("ok");
    expect(ma(ok(kontrola(U(s({ boosterA: 20 })))), "BOOSTER_OBE_STRANY")).toBe(true);
    expect(ma(ok(kontrola(U(MALA))), "BOOSTER_OBE_STRANY")).toBe(false);
    expect(ma(ok(kontrola(TYPICKA)), "BOOSTER_OBE_STRANY")).toBe(false);
  });

  it("POJISTKA_NAD_KABEL: měnič Smart 12/1600 s pojistkou výrobce 250 A na 70 mm² (snese 200 A) → varování", () => {
    const r = ok(kontrola(U(s({ spotrebice: [SMART1600] }))));
    const k = sch(r, "rozvod-smart1600");
    expect(k.vysledek.prurez).toBe(70);
    expect(k.vysledek.maxPojistka).toBe(200);
    expect(pol(r, "POJISTKA_NAD_KABEL")).toMatchObject({ druh: "varovani", kabely: ["rozvod-smart1600"] });
    expect(ma(r, "POJISTKY_V_MEZI")).toBe(false);
  });

  it("POJISTKA_NAD_KABEL nevyvolán: lednice Secop (pojistka výrobce 15 A na 4 mm²) → POJISTKY_V_MEZI", () => {
    const r = ok(kontrola(U(s({ spotrebice: [SECOP] }))));
    expect(sch(r, "rozvod-lednice").vysledek).toMatchObject({ prurez: 4, pojistka: 15 });
    expect(ma(r, "POJISTKA_NAD_KABEL")).toBe(false);
    expect(pol(r, "POJISTKY_V_MEZI")?.druh).toBe("ok");
  });

  it("HLAVNI_VYPINAC: úplné zapojení ok; bez uplne varování; úplné bez vypínače varování", () => {
    expect(pol(ok(kontrola(U(TYPICKA))), "HLAVNI_VYPINAC").druh).toBe("ok");
    expect(pol(ok(kontrola(TYPICKA)), "HLAVNI_VYPINAC").druh).toBe("varovani");
    hook.uprav = (z) => {
      const k = kabelProjektu(z, "baterie-sbernice");
      k.prvky = k.prvky.filter((p: Any) => p.typ !== "vypinac");
    };
    const r = ok(kontrola(U(TYPICKA)));
    expect(pol(r, "HLAVNI_VYPINAC").druh).toBe("varovani");
    expect(pol(r, "BOCNIK")?.druh).toBe("ok");
    expect(pol(r, "HLAVNI_POJISTKA")?.druh).toBe("ok");
  });

  it("BOCNIK: úplné zapojení ok; bez uplne a bez prvku bočník ne", () => {
    expect(pol(ok(kontrola(U(TYPICKA))), "BOCNIK")?.druh).toBe("ok");
    expect(ma(ok(kontrola(TYPICKA)), "BOCNIK")).toBe(false);
    hook.uprav = (z) => {
      const k = kabelProjektu(z, "baterie-sbernice");
      k.prvky = k.prvky.filter((p: Any) => p.typ !== "bocnik");
    };
    expect(ma(ok(kontrola(U(TYPICKA))), "BOCNIK")).toBe(false);
  });

  it("ODPOJOVAC_FV: úplné zapojení se solárem ok; bez soláru, bez uplne a bez prvku ne", () => {
    expect(pol(ok(kontrola(U(MALA))), "ODPOJOVAC_FV")?.druh).toBe("ok");
    expect(ma(ok(kontrola(U(s({ menicW: 500 })))), "ODPOJOVAC_FV")).toBe(false);
    expect(ma(ok(kontrola(MALA)), "ODPOJOVAC_FV")).toBe(false);
    hook.uprav = (z) => {
      kabelProjektu(z, "panel-regulator").prvky = [];
    };
    expect(ma(ok(kontrola(U(MALA))), "ODPOJOVAC_FV")).toBe(false);
  });

  it("REGULATOR_NAD_100A: 2000 Wp na 12 V (156 A z panelů) → varování s proudem z panelů; 1200 Wp ne", () => {
    const r = ok(kontrola(U(s({ solarWp: 2000 }))));
    expect(r.zapojeni.hlasky).toContain("REGULATOR_NAD_100A");
    expect(pol(r, "REGULATOR_NAD_100A")).toMatchObject({ druh: "varovani", hodnoty: { proud: r.zapojeni.proudSolaruA } });
    expect(ma(ok(kontrola(U(s({ solarWp: 1200 })))), "REGULATOR_NAD_100A")).toBe(false);
  });

  it("MENIC_NAD_150A: 2000 W na 12 V → varování s proudem měniče; 2000 W na 24 V ne", () => {
    const r = ok(kontrola(U(s({ menicW: 2000 }))));
    expect(r.zapojeni.proudMeniceA).toBeGreaterThan(150);
    expect(pol(r, "MENIC_NAD_150A")).toMatchObject({ druh: "varovani", hodnoty: { proud: r.zapojeni.proudMeniceA } });
    expect(ma(r, "KABEL_BEZ_PRUREZU")).toBe(false);
    expect(ma(ok(kontrola(U(s({ napeti: 24, menicW: 2000 })))), "MENIC_NAD_150A")).toBe(false);
  });

  it("REGULATOR_NAD_100A před MENIC_NAD_150A (pořadí pravidel uvnitř varování)", () => {
    const r = ok(kontrola(U(s({ solarWp: 2000, menicW: 2000 }))));
    const i = kody(r);
    expect(i.indexOf("REGULATOR_NAD_100A")).toBeGreaterThanOrEqual(0);
    expect(i.indexOf("REGULATOR_NAD_100A")).toBeLessThan(i.indexOf("MENIC_NAD_150A"));
  });

  it("NAD_BMS: odběr nad proudem BMS → varování s odběrem a mezí BMS", () => {
    const r = ok(kontrola(U({ ...TYPICKA, maxProudBmsA: 50 })));
    expect(r.zapojeni.nadBms).toBe(true);
    expect(pol(r, "NAD_BMS")).toMatchObject({ druh: "varovani", hodnoty: { odber: r.zapojeni.odberA, bms: 50 } });
    expect(ma(r, "BMS_ZADEJTE")).toBe(false);
  });

  it("BMS_ZADEJTE: bez proudu BMS → informace s odběrem; s proudem BMS v mezi ani jedno", () => {
    const r = ok(kontrola(U(TYPICKA)));
    expect(pol(r, "BMS_ZADEJTE")).toMatchObject({ druh: "info", hodnoty: { odber: r.zapojeni.odberA } });
    const v = ok(kontrola(U({ ...TYPICKA, maxProudBmsA: 1000 })));
    expect(v.zapojeni.nadBms).toBe(false);
    expect(ma(v, "NAD_BMS")).toBe(false);
    expect(ma(v, "BMS_ZADEJTE")).toBe(false);
  });

  it("NAD_NABIJECI: nabíjení 70 A nad 40 A → varování s nabíjením a mezí; bez meze nebo v mezi ne", () => {
    const r = ok(kontrola(U({ ...TYPICKA, maxNabijeciA: 40 })));
    expect(r.zapojeni.nadNabijeci).toBe(true);
    expect(pol(r, "NAD_NABIJECI")).toMatchObject({ druh: "varovani", hodnoty: { nabijeni: r.zapojeni.nabijeniA, max: 40 } });
    expect(pol(r, "NAD_NABIJECI").hodnoty.nabijeni).toBeCloseTo(70, 9);
    expect(ma(ok(kontrola(U(TYPICKA))), "NAD_NABIJECI")).toBe(false);
    expect(ma(ok(kontrola(U({ ...TYPICKA, maxNabijeciA: 70 }))), "NAD_NABIJECI")).toBe(false);
  });

  it("PODLE_VYROBCE: kabel spotřebiče s tabulkou výrobce → ok s jeho kabelem; bez výrobce ne", () => {
    const r = ok(kontrola(U(s({ spotrebice: [SECOP, spotrebic("svetla", 20, 10)] }))));
    expect(pol(r, "PODLE_VYROBCE")).toMatchObject({ druh: "ok", kabely: ["rozvod-lednice"] });
    expect(ma(ok(kontrola(U(TYPICKA))), "PODLE_VYROBCE")).toBe(false);
    expect(pol(ok(kontrola(U(s({ spotrebice: [SMART1600] })))), "PODLE_VYROBCE")).toMatchObject({ kabely: ["rozvod-smart1600"] });
  });
});

// =============================================================================================
describe("N dvě baterie", () => {
  it("pocetBaterii 2 → DVE_BATERIE (info) a nic jiného se nemění", () => {
    const jedna = ok(kontrola(U(TYPICKA)));
    const dve = ok(kontrola({ ...U(TYPICKA), pocetBaterii: 2 }));
    expect(pol(dve, "DVE_BATERIE")?.druh).toBe("info");
    expect(dve.polozky.filter((p: Any) => p.kod !== "DVE_BATERIE")).toEqual(jedna.polozky);
    expect(dve.souhrn).toEqual({ ...jedna.souhrn, info: jedna.souhrn.info + 1 });
    expect(dve.zapojeni).toEqual(jedna.zapojeni);
    expect(dve.kabely).toEqual(jedna.kabely);
    // DVE_BATERIE mezi BMS_ZADEJTE a STRANA_230
    const k = kody(dve);
    expect(k.indexOf("DVE_BATERIE")).toBe(k.indexOf("BMS_ZADEJTE") + 1);
    expect(k.indexOf("STRANA_230")).toBe(k.indexOf("DVE_BATERIE") + 1);
  });

  it("pocetBaterii 1 i bez něj → bez DVE_BATERIE, stejný výsledek", () => {
    const bez = ok(kontrola(U(TYPICKA)));
    const jedna = ok(kontrola({ ...U(TYPICKA), pocetBaterii: 1 }));
    expect(ma(bez, "DVE_BATERIE")).toBe(false);
    expect(jedna).toEqual(bez);
  });

  it("pocetBaterii 2 i bez uplne", () => {
    expect(ma(ok(kontrola({ ...TYPICKA, pocetBaterii: 2 })), "DVE_BATERIE")).toBe(true);
  });
});

// =============================================================================================
describe("N strana 230 V: přípojka, zásuvky, přepínač", () => {
  it("měnič a přípojka (úplné): STRANA_230 info a PREPINAC_230 ok", () => {
    const r = ok(kontrola(U(TYPICKA)));
    expect(pol(r, "STRANA_230")?.druh).toBe("info");
    expect(pol(r, "PREPINAC_230")?.druh).toBe("ok");
  });

  it("měnič bez přípojky (úplné): zásuvky 230 V → STRANA_230, bez přepínače → bez PREPINAC_230", () => {
    const r = ok(kontrola(U(s({ menicW: 1000, solarWp: 200 }))));
    expect(sch(r, "menic-zasuvky230")).toBeDefined();
    expect(ma(r, "STRANA_230")).toBe(true);
    expect(ma(r, "PREPINAC_230")).toBe(false);
  });

  it("bez měniče, jen přípojka s nabíječkou: STRANA_230, bez PREPINAC_230 (úplné i bez uplne)", () => {
    for (const v of [U(s({ nabijeckaA: 20 })), s({ nabijeckaA: 20 })]) {
      const r = ok(kontrola(v));
      expect(ma(r, "STRANA_230")).toBe(true);
      expect(ma(r, "PREPINAC_230")).toBe(false);
    }
  });

  it("bez měniče a bez přípojky: ani STRANA_230, ani PREPINAC_230", () => {
    for (const v of [U(MALA), MALA, U(ZAKLAD)]) {
      const r = ok(kontrola(v));
      expect(ma(r, "STRANA_230")).toBe(false);
      expect(ma(r, "PREPINAC_230")).toBe(false);
    }
  });

  it("měnič se zasuvky230: false a bez přípojky: žádná strana 230 V", () => {
    const r = ok(kontrola({ ...U(s({ menicW: 1000 })), zasuvky230: false }));
    expect(ma(r, "STRANA_230")).toBe(false);
    expect(ma(r, "PREPINAC_230")).toBe(false);
  });

  it("měnič bez uplne (zásuvky se nekreslí) a bez přípojky: žádná strana 230 V", () => {
    const r = ok(kontrola(s({ menicW: 1000 })));
    expect(ma(r, "STRANA_230")).toBe(false);
  });

  it("úplné zapojení s měničem a přípojkou, přepínač odebraný z kabelu k zásuvkám → bez PREPINAC_230", () => {
    hook.uprav = (z) => {
      kabelProjektu(z, "menic-zasuvky230").prvky = [];
    };
    const r = ok(kontrola(U(TYPICKA)));
    expect(ma(r, "STRANA_230")).toBe(true);
    expect(ma(r, "PREPINAC_230")).toBe(false);
  });
});

// =============================================================================================
describe("N chybný vstup: stejně jako navrhZapojeni, nikdy výjimka", () => {
  const DEVET = Array.from({ length: 9 }, (_, i) => spotrebic(`s${i}`, 10));
  const CHYBNE: [string, unknown][] = [
    ["undefined", undefined],
    ["null", null],
    ["{}", {}],
    ["napětí 48 V", { ...TYPICKA, napeti: 48 }],
    ["napětí jako text", { ...TYPICKA, napeti: "12" }],
    ["záporný měnič", { ...TYPICKA, menicW: -1 }],
    ["solár 5 Wp", { ...TYPICKA, solarWp: 5 }],
    ["baterie NaN", { ...TYPICKA, baterieAh: Number.NaN }],
    ["baterie nekonečno", { ...TYPICKA, baterieAh: Number.POSITIVE_INFINITY }],
    ["devět spotřebičů", { ...TYPICKA, spotrebice: DEVET }],
    ["délka 0", { ...TYPICKA, delky: { "rozvod-lednice": 0 } }],
    ["úplné: délka pod novým id záporná", { ...U(TYPICKA), delky: { "regulator-sbernice": -1 } }],
    ["úplné: měnič 6000 W", { ...U(TYPICKA), menicW: 6000 }],
  ];
  for (const [nazev, v] of CHYBNE)
    it(`${nazev} → NEPLATNY_VSTUP jako navrhZapojeni`, () => {
      let r: Any;
      expect(() => (r = kontrola(v))).not.toThrow();
      expect(r).toEqual(zap(v));
      expect(r.stav).toBe("chyba");
      expect(r.hlasky).toEqual(["NEPLATNY_VSTUP"]);
      expect(typeof r.pole).toBe("string");
    });

  it("pocetBaterii mimo 1 | 2 → NEPLATNY_VSTUP, pole pocetBaterii", () => {
    const chyby: string[] = [];
    for (const x of [0, 3, 1.5, -1, "2", null, Number.NaN]) {
      let r: Any;
      expect(() => (r = kontrola({ ...U(TYPICKA), pocetBaterii: x }))).not.toThrow();
      if (JSON.stringify(r) !== JSON.stringify({ stav: "chyba", hlasky: ["NEPLATNY_VSTUP"], pole: "pocetBaterii" }))
        chyby.push(`${JSON.stringify(x)} → stav ${r.stav}, DVE_BATERIE ${r.polozky ? ma(r, "DVE_BATERIE") : "-"}`);
    }
    expect(chyby).toEqual([]);
  });
});

// =============================================================================================
describe("navrhZapojeni: nové výstupy odberA a nabijeniA", () => {
  const proud = (kabely: Any[], id: string) => (kabely.find((k) => k.id === id)?.proudA as number | undefined) ?? 0;

  it("odberA = proud přívodu skříňky + měniče, nabijeniA = regulátor + booster + nabíječka (typicky 70 A)", () => {
    const z = ok(zap(TYPICKA));
    const k = navrhSchematu(z.projekt) as Any[];
    expect(z.odberA).toBeCloseTo(proud(k, "baterie-rozvod") + proud(k, "baterie-menic"), 9);
    expect(z.nabijeniA).toBeCloseTo(proud(k, "regulator-baterie") + proud(k, "booster-baterie") + proud(k, "nabijecka-baterie"), 9);
    expect(z.nabijeniA).toBeCloseTo(20 + 30 + 20, 9);
  });

  it("hlavniProudA = max(odberA, nabijeniA); nadBms = odberA > BMS; nadNabijeci = nabijeniA > max", () => {
    for (const [nazev, v] of SCENARE) {
      const z = ok(zap(bezPoctu(v)));
      expect(z.hlavniProudA, nazev).toBeCloseTo(Math.max(z.odberA, z.nabijeniA), 9);
    }
    for (const bms of [10, 50, 97, 98, 200]) {
      const z = ok(zap({ ...TYPICKA, maxProudBmsA: bms, maxNabijeciA: bms }));
      expect(z.nadBms, `BMS ${bms}`).toBe(z.odberA > bms);
      expect(z.nadNabijeci, `nabíjení ${bms}`).toBe(z.nabijeniA > bms);
    }
  });

  it("s uplne se odberA a nabijeniA nemění", () => {
    for (const v of [TYPICKA, MALA, s({ menicW: 5000 }), { ...TYPICKA, privodNaPojistky: true }]) {
      const a = ok(zap(v));
      const b = ok(zap(U(v)));
      expect(b.odberA).toEqual(a.odberA);
      expect(b.nabijeniA).toEqual(a.nabijeniA);
    }
  });

  it("prázdná sestava: obojí 0; jen spotřebiče: nabíjení 0; jen nabíječka: odběr 0", () => {
    const nic = ok(zap(ZAKLAD));
    expect(nic.odberA).toBe(0);
    expect(nic.nabijeniA).toBe(0);
    expect(ok(zap(s({ spotrebice: [spotrebic("a", 120)] }))).nabijeniA).toBe(0);
    const n = ok(zap(s({ nabijeckaA: 25 })));
    expect(n.odberA).toBe(0);
    expect(n.nabijeniA).toBeCloseTo(25, 9);
  });

  it("booster ze 12 V vozu do 24 V baterie: do nabíjení jde výstup boosteru, ne vstup", () => {
    const z = ok(zap(s({ napeti: 24, boosterA: 20, napetiVozu: 12 })));
    expect(z.nabijeniA).toBeCloseTo(20, 9);
  });
});
