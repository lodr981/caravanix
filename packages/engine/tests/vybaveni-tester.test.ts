// Tester (vlna 1, 29. 11. 2026): vybaveni(vstup) podle docs/KALKULACKY_ALFA.md, kapitola O,
// a navazující změna navrhZapojeni (s uplne: true nejvýš 16 okruhů, bez něj 8).
// Psáno ze zadání, ne z kódu. Očekávané hodnoty jsou spočítané ručně (výpočet v komentáři),
// vztah k bilanceSpotrebicu (kap. A, J) a navrhMenice (kap. D, I.3) se ověřuje i křížově.
import { describe, expect, it } from "vitest";
import { MAX_OKRUHU_UPLNE, bilanceSpotrebicu, navrhMenice, navrhZapojeni, vybaveni, type PolozkaVybaveni } from "../src/index.ts";

type Vstup = Parameters<typeof vybaveni>[0];
const U12 = 12.8;
const U24 = 25.6;
const VSE = ["den", "noc", "jizda", "kemp"];

/** Položka 12 V s nejmenším nutným obsahem; zbytek doplní test. */
const P = (z: Partial<PolozkaVybaveni> & { id: string }): PolozkaVybaveni => ({
  nazev: z.id,
  typ: "zasuvka",
  ks: 1,
  prikonW: 10,
  na230V: false,
  hodinDenne: 1,
  ...z,
});

function ok(vstup: Vstup) {
  const r = vybaveni(vstup);
  if (r.stav !== "ok") throw new Error(`čekal jsem ok, dostal chybu v poli ${(r as { pole?: string }).pole}`);
  return r;
}

function chyba(vstup: unknown, pole: string | RegExp) {
  const r = vybaveni(vstup as Vstup) as { stav: string; hlasky?: string[]; pole?: string };
  expect(r.stav).toBe("chyba");
  expect(r.hlasky).toEqual(["NEPLATNY_VSTUP"]);
  if (typeof pole === "string") expect(r.pole).toBe(pole);
  else expect(r.pole).toMatch(pole);
}

// ---------------------------------------------------------------------------
// Vzorová sestava (12 V, η = 0,9), vše spočítané ručně:
//  bod     svetla   6 ks × 1,7 W, 4 h (léto 2 h, zima 6 h), okruh „svetla“, úbytek 10 %
//          kus: léto 3,4 / jaro-podzim 6,8 / zima 10,2 Wh → × 6 = 20,4 / 40,8 / 61,2 Wh; proud 6 × 1,7 / 12,8
//  lamp    svetla   2 ks × 3 W, 3 h × střída 50 % = 1,5 h, okruh „svetla“, úbytek 5 %, režim noc
//          kus 4,5 Wh → × 2 = 9 Wh ve všech sezónách; proud 2 × 3 / 12,8
//  usb     usb      4 ks × 15 W, naráz 2, 2 použití × 45 min = 1,5 h, vlastní okruh, režimy den + jízda
//          kus 22,5 Wh → × 4 = 90 Wh; proud 2 × 15 / 12,8
//  lednice lednice  1 ks × 45 W, 24 h × 35 % = 8,4 h, úbytek 3 %, výrobce secop → 378 Wh; proud 45 / 12,8
//  monitor monitor  1 ks × 0,12 W, trvale (24 h), bez okruhu → 2,88 Wh; proud 0,12 / 12,8
//  boj     230 V    1 ks × 660 W, 0,5 h, velký → 330 / 0,9 Wh; proud 660 / 0,9 / 12,8
//  nb      230 V    2 ks × 60 W, naráz 1, 2 h → 2 × 120 / 0,9 Wh; proud 60 / 0,9 / 12,8
//  kav     230 V    1 ks × 1 260 W, 2 použití × 5 min = 1/6 h, velký → 210 / 0,9 Wh; proud 1 260 / 0,9 / 12,8
// ---------------------------------------------------------------------------
const SESTAVA: PolozkaVybaveni[] = [
  P({ id: "bod", typ: "svetla", ks: 6, prikonW: 1.7, hodinDenne: 4, hodinSezona: { leto: 2, zima: 6 }, okruh: "svetla", ubytekProc: 10 }),
  P({ id: "lamp", typ: "svetla", ks: 2, prikonW: 3, hodinDenne: 3, stridaProc: 50, okruh: "svetla", ubytekProc: 5, rezimy: ["noc"] }),
  P({ id: "usb", typ: "usb", ks: 4, soucasneKs: 2, prikonW: 15, hodinDenne: undefined, pouzitiDenne: 2, minutNaPouziti: 45, rezimy: ["den", "jizda"] }),
  P({ id: "lednice", typ: "lednice", prikonW: 45, hodinDenne: 24, stridaProc: 35, ubytekProc: 3, vyrobce: "secop-bd35f-bd50f" }),
  P({ id: "monitor", typ: "monitor", prikonW: 0.12, hodinDenne: undefined, trvale: true, bezOkruhu: true }),
  P({ id: "boj", typ: "bojler", na230V: true, prikonW: 660, hodinDenne: 0.5, velky: true }),
  P({ id: "nb", typ: "notebook", na230V: true, ks: 2, soucasneKs: 1, prikonW: 60, hodinDenne: 2 }),
  P({ id: "kav", typ: "kavovar", na230V: true, prikonW: 1260, hodinDenne: undefined, pouzitiDenne: 2, minutNaPouziti: 5, velky: true }),
];
const OCEKAVANE = {
  leto: [20.4, 9, 90, 378, 2.88, 330 / 0.9, 240 / 0.9, 210 / 0.9],
  jaroPodzim: [40.8, 9, 90, 378, 2.88, 330 / 0.9, 240 / 0.9, 210 / 0.9],
  zima: [61.2, 9, 90, 378, 2.88, 330 / 0.9, 240 / 0.9, 210 / 0.9],
  proud: [10.2 / U12, 6 / U12, 30 / U12, 45 / U12, 0.12 / U12, 660 / 0.9 / U12, 60 / 0.9 / U12, 1260 / 0.9 / U12],
  okruh: ["svetla", "svetla", "usb", "lednice", null, null, null, null],
};
const soucet = (a: number[]) => a.reduce((x, y) => x + y, 0);

describe("vybaveni – vzorová sestava spočítaná ručně", () => {
  const v = ok({ napeti: 12, polozky: SESTAVA });

  it("WhSezony každé položky = jeden kus × hodiny jednoho kusu × ks (230 V přes účinnost 0,9)", () => {
    expect(v.polozky).toHaveLength(8);
    v.polozky.forEach((p, i) => {
      expect(p.WhSezony.leto).toBeCloseTo(OCEKAVANE.leto[i]!, 9);
      expect(p.WhSezony.jaroPodzim).toBeCloseTo(OCEKAVANE.jaroPodzim[i]!, 9);
      expect(p.WhSezony.zima).toBeCloseTo(OCEKAVANE.zima[i]!, 9);
    });
  });

  it("WhDenne bez sezóny podle hodinDenne (bod 1,7 × 4 × 6 = 40,8 Wh) a součet", () => {
    expect(v.polozky[0]!.WhDenne).toBeCloseTo(40.8, 9);
    v.polozky.forEach((p, i) => expect(p.WhDenne).toBeCloseTo(OCEKAVANE.jaroPodzim[i]!, 9));
    expect(v.WhDenne).toBeCloseTo(soucet(OCEKAVANE.jaroPodzim), 9);
  });

  it("sezony = součet WhSezony všech položek", () => {
    expect(v.sezony.leto).toBeCloseTo(soucet(OCEKAVANE.leto), 9);
    expect(v.sezony.jaroPodzim).toBeCloseTo(soucet(OCEKAVANE.jaroPodzim), 9);
    expect(v.sezony.zima).toBeCloseTo(soucet(OCEKAVANE.zima), 9);
    // ručně: léto 20,4 + 9 + 90 + 378 + 2,88 + 366,67 + 266,67 + 233,33 = 1 366,95 Wh
    expect(v.sezony.leto).toBeCloseTo(1366.9467, 3);
  });

  it("proudA = soucasneKs × prikonW ÷ 12,8 V (230 V navíc ÷ 0,9)", () => {
    v.polozky.forEach((p, i) => expect(p.proudA).toBeCloseTo(OCEKAVANE.proud[i]!, 9));
  });

  it("okruh položky: sdílený, vlastní (= id), bez okruhu null, 230 V null", () => {
    expect(v.polozky.map((p) => p.okruh)).toEqual(OCEKAVANE.okruh);
  });

  it("okruhy v pořadí prvního výskytu, bez položek 230 V a bez bezOkruhu", () => {
    expect(v.okruhy.map((o) => o.id)).toEqual(["svetla", "usb", "lednice"]);
  });

  it("okruh „svetla“: položky, Σ souběžných příkonů 6 × 1,7 + 2 × 3 = 16,2 W, nejpřísnější úbytek 5 %, společný typ, sjednocené režimy", () => {
    const o = v.okruhy[0]!;
    expect(o.polozky).toEqual(["bod", "lamp"]);
    expect(o.prikonW).toBeCloseTo(16.2, 9);
    expect(o.ubytekProc).toBe(5);
    expect(o.typ).toBe("svetla");
    expect(o.rezimy).toEqual(VSE);
    expect(o.vyrobce).toBeUndefined();
  });

  it("okruh „usb“: příkon jen souběžných kusů 2 × 15 = 30 W, výchozí úbytek 5 %, režimy den + jízda", () => {
    expect(v.okruhy[1]).toMatchObject({ id: "usb", polozky: ["usb"], ubytekProc: 5, typ: "usb", rezimy: ["den", "jizda"] });
    expect(v.okruhy[1]!.prikonW).toBeCloseTo(30, 9);
    expect(v.okruhy[1]!.vyrobce).toBeUndefined();
  });

  it("okruh „lednice“: jediná položka s 1 ks a výrobcem → vyrobce se předá", () => {
    expect(v.okruhy[2]).toMatchObject({ id: "lednice", polozky: ["lednice"], ubytekProc: 3, typ: "lednice", rezimy: VSE, vyrobce: "secop-bd35f-bd50f" });
    expect(v.okruhy[2]!.prikonW).toBeCloseTo(45, 9);
  });

  it("menic230 = pořád + jeden velký: trvalý 60 + max(660, 1 260) = 1 320 W, špička bez rozběhu 1 320 W, proud 1 320 / 0,9 / 12,8", () => {
    expect(v.menic230).not.toBeNull();
    expect(v.menic230!.trvalyVykonW).toBeCloseTo(1320, 9);
    expect(v.menic230!.spickaW).toBeCloseTo(1320, 9);
    expect(v.menic230!.proudZBaterie).toBeCloseTo(1320 / 0.9 / U12, 9);
    expect(v.menic230!.proudZBaterie).toBeCloseTo(114.5833, 3);
  });
});

describe("vybaveni – vztah k bilanceSpotrebicu (kap. A a J)", () => {
  it("každá položka: WhSezony = bilanceSpotrebicu(jeden kus).WhSezony × ks a proudA = proud × soucasneKs", () => {
    const v = ok({ napeti: 12, polozky: SESTAVA });
    SESTAVA.forEach((s, i) => {
      const b = bilanceSpotrebicu({
        napeti: 12,
        polozky: [{ prikonW: s.prikonW, na230V: s.na230V, hodinDenne: s.hodinDenne, hodinSezona: s.hodinSezona, stridaProc: s.stridaProc, pouzitiDenne: s.pouzitiDenne, minutNaPouziti: s.minutNaPouziti, trvale: s.trvale }],
      });
      if (b.stav !== "ok") throw new Error(`bilance položky ${i}`);
      const bp = b.polozky[0]!;
      for (const z of ["leto", "jaroPodzim", "zima"] as const) expect(v.polozky[i]!.WhSezony[z]).toBeCloseTo(bp.WhSezony[z] * s.ks, 9);
      expect(v.polozky[i]!.WhDenne).toBeCloseTo(bp.WhZBaterie * s.ks, 9);
      expect(v.polozky[i]!.proudA).toBeCloseTo(bp.proud * (s.soucasneKs ?? s.ks), 9);
    });
  });

  it("součty sezón = bilanceSpotrebicu celé sestavy s příkonem × ks (energie je v příkonu lineární)", () => {
    const v = ok({ napeti: 12, polozky: SESTAVA });
    const b = bilanceSpotrebicu({
      napeti: 12,
      polozky: SESTAVA.map((s) => ({ prikonW: s.prikonW * s.ks, na230V: s.na230V, hodinDenne: s.hodinDenne, hodinSezona: s.hodinSezona, stridaProc: s.stridaProc, pouzitiDenne: s.pouzitiDenne, minutNaPouziti: s.minutNaPouziti, trvale: s.trvale })),
    });
    if (b.stav !== "ok") throw new Error();
    for (const z of ["leto", "jaroPodzim", "zima"] as const) expect(v.sezony[z]).toBeCloseTo(b.sezony[z].WhDenne, 9);
    expect(v.WhDenne).toBeCloseTo(b.WhDenne, 9);
  });

  it("hodiny jsou na jeden kus: 3 ks × 10 W × 2 h = 60 Wh, ne 20 Wh", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "a", ks: 3, prikonW: 10, hodinDenne: 2 })] });
    expect(v.polozky[0]!.WhDenne).toBeCloseTo(60, 9);
    expect(v.WhDenne).toBeCloseTo(60, 9);
  });

  it("soucasneKs mění proud a příkon okruhu, ne energii: 4 ks × 5 W × 3 h = 60 Wh i při 1 kusu naráz", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "a", ks: 4, soucasneKs: 1, prikonW: 5, hodinDenne: 3 })] });
    expect(v.polozky[0]!.WhDenne).toBeCloseTo(60, 9);
    expect(v.polozky[0]!.proudA).toBeCloseTo(5 / U12, 9);
    expect(v.okruhy[0]!.prikonW).toBeCloseTo(5, 9);
  });

  it("výchozí soucasneKs = ks: 4 ks × 5 W → proud 20 / 12,8 A, okruh 20 W", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "a", ks: 4, prikonW: 5 })] });
    expect(v.polozky[0]!.proudA).toBeCloseTo(20 / U12, 9);
    expect(v.okruhy[0]!.prikonW).toBeCloseTo(20, 9);
  });

  it("sezona zima: WhDenne položky i celku = zimní hodnota (bod 61,2 Wh)", () => {
    const v = ok({ napeti: 12, polozky: SESTAVA, sezona: "zima" });
    expect(v.polozky[0]!.WhDenne).toBeCloseTo(61.2, 9);
    v.polozky.forEach((p) => expect(p.WhDenne).toBeCloseTo(p.WhSezony.zima, 9));
    expect(v.WhDenne).toBeCloseTo(v.sezony.zima, 9);
  });

  it("sezona léto: WhDenne = letní součet", () => {
    const v = ok({ napeti: 12, polozky: SESTAVA, sezona: "leto" });
    expect(v.WhDenne).toBeCloseTo(soucet(OCEKAVANE.leto), 9);
  });

  it("trvalý odběr nepotřebuje hodinDenne a běží 24 h ve všech sezónách: 2 ks × 0,5 W → 24 Wh", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "alarm", ks: 2, prikonW: 0.5, hodinDenne: undefined, trvale: true })], sezona: "leto" });
    expect(v.polozky[0]!.WhSezony).toEqual({ leto: 24, jaroPodzim: 24, zima: 24 });
    expect(v.WhDenne).toBeCloseTo(24, 9);
  });

  it("vlastní účinnost měniče 0,8: 230 V 100 W × 1 h → 125 Wh, proud 100 / 0,8 / 12,8; 12 V položka beze změny", () => {
    const v = ok({ napeti: 12, ucinnostMenice: 0.8, polozky: [P({ id: "tv", na230V: true, prikonW: 100, hodinDenne: 1 }), P({ id: "l", prikonW: 10, hodinDenne: 1 })] });
    expect(v.polozky[0]!.WhDenne).toBeCloseTo(125, 9);
    expect(v.polozky[0]!.proudA).toBeCloseTo(100 / 0.8 / U12, 9);
    expect(v.polozky[1]!.WhDenne).toBeCloseTo(10, 9);
    expect(v.menic230!.proudZBaterie).toBeCloseTo(100 / 0.8 / U12, 9);
  });

  it("24 V: proud položky ÷ 25,6 V, měnič ÷ 0,9 ÷ 25,6 V", () => {
    const v = ok({ napeti: 24, polozky: [P({ id: "c", ks: 2, prikonW: 64 }), P({ id: "kav", na230V: true, prikonW: 1152, velky: true })] });
    expect(v.polozky[0]!.proudA).toBeCloseTo(128 / U24, 9); // 5 A
    expect(v.polozky[0]!.proudA).toBeCloseTo(5, 9);
    expect(v.polozky[1]!.proudA).toBeCloseTo(1152 / 0.9 / U24, 9); // 50 A
    expect(v.menic230!.proudZBaterie).toBeCloseTo(50, 9);
  });
});

describe("vybaveni – okruhy", () => {
  it("pořadí prvního výskytu: b, a, b, vlastní c → [b, a, c]", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "x1", okruh: "b" }), P({ id: "x2", okruh: "a" }), P({ id: "x3", okruh: "b" }), P({ id: "c" })] });
    expect(v.okruhy.map((o) => o.id)).toEqual(["b", "a", "c"]);
    expect(v.okruhy[0]!.polozky).toEqual(["x1", "x3"]);
    expect(v.okruhy[0]!.prikonW).toBeCloseTo(20, 9);
  });

  it("různé typy v okruhu → typ „okruh“", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "u", typ: "usb", okruh: "k" }), P({ id: "t", typ: "televize", okruh: "k" })] });
    expect(v.okruhy[0]!.typ).toBe("okruh");
  });

  it("nejpřísnější úbytek: 10 % + výchozí (5 %) → 5 %; 10 % + 3 % → 3 %", () => {
    const a = ok({ napeti: 12, polozky: [P({ id: "s", ubytekProc: 10, okruh: "k" }), P({ id: "z", okruh: "k" })] });
    expect(a.okruhy[0]!.ubytekProc).toBe(5);
    const b = ok({ napeti: 12, polozky: [P({ id: "s", ubytekProc: 10, okruh: "k" }), P({ id: "z", ubytekProc: 3, okruh: "k" })] });
    expect(b.okruhy[0]!.ubytekProc).toBe(3);
  });

  it("samostatná položka bez úbytku má okruh s 5 % a všemi čtyřmi režimy", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "a" })] });
    expect(v.okruhy).toEqual([expect.objectContaining({ id: "a", polozky: ["a"], ubytekProc: 5, typ: "zasuvka", rezimy: VSE })]);
  });

  it("sjednocení režimů v pevném pořadí: [kemp, den] + [jizda] → [den, jizda, kemp]", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "a", okruh: "k", rezimy: ["kemp", "den"] }), P({ id: "b", okruh: "k", rezimy: ["jizda"] })] });
    expect(v.okruhy[0]!.rezimy).toEqual(["den", "jizda", "kemp"]);
  });

  it("bezOkruhu: jen spotřeba, okruh null a žádný okruh ve skříňce (ani s vyplněným okruh)", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "mon", prikonW: 0.2, bezOkruhu: true, okruh: "k" }), P({ id: "nap", prikonW: 1, bezOkruhu: true })] });
    expect(v.polozky.map((p) => p.okruh)).toEqual([null, null]);
    expect(v.okruhy).toEqual([]);
    expect(v.WhDenne).toBeCloseTo(1.2, 9);
  });

  it("230 V položka s vyplněným okruh nedostane okruh (okruh je jen 12 V)", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "tv", na230V: true, prikonW: 80, okruh: "k" })] });
    expect(v.polozky[0]!.okruh).toBeNull();
    expect(v.okruhy).toEqual([]);
  });
});

describe("vybaveni – výrobce jen u jednoho kusu", () => {
  it("jediná položka, 1 ks → vyrobce", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "l", prikonW: 45, vyrobce: "secop-bd35f-bd50f" })] });
    expect(v.okruhy[0]!.vyrobce).toBe("secop-bd35f-bd50f");
  });

  it("jediná položka, 2 ks → bez výrobce (tabulka platí pro jeden přístroj)", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "c", ks: 2, prikonW: 50, vyrobce: "shurflo-4008" })] });
    expect(v.okruhy[0]!.vyrobce).toBeUndefined();
  });

  it("2 ks, naráz jen 1 → pořád bez výrobce (rozhoduje ks, ne soucasneKs)", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "c", ks: 2, soucasneKs: 1, prikonW: 50, vyrobce: "shurflo-4008" })] });
    expect(v.okruhy[0]!.vyrobce).toBeUndefined();
  });

  it("okruh ze dvou položek, jedna s výrobcem a 1 ks → bez výrobce", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "l", prikonW: 45, vyrobce: "secop-bd35f-bd50f", okruh: "k" }), P({ id: "s", prikonW: 5, okruh: "k" })] });
    expect(v.okruhy[0]!.vyrobce).toBeUndefined();
  });
});

describe("vybaveni – měnič „pořád + jeden velký“ přes navrhMenice", () => {
  const menic = (polozky: PolozkaVybaveni[], napeti: 12 | 24 = 12) => ok({ napeti, polozky }).menic230;

  it("bez položek 230 V je menic230 null (i když jsou 12 V položky)", () => {
    expect(menic([P({ id: "a" })])).toBeNull();
  });

  it("jen „pořád“: trvalý = Σ soucasneKs × prikonW = 2 × 30 + 100 = 160 W", () => {
    const m = menic([P({ id: "nb", na230V: true, ks: 3, soucasneKs: 2, prikonW: 30 }), P({ id: "tv", na230V: true, prikonW: 100 })]);
    expect(m!.trvalyVykonW).toBeCloseTo(160, 9);
    expect(m!.spickaW).toBeCloseTo(160, 9);
    expect(m!.proudZBaterie).toBeCloseTo(160 / 0.9 / U12, 9);
  });

  it("jen velké: trvalý = největší velký (1 260 W), ne součet", () => {
    const m = menic([P({ id: "b", na230V: true, prikonW: 660, velky: true }), P({ id: "k", na230V: true, prikonW: 1260, velky: true })]);
    expect(m!.trvalyVykonW).toBeCloseTo(1260, 9);
  });

  it("velký se 2 kusy naráz počítá jako jeden velký 2 × 500 = 1 000 W, k tomu pořád 50 W", () => {
    const m = menic([P({ id: "t", na230V: true, ks: 2, soucasneKs: 2, prikonW: 500, velky: true }), P({ id: "n", na230V: true, prikonW: 50 })]);
    expect(m!.trvalyVykonW).toBeCloseTo(1050, 9);
  });

  it("výchozí velky = false: dva spotřebiče bez velky se sčítají (700 + 800 = 1 500 W)", () => {
    const m = menic([P({ id: "a", na230V: true, prikonW: 700 }), P({ id: "b", na230V: true, prikonW: 800 })]);
    expect(m!.trvalyVykonW).toBeCloseTo(1500, 9);
  });

  it("výsledek = navrhMenice(model porad-jeden, porad = !velky, příkon = soucasneKs × prikonW), 12 i 24 V", () => {
    for (const napeti of [12, 24] as const) {
      const polozky = SESTAVA.filter((s) => s.na230V);
      const m = menic(polozky, napeti);
      const n = navrhMenice({
        napeti,
        model: "porad-jeden",
        spotrebice: polozky.map((s) => ({ prikonW: (s.soucasneKs ?? s.ks) * s.prikonW, porad: !s.velky })),
      });
      if (n.stav !== "ok") throw new Error();
      expect(m!.trvalyVykonW).toBeCloseTo(n.trvalyVykonW, 9);
      expect(m!.spickaW).toBeCloseTo(n.spickaW, 9);
      expect(m!.proudZBaterie).toBeCloseTo(n.proudZBaterie, 9);
    }
  });

  it("12 V položky do měniče nevstupují", () => {
    const m = menic([P({ id: "a", prikonW: 2000 }), P({ id: "tv", na230V: true, prikonW: 100 })]);
    expect(m!.trvalyVykonW).toBeCloseTo(100, 9);
  });
});

describe("vybaveni – hrany rozsahů (projdou)", () => {
  it("prázdný seznam: nuly, žádné okruhy, menic230 null", () => {
    const v = ok({ napeti: 12, polozky: [] });
    expect(v.polozky).toEqual([]);
    expect(v.sezony).toEqual({ leto: 0, jaroPodzim: 0, zima: 0 });
    expect(v.WhDenne).toBe(0);
    expect(v.okruhy).toEqual([]);
    expect(v.menic230).toBeNull();
  });

  it("60 položek projde", () => {
    expect(vybaveni({ napeti: 12, polozky: Array.from({ length: 60 }, (_, i) => P({ id: `p${i}` })) }).stav).toBe("ok");
  });

  it("ks 50 a soucasneKs = ks projde", () => {
    const v = ok({ napeti: 12, polozky: [P({ id: "led", ks: 50, soucasneKs: 50, prikonW: 0.5 })] });
    expect(v.okruhy[0]!.prikonW).toBeCloseTo(25, 9);
  });

  it("příkon 12 V 0,1 a 3 000 W, 230 V 5 000 W projde", () => {
    expect(vybaveni({ napeti: 12, polozky: [P({ id: "a", prikonW: 0.1 }), P({ id: "b", prikonW: 3000 }), P({ id: "c", na230V: true, prikonW: 5000 })] }).stav).toBe("ok");
  });

  it("úbytek 3, 5 i 10 % projde", () => {
    expect(vybaveni({ napeti: 12, polozky: [P({ id: "a", ubytekProc: 3 }), P({ id: "b", ubytekProc: 5 }), P({ id: "c", ubytekProc: 10 })] }).stav).toBe("ok");
  });
});

describe("vybaveni – chybné vstupy → NEPLATNY_VSTUP s polem, nikdy výjimka", () => {
  it("undefined, null, {} → chyba (pole napeti)", () => {
    for (const v of [undefined, null]) {
      const r = vybaveni(v as never) as { stav: string; hlasky?: string[] };
      expect(r.stav).toBe("chyba");
      expect(r.hlasky).toEqual(["NEPLATNY_VSTUP"]);
    }
    chyba({}, "napeti");
  });

  it("napětí 48 nebo text → pole napeti", () => {
    chyba({ napeti: 48, polozky: [] }, "napeti");
    chyba({ napeti: "12", polozky: [] }, "napeti");
  });

  it("polozky chybí, text nebo 61 položek → pole polozky", () => {
    chyba({ napeti: 12 }, "polozky");
    chyba({ napeti: 12, polozky: "lednice" }, "polozky");
    chyba({ napeti: 12, polozky: Array.from({ length: 61 }, (_, i) => P({ id: `p${i}` })) }, "polozky");
  });

  it("neplatná sezóna a účinnost měniče", () => {
    chyba({ napeti: 12, polozky: [P({ id: "a" })], sezona: "jaro" }, "sezona");
    chyba({ napeti: 12, polozky: [P({ id: "a" })], ucinnostMenice: 0.4 }, "ucinnostMenice");
    chyba({ napeti: 12, polozky: [P({ id: "a" })], ucinnostMenice: 1.1 }, "ucinnostMenice");
    chyba({ napeti: 12, polozky: [P({ id: "a" })], ucinnostMenice: Number.NaN }, "ucinnostMenice");
  });

  it("id prázdné, chybí nebo se opakuje (hlásí se druhý výskyt)", () => {
    chyba({ napeti: 12, polozky: [P({ id: "" })] }, "polozky[0].id");
    chyba({ napeti: 12, polozky: [P({ id: "a" }), { ...P({ id: "x" }), id: undefined }] }, "polozky[1].id");
    chyba({ napeti: 12, polozky: [P({ id: "a" }), P({ id: "b" }), P({ id: "a" })] }, "polozky[2].id");
  });

  it("položka null → chyba s polem té položky", () => {
    chyba({ napeti: 12, polozky: [P({ id: "a" }), null] }, /^polozky\[1\]/);
  });

  it("ks: 0, 51, 1,5, text → pole polozky[i].ks", () => {
    chyba({ napeti: 12, polozky: [P({ id: "a", ks: 0 })] }, "polozky[0].ks");
    chyba({ napeti: 12, polozky: [P({ id: "a" }), P({ id: "b", ks: 51 })] }, "polozky[1].ks");
    chyba({ napeti: 12, polozky: [P({ id: "a", ks: 1.5 })] }, "polozky[0].ks");
    chyba({ napeti: 12, polozky: [P({ id: "a", ks: "2" as never })] }, "polozky[0].ks");
  });

  it("soucasneKs: 0, větší než ks, necelé → pole polozky[i].soucasneKs", () => {
    chyba({ napeti: 12, polozky: [P({ id: "a", ks: 3, soucasneKs: 0 })] }, "polozky[0].soucasneKs");
    chyba({ napeti: 12, polozky: [P({ id: "a", ks: 3, soucasneKs: 4 })] }, "polozky[0].soucasneKs");
    chyba({ napeti: 12, polozky: [P({ id: "a", ks: 3, soucasneKs: 1.5 })] }, "polozky[0].soucasneKs");
  });

  it("příkon mimo rozsah: 12 V 0 / 0,09 / 3 000,1 / NaN / Infinity / text, 230 V 5 000,1", () => {
    for (const prikonW of [0, 0.09, 3000.1, Number.NaN, Number.POSITIVE_INFINITY, "10" as never, -5]) {
      chyba({ napeti: 12, polozky: [P({ id: "a", prikonW })] }, "polozky[0].prikonW");
    }
    chyba({ napeti: 12, polozky: [P({ id: "a", na230V: true, prikonW: 5000.1 })] }, "polozky[0].prikonW");
    chyba({ napeti: 12, polozky: [P({ id: "a", na230V: true, prikonW: 0 })] }, "polozky[0].prikonW");
  });

  it("na230V není boolean → pole polozky[i].na230V", () => {
    chyba({ napeti: 12, polozky: [P({ id: "a", na230V: "ano" as never })] }, "polozky[0].na230V");
    chyba({ napeti: 12, polozky: [{ ...P({ id: "a" }), na230V: undefined }] }, "polozky[0].na230V");
  });

  it("12 V pole: úbytek 4 %, prázdný okruh, bezOkruhu není boolean", () => {
    chyba({ napeti: 12, polozky: [P({ id: "a", ubytekProc: 4 as never })] }, "polozky[0].ubytekProc");
    chyba({ napeti: 12, polozky: [P({ id: "a", okruh: "" })] }, "polozky[0].okruh");
    chyba({ napeti: 12, polozky: [P({ id: "a", bezOkruhu: "ano" as never })] }, "polozky[0].bezOkruhu");
  });

  it("výrobce, který není v doporučeních výrobců → pole polozky[i].vyrobce", () => {
    chyba({ napeti: 12, polozky: [P({ id: "a" }), P({ id: "l", vyrobce: "neexistuje" })] }, "polozky[1].vyrobce");
  });

  it("230 V: velky není boolean → pole polozky[i].velky", () => {
    chyba({ napeti: 12, polozky: [P({ id: "a", na230V: true, prikonW: 500, velky: 1 as never })] }, "polozky[0].velky");
  });

  it("neznámý režim → pole polozky[i].rezimy", () => {
    chyba({ napeti: 12, polozky: [P({ id: "a", rezimy: ["den", "vikend" as never] })] }, "polozky[0].rezimy");
  });

  it("chyby hodin hlásí bilanceSpotrebicu se stejným indexem položky", () => {
    chyba({ napeti: 12, polozky: [P({ id: "a" }), P({ id: "b" }), P({ id: "c", hodinDenne: 25 })] }, "polozky[2].hodinDenne");
    chyba({ napeti: 12, polozky: [P({ id: "a" }), P({ id: "b", hodinDenne: undefined })] }, "polozky[1].hodinDenne");
    chyba({ napeti: 12, polozky: [P({ id: "a" }), P({ id: "b", hodinSezona: { zima: 30 } })] }, "polozky[1].hodinSezona.zima");
    chyba({ napeti: 12, polozky: [P({ id: "a", stridaProc: 150 })] }, "polozky[0].stridaProc");
    // 10 použití × 200 min = 33,3 h > 24 h
    chyba({ napeti: 12, polozky: [P({ id: "a" }), P({ id: "b", hodinDenne: undefined, pouzitiDenne: 10, minutNaPouziti: 200 })] }, "polozky[1].minutNaPouziti");
    // použití bez minut: obě pole jsou pak povinná
    chyba({ napeti: 12, polozky: [P({ id: "a", hodinDenne: undefined, pouzitiDenne: 2 })] }, "polozky[0].minutNaPouziti");
  });

  it("chyby hodin u položky 230 V mají také její index", () => {
    chyba({ napeti: 12, polozky: [P({ id: "a" }), P({ id: "tv", na230V: true, prikonW: 100, hodinDenne: -1 })] }, "polozky[1].hodinDenne");
  });
});

// ---------------------------------------------------------------------------
// navrhZapojeni: s uplne: true nejvýš 16 okruhů (MAX_OKRUHU_UPLNE), bez něj dál nejvýš 8.
// ---------------------------------------------------------------------------
describe("navrhZapojeni – počet okruhů (kap. O a H.1)", () => {
  const ZAKLAD = { napeti: 12 as const, baterieAh: 100, solarWp: 0, boosterA: 0, nabijeckaA: 0, menicW: 0 };
  const sp = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `s${i}`, typ: "zasuvka", nazev: `S${i}`, prikonW: 10, ubytekProc: 5 as const, rezimy: ["den" as const] }));
  const pole = (r: unknown) => (r as { pole?: string }).pole;

  it("MAX_OKRUHU_UPLNE = 16", () => {
    expect(MAX_OKRUHU_UPLNE).toBe(16);
  });

  it("úplné: 16 projde, 17 → NEPLATNY_VSTUP s polem spotrebice", () => {
    expect(navrhZapojeni({ ...ZAKLAD, uplne: true, spotrebice: sp(16) }).stav).toBe("ok");
    const r = navrhZapojeni({ ...ZAKLAD, uplne: true, spotrebice: sp(17) });
    expect(r).toMatchObject({ stav: "chyba", hlasky: ["NEPLATNY_VSTUP"] });
    expect(pole(r)).toBe("spotrebice");
  });

  it("zjednodušené: 8 projde, 9 → NEPLATNY_VSTUP s polem spotrebice", () => {
    expect(navrhZapojeni({ ...ZAKLAD, spotrebice: sp(8) }).stav).toBe("ok");
    const r = navrhZapojeni({ ...ZAKLAD, spotrebice: sp(9) });
    expect(r).toMatchObject({ stav: "chyba", hlasky: ["NEPLATNY_VSTUP"] });
    expect(pole(r)).toBe("spotrebice");
  });

  it("uplne: false se chová jako zjednodušené (9 → chyba)", () => {
    expect(navrhZapojeni({ ...ZAKLAD, uplne: false, spotrebice: sp(9) }).stav).toBe("chyba");
  });

  it("úplné, 24 V: 16 projde, 17 ne", () => {
    expect(navrhZapojeni({ ...ZAKLAD, napeti: 24, uplne: true, spotrebice: sp(16) }).stav).toBe("ok");
    expect(navrhZapojeni({ ...ZAKLAD, napeti: 24, uplne: true, spotrebice: sp(17) }).stav).toBe("chyba");
  });

  it("vybaveni → zapojení: 24 položek, 4 bez okruhu, ve 16 okruzích → úplné zapojení projde a každý okruh má svůj kabel s příkonem, úbytkem, režimy a výrobcem", () => {
    const polozky: PolozkaVybaveni[] = [
      ...Array.from({ length: 8 }, (_, i) => P({ id: `led${i}`, typ: "svetla", ks: 4, prikonW: 1.5, okruh: `svetla${i % 4}`, ubytekProc: 10, rezimy: ["noc"] })),
      ...Array.from({ length: 11 }, (_, i) => P({ id: `z${i}`, ks: 2, soucasneKs: 1, prikonW: 12 })),
      P({ id: "lednice", typ: "lednice", prikonW: 45, hodinDenne: 24, stridaProc: 35, ubytekProc: 3, vyrobce: "secop-bd35f-bd50f" }),
      ...Array.from({ length: 4 }, (_, i) => P({ id: `mon${i}`, prikonW: 0.1, bezOkruhu: true })),
    ];
    const v = ok({ napeti: 12, polozky });
    expect(v.okruhy).toHaveLength(16);
    const spotrebice = v.okruhy.map((o) => ({ ...o, nazev: o.id }));
    const z = navrhZapojeni({ ...ZAKLAD, uplne: true, spotrebice });
    if (z.stav !== "ok") throw new Error(`zapojení: ${pole(z)}`);
    for (const o of v.okruhy) {
      expect(z.projekt.komponenty.some((k) => k.id === o.id)).toBe(true);
      const kabel = z.projekt.kabely.find((k) => k.do === o.id);
      expect(kabel, `kabel k okruhu ${o.id}`).toBeDefined();
      expect(kabel!.prikonW).toBeCloseTo(o.prikonW, 9);
      expect(kabel!.ubytekProc).toBe(o.ubytekProc);
      expect(kabel!.rezimy).toEqual(o.rezimy);
      expect(kabel!.vyrobce).toBe(o.vyrobce);
    }
    // okruh svetla0 = led0 + led4: 2 × 4 × 1,5 = 12 W, úbytek 10 %, režim noc
    expect(v.okruhy[0]).toMatchObject({ id: "svetla0", polozky: ["led0", "led4"], ubytekProc: 10, rezimy: ["noc"], typ: "svetla" });
    expect(v.okruhy[0]!.prikonW).toBeCloseTo(12, 9);
    // stejné okruhy bez uplne neprojdou (16 > 8)
    expect(navrhZapojeni({ ...ZAKLAD, spotrebice }).stav).toBe("chyba");
  });
});
