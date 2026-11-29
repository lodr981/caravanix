// Testy ze zadání docs/KALKULACKY_ALFA.md, kapitola M (soběstačnost provázaná se spotřebiči).
// Psáno ze specifikace, ne z kódu. Čísla spočítána ručně v komentářích.
import { describe, expect, it } from "vitest";
import { sezonaMesice, sobestacnost, spotrebaVybranych } from "../src/index.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sv = (v: any) => spotrebaVybranych(v) as any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sob = (v: any) => sobestacnost(v) as any;
const ok = (r: any) => {
  expect(r.stav).toBe("ok");
  return r;
};
const chyba = (r: any, pole: string) => {
  expect(r).toEqual({ stav: "chyba", hlasky: ["NEPLATNY_VSTUP"], pole });
};
const pol = (leto: number, jaroPodzim: number, zima: number, zapnuto = true) => ({
  WhSezony: { leto, jaroPodzim, zima },
  zapnuto,
});

// Sada se shodami v každé sezóně a s jinými Wh v létě a v zimě:
//   i  léto  jaro/podzim  zima  zapnuto
//   0   100     300        500   ano
//   1   400     300        100   ano
//   2   999     999        999   ne
//   3   100      50        700   ano
//   4   400       0        500   ano
// sezony: léto 100+400+100+400 = 1 000; jaro/podzim 300+300+50+0 = 650; zima 500+100+700+500 = 1 800
// poradi: léto [1, 4, 0, 3] (400=400, 100=100); jaro/podzim [0, 1, 3, 4] (300=300); zima [3, 0, 4, 1] (500=500)
const SADA = [pol(100, 300, 500), pol(400, 300, 100), pol(999, 999, 999, false), pol(100, 50, 700), pol(400, 0, 500)];

describe("M – spotrebaVybranych: součty a pořadí", () => {
  it("součty po sezónách jen ze zapnutých položek", () => {
    const r = ok(sv({ polozky: SADA }));
    expect(r.sezony).toEqual({ leto: 1000, jaroPodzim: 650, zima: 1800 });
  });

  it("pořadí sestupně podle Wh dané sezóny, při shodě nižší index první, vypnuté vynechané", () => {
    const r = ok(sv({ polozky: SADA }));
    expect(r.poradi.leto).toEqual([1, 4, 0, 3]);
    expect(r.poradi.jaroPodzim).toEqual([0, 1, 3, 4]);
    expect(r.poradi.zima).toEqual([3, 0, 4, 1]);
  });

  it("zapnutá položka s 0 Wh se počítá a v pořadí je poslední", () => {
    // 0: 0/0/0 zapnuto, 1: 10/0/5 zapnuto → léto [1, 0], jaro/podzim shoda 0 = 0 → [0, 1], zima [1, 0]
    const r = ok(sv({ polozky: [pol(0, 0, 0), pol(10, 0, 5)] }));
    expect(r.sezony).toEqual({ leto: 10, jaroPodzim: 0, zima: 5 });
    expect(r.poradi).toEqual({ leto: [1, 0], jaroPodzim: [0, 1], zima: [1, 0] });
  });

  it("samé shody: pořadí je podle indexu", () => {
    const r = ok(sv({ polozky: Array.from({ length: 12 }, () => pol(70, 70, 70)) }));
    const idx = Array.from({ length: 12 }, (_, i) => i);
    expect(r.poradi).toEqual({ leto: idx, jaroPodzim: idx, zima: idx });
    expect(r.sezony).toEqual({ leto: 840, jaroPodzim: 840, zima: 840 });
  });

  it("vše vypnuté: součty 0 a prázdné pořadí", () => {
    const r = ok(sv({ polozky: [pol(100, 200, 300, false), pol(5, 5, 5, false)] }));
    expect(r.sezony).toEqual({ leto: 0, jaroPodzim: 0, zima: 0 });
    expect(r.poradi).toEqual({ leto: [], jaroPodzim: [], zima: [] });
  });

  it("desetinné Wh se sčítají přesně (bez zaokrouhlení)", () => {
    // 12,5 + 0,25 = 12,75; 1,1 + 2,2 = 3,3; 0,1 + 0,2 = 0,3
    const r = ok(sv({ polozky: [pol(12.5, 1.1, 0.1), pol(0.25, 2.2, 0.2)] }));
    expect(r.sezony.leto).toBeCloseTo(12.75, 9);
    expect(r.sezony.jaroPodzim).toBeCloseTo(3.3, 9);
    expect(r.sezony.zima).toBeCloseTo(0.3, 9);
  });

  it("vstup se nemění (pořadí položek zůstane)", () => {
    const polozky = SADA.map((p) => ({ ...p, WhSezony: { ...p.WhSezony } }));
    sv({ polozky });
    expect(polozky).toEqual(SADA);
  });
});

describe("M – spotrebaVybranych: prázdný seznam a hranice", () => {
  it("prázdný seznam: sezony 0, poradi []", () => {
    const r = ok(sv({ polozky: [] }));
    expect(r.sezony).toEqual({ leto: 0, jaroPodzim: 0, zima: 0 });
    expect(r.poradi).toEqual({ leto: [], jaroPodzim: [], zima: [] });
  });

  it("hodnoty 0 a 50 000 jsou platné", () => {
    // 0 + 50 000 = 50 000 v každé sezóně; léto: [1, 0], jaro/podzim: [0, 1], zima: [1, 0]
    const r = ok(sv({ polozky: [pol(0, 50000, 0), pol(50000, 0, 50000)] }));
    expect(r.sezony).toEqual({ leto: 50000, jaroPodzim: 50000, zima: 50000 });
    expect(r.poradi).toEqual({ leto: [1, 0], jaroPodzim: [0, 1], zima: [1, 0] });
  });

  it("těsně mimo hranice (−0,001 a 50 000,001) je NEPLATNY_VSTUP", () => {
    chyba(sv({ polozky: [pol(-0.001, 0, 0)] }), "polozky[0].WhSezony.leto");
    chyba(sv({ polozky: [pol(0, 50000.001, 0)] }), "polozky[0].WhSezony.jaroPodzim");
    chyba(sv({ polozky: [pol(0, 0, 50001)] }), "polozky[0].WhSezony.zima");
  });

  it("50 položek projde (součet může přesáhnout 50 000), 51 je NEPLATNY_VSTUP s polem polozky", () => {
    // 50 × 50 000 = 2 500 000; každá druhá vypnutá → 25 × 1 000 = 25 000
    const plne = Array.from({ length: 50 }, () => pol(50000, 50000, 50000));
    const r = ok(sv({ polozky: plne }));
    expect(r.sezony).toEqual({ leto: 2500000, jaroPodzim: 2500000, zima: 2500000 });
    expect(r.poradi.zima).toEqual(Array.from({ length: 50 }, (_, i) => i));

    const pulka = Array.from({ length: 50 }, (_, i) => pol(1000, 1000, 1000, i % 2 === 0));
    const r2 = ok(sv({ polozky: pulka }));
    expect(r2.sezony).toEqual({ leto: 25000, jaroPodzim: 25000, zima: 25000 });
    expect(r2.poradi.leto).toEqual(Array.from({ length: 25 }, (_, i) => 2 * i));

    chyba(sv({ polozky: Array.from({ length: 51 }, () => pol(1, 1, 1)) }), "polozky");
  });
});

describe("M – spotrebaVybranych: NEPLATNY_VSTUP s polem", () => {
  it("polozky chybí, není pole, je null, text nebo objekt", () => {
    chyba(sv({}), "polozky");
    chyba(sv({ polozky: null }), "polozky");
    chyba(sv({ polozky: "abc" }), "polozky");
    chyba(sv({ polozky: { 0: pol(1, 1, 1), length: 1 } }), "polozky");
    chyba(sv({ polozky: 5 }), "polozky");
  });

  it("vstup undefined nespadne, vrátí NEPLATNY_VSTUP s polem polozky", () => {
    chyba(sv(undefined), "polozky");
  });

  it("zapnuto není boolean: chybí, text, číslo, null", () => {
    chyba(sv({ polozky: [{ WhSezony: { leto: 1, jaroPodzim: 1, zima: 1 } }] }), "polozky[0].zapnuto");
    chyba(sv({ polozky: [pol(1, 1, 1), { ...pol(1, 1, 1), zapnuto: "true" }] }), "polozky[1].zapnuto");
    chyba(sv({ polozky: [pol(1, 1, 1), pol(1, 1, 1), { ...pol(1, 1, 1), zapnuto: 1 }] }), "polozky[2].zapnuto");
    chyba(sv({ polozky: [{ ...pol(1, 1, 1), zapnuto: null }] }), "polozky[0].zapnuto");
  });

  it("WhSezony.<sezona>: NaN, záporné, chybějící, text, Infinity, null", () => {
    chyba(sv({ polozky: [pol(Number.NaN, 1, 1)] }), "polozky[0].WhSezony.leto");
    chyba(sv({ polozky: [pol(1, Number.NaN, 1)] }), "polozky[0].WhSezony.jaroPodzim");
    chyba(sv({ polozky: [pol(1, 1, Number.NaN)] }), "polozky[0].WhSezony.zima");
    chyba(sv({ polozky: [pol(1, 1, 1), pol(-5, 1, 1)] }), "polozky[1].WhSezony.leto");
    chyba(sv({ polozky: [pol(1, 1, 1), pol(1, 1, -800)] }), "polozky[1].WhSezony.zima");
    chyba(sv({ polozky: [{ WhSezony: { leto: 1, zima: 1 }, zapnuto: true }] }), "polozky[0].WhSezony.jaroPodzim");
    chyba(sv({ polozky: [{ WhSezony: { leto: 1, jaroPodzim: 1 }, zapnuto: true }] }), "polozky[0].WhSezony.zima");
    chyba(sv({ polozky: [{ WhSezony: { leto: "300", jaroPodzim: 1, zima: 1 }, zapnuto: true }] }), "polozky[0].WhSezony.leto");
    chyba(sv({ polozky: [pol(1, Number.POSITIVE_INFINITY, 1)] }), "polozky[0].WhSezony.jaroPodzim");
    chyba(sv({ polozky: [{ WhSezony: { leto: 1, jaroPodzim: null, zima: 1 }, zapnuto: true }] }), "polozky[0].WhSezony.jaroPodzim");
  });

  it("celé WhSezony chybí: NEPLATNY_VSTUP s polem některé sezóny té položky", () => {
    const r = sv({ polozky: [pol(1, 1, 1), { zapnuto: true }] });
    expect(r.stav).toBe("chyba");
    expect(r.hlasky).toEqual(["NEPLATNY_VSTUP"]);
    expect(r.pole).toMatch(/^polozky\[1\]\.WhSezony\.(leto|jaroPodzim|zima)$/);
  });

  it("neplatná hodnota u vypnuté položky je také NEPLATNY_VSTUP (rozsah platí pro každou hodnotu)", () => {
    chyba(sv({ polozky: [pol(1, 1, 1), pol(1, 1, -1, false)] }), "polozky[1].WhSezony.zima");
    chyba(sv({ polozky: [pol(Number.NaN, 1, 1, false)] }), "polozky[0].WhSezony.leto");
  });

  it("položka null nespadne, vrátí NEPLATNY_VSTUP s polem té položky", () => {
    const r = sv({ polozky: [pol(1, 1, 1), null] });
    expect(r.stav).toBe("chyba");
    expect(r.hlasky).toEqual(["NEPLATNY_VSTUP"]);
    expect(r.pole).toMatch(/^polozky(\[1\]\.|$)/);
  });
});

// Tabulka: výnos 1 Wp = k Wh/den (ztráty 1). 200 Wp → výroba 200 × k Wh/den.
const K = [1, 1, 2, 3, 4, 5, 5, 4, 3, 2, 1, 1];
const DATA = { mesta: [{ id: "x", nazev: "X", kWhNaKWpDen: K }], vychoziZtraty: 0.8 };
const ZAKL = { mesto: "x", panelyWp: 200, ztratySystemu: 1, kapacitaAh: 100, napeti: 12, data: DATA };
// Ruční součty ze SADA: léto 1 000, jaro/podzim 650, zima 1 800
const RUCNE = { leto: 1000, jaroPodzim: 650, zima: 1800 };

describe("M – výstup spotrebaVybranych rovnou do sobestacnost", () => {
  it("WhDennePoSezonach = sezony dává stejný výsledek jako ručně zadané součty (zima, jaro/podzim, léto)", () => {
    const v = ok(sv({ polozky: SADA }));
    for (const mesic of [1, 4, 7, 11]) {
      const z = sezonaMesice(mesic);
      const zeSpotrebicu = sob({ ...ZAKL, mesic, WhDennePoSezonach: v.sezony, WhDenne: v.sezony[z] });
      const rucne = sob({ ...ZAKL, mesic, WhDennePoSezonach: RUCNE, WhDenne: RUCNE[z] });
      expect(zeSpotrebicu.stav).toBe("ok");
      expect(zeSpotrebicu).toEqual(rucne);
    }
  });

  it("bilancePoMesicich odpovídá součtům sezón", () => {
    // výroba 200 × k − spotřeba sezóny měsíce:
    // 1: 200−1800 = −1600, 2: 200−1800, 3: 400−650 = −250, 4: 600−650 = −50, 5: 800−1000 = −200,
    // 6: 1000−1000 = 0, 7: 0, 8: −200, 9: −50, 10: −250, 11: −1600, 12: −1600
    const v = ok(sv({ polozky: SADA }));
    const r = ok(sob({ ...ZAKL, mesic: 7, WhDennePoSezonach: v.sezony, WhDenne: v.sezony.leto }));
    const ocek = [-1600, -1600, -250, -50, -200, 0, 0, -200, -50, -250, -1600, -1600];
    r.bilancePoMesicich.forEach((b: number, i: number) => expect(b).toBeCloseTo(ocek[i]!, 6));
  });

  it("„bez největšího žrouta“: vypnutí první položky poradi zvolené sezóny sníží součty o její Wh", () => {
    const v = ok(sv({ polozky: SADA }));
    const zrout = v.poradi.zima[0]; // položka 3 (zima 700 Wh)
    expect(zrout).toBe(3);
    const bez = SADA.map((p, i) => (i === zrout ? { ...p, zapnuto: false } : p));
    const v2 = ok(sv({ polozky: bez }));
    // léto 1000 − 100 = 900, jaro/podzim 650 − 50 = 600, zima 1800 − 700 = 1100
    expect(v2.sezony).toEqual({ leto: 900, jaroPodzim: 600, zima: 1100 });
    expect(v2.poradi.zima).toEqual([0, 4, 1]);
    const s1 = ok(sob({ ...ZAKL, mesic: 1, WhDennePoSezonach: v.sezony, WhDenne: v.sezony.zima }));
    const s2 = ok(sob({ ...ZAKL, mesic: 1, WhDennePoSezonach: v2.sezony, WhDenne: v2.sezony.zima }));
    const rucne2 = sob({ ...ZAKL, mesic: 1, WhDennePoSezonach: { leto: 900, jaroPodzim: 600, zima: 1100 }, WhDenne: 1100 });
    expect(s2).toEqual(rucne2);
    // kapacitaWh = 100 × 12,8 × 0,9 = 1 152; bilance zima −1 600 → den 1 vybití (0 dní); −900 → 1 152 − 900 = 252 > 0, den 2 vybití (1 den)
    expect(s1.dnyBezPripojky).toBe(0);
    expect(s2.dnyBezPripojky).toBe(1);
  });
});
