// Společné vybavení (kap. O, napsal hlavní vlákno): kusy, okruhy, sezóny, měnič, návaznost na zapojení.
import { describe, expect, it } from "vitest";
import { bilanceSpotrebicu, navrhZapojeni, vybaveni, type PolozkaVybaveni } from "../src/index.ts";

const P = (z: Partial<PolozkaVybaveni> & { id: string }): PolozkaVybaveni => ({ nazev: z.id, typ: "zasuvka", ks: 1, prikonW: 10, na230V: false, hodinDenne: 1, ...z });

describe("vybaveni", () => {
  it("energie = bilance jednoho kusu × ks, po sezónách", () => {
    const v = vybaveni({ napeti: 12, polozky: [P({ id: "a", ks: 6, prikonW: 1.7, hodinDenne: 4, hodinSezona: { zima: 6 } })] });
    if (v.stav !== "ok") throw new Error();
    const b = bilanceSpotrebicu({ napeti: 12, polozky: [{ prikonW: 1.7, na230V: false, hodinDenne: 4, hodinSezona: { zima: 6 } }] });
    if (b.stav !== "ok") throw new Error();
    expect(v.polozky[0]!.WhSezony.leto).toBeCloseTo(b.polozky[0]!.WhSezony.leto * 6, 9);
    expect(v.sezony.zima).toBeCloseTo(1.7 * 6 * 6, 9);
  });

  it("okruhy: sdílený okruh sečte souběžné příkony, nejpřísnější úbytek, typ okruh při různých typech", () => {
    const v = vybaveni({ napeti: 12, polozky: [
      P({ id: "bod", typ: "svetla", ks: 6, prikonW: 1.7, okruh: "s", ubytekProc: 10 }),
      P({ id: "lamp", typ: "svetla", ks: 2, prikonW: 3, okruh: "s", ubytekProc: 5 }),
      P({ id: "usb", typ: "usb", ks: 3, prikonW: 20, soucasneKs: 2, okruh: "s2" }),
      P({ id: "tv", typ: "televize", prikonW: 15, okruh: "s2", ubytekProc: 3 }),
    ] });
    if (v.stav !== "ok") throw new Error();
    expect(v.okruhy.map((o) => o.id)).toEqual(["s", "s2"]);
    expect(v.okruhy[0]).toMatchObject({ prikonW: 16.2, ubytekProc: 5, typ: "svetla", polozky: ["bod", "lamp"] });
    expect(v.okruhy[1]).toMatchObject({ prikonW: 55, ubytekProc: 3, typ: "okruh" });
  });

  it("výrobce jen u okruhu s jediným kusem", () => {
    const v = vybaveni({ napeti: 12, polozky: [P({ id: "l", vyrobce: "secop-bd35f-bd50f" }), P({ id: "c", ks: 2, vyrobce: "lilie" })] });
    if (v.stav !== "ok") throw new Error();
    expect(v.okruhy[0]!.vyrobce).toBe("secop-bd35f-bd50f");
    expect(v.okruhy[1]!.vyrobce).toBeUndefined();
  });

  it("230 V: bez okruhu, měnič pořád + jeden velký", () => {
    const v = vybaveni({ napeti: 12, polozky: [
      P({ id: "nb", na230V: true, ks: 2, prikonW: 30 }),
      P({ id: "boj", na230V: true, prikonW: 660, velky: true }),
      P({ id: "kav", na230V: true, prikonW: 1260, velky: true }),
    ] });
    if (v.stav !== "ok") throw new Error();
    expect(v.okruhy).toEqual([]);
    expect(v.polozky.every((p) => p.okruh === null)).toBe(true);
    expect(v.menic230!.trvalyVykonW).toBeCloseTo(60 + 1260, 9);
  });

  it("prázdný seznam a chyby vstupu", () => {
    expect(vybaveni({ napeti: 12, polozky: [] })).toMatchObject({ stav: "ok", WhDenne: 0, okruhy: [], menic230: null });
    expect(vybaveni({ napeti: 12, polozky: [P({ id: "a", ks: 0 })] })).toMatchObject({ pole: "polozky[0].ks" });
    expect(vybaveni({ napeti: 12, polozky: [P({ id: "a", ks: 2, soucasneKs: 3 })] })).toMatchObject({ pole: "polozky[0].soucasneKs" });
    expect(vybaveni({ napeti: 12, polozky: [P({ id: "a" }), P({ id: "a" })] })).toMatchObject({ pole: "polozky[1].id" });
    expect(vybaveni({ napeti: 12, polozky: [P({ id: "a", hodinDenne: 25 })] })).toMatchObject({ pole: "polozky[0].hodinDenne" });
    expect(vybaveni({ napeti: 12, polozky: [P({ id: "a", prikonW: 3500 })] })).toMatchObject({ pole: "polozky[0].prikonW" });
    expect(vybaveni({ napeti: 12, polozky: [P({ id: "a", na230V: true, prikonW: 3500 })] }).stav).toBe("ok");
  });

  it("úplné zapojení unese 16 okruhů, zjednodušené 8", () => {
    const v = vybaveni({ napeti: 12, polozky: Array.from({ length: 16 }, (_, i) => P({ id: `s${i}` })) });
    if (v.stav !== "ok") throw new Error();
    const sp = v.okruhy.map((o) => ({ ...o, nazev: o.id }));
    const zaklad = { napeti: 12 as const, baterieAh: 100, solarWp: 0, boosterA: 0, nabijeckaA: 0, menicW: 0 };
    expect(navrhZapojeni({ ...zaklad, uplne: true, spotrebice: sp }).stav).toBe("ok");
    expect(navrhZapojeni({ ...zaklad, uplne: true, spotrebice: [...sp, { ...sp[0]!, id: "x" }] }).stav).toBe("chyba");
    expect(navrhZapojeni({ ...zaklad, spotrebice: sp }).stav).toBe("chyba");
  });
});
