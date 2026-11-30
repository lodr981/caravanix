import { describe, expect, it } from "vitest";
import { doplneni, hledej, kmen, normalizuj, postavIndex, vzdalenost, zvyrazni, type DataHledani } from "../apps/web/src/lib/hledani.ts";
import { odpoved, veliciny } from "../apps/web/src/lib/odpovedi.ts";

const data: DataHledani = {
  synonyma: [
    ["kabel", "vodič", "drát"],
    ["šedá voda", "odpadní voda"],
    ["měnič", "invertor"],
  ],
  docs: [
    { id: "prurez", typ: "nastroj", t: "Kalkulačka průřezu kabelu", d: "Jaký kabel a pojistku na 12 V.", u: "/cs/kalkulacka-prurezu/" },
    { id: "pojistka", typ: "lekce", t: "Pojistka chrání kabel", d: "Proč pojistka patří k baterii.", h: "Kde má být pojistka", b: "Pojistku dejte co nejblíž k baterii. Chrání kabely před požárem.", u: "/cs/lekce/pojistka/" },
    { id: "seda", typ: "lekce", t: "Voda v dodávce", d: "Čistá a šedá voda.", b: "Šedou vodu vypouštějte jen na výlevku.", u: "/cs/lekce/voda/" },
    { id: "menic", typ: "nastroj", t: "Kalkulačka měniče", d: "Jak velký měnič 230 V.", u: "/cs/kalkulacka-menice/" },
  ],
};
const ix = postavIndex(data);

describe("normalizace a kmeny", () => {
  it("bez diakritiky, malými písmeny, stejná délka", () => {
    expect(normalizuj("Průřez KABELŮ, 2,5 mm²")).toBe("prurez kabelu  2 5 mm2");
    expect(normalizuj("Šedá voda").length).toBe("Šedá voda".length);
  });
  it("koncovky splynou", () => {
    expect(kmen("kabelu")).toBe(kmen("kabely"));
    expect(kmen("pojistky")).toBe(kmen("pojistka"));
    expect(kmen("baterii")).toBe(kmen("baterie"));
  });
  it("Damerau–Levenshtein: záměna sousedů je jedna chyba", () => {
    expect(vzdalenost("pojsitka", "pojistka")).toBe(1);
    expect(vzdalenost("kabel", "kabel")).toBe(0);
    expect(vzdalenost("abc", "xyz", 1)).toBe(2);
  });
});

describe("hledej", () => {
  it("najde podle tvaru slova bez diakritiky", () => {
    expect(hledej(ix, "pojistky")[0]!.doc.id).toBe("pojistka");
    expect(hledej(ix, "prurez")[0]!.doc.id).toBe("prurez");
  });
  it("synonyma: vodič najde kabel, invertor měnič, odpadní voda šedou", () => {
    expect(hledej(ix, "vodič").map((v) => v.doc.id)).toContain("prurez");
    expect(hledej(ix, "invertor")[0]!.doc.id).toBe("menic");
    expect(hledej(ix, "odpadní voda")[0]!.doc.id).toBe("seda");
  });
  it("překlep a nedopsané slovo", () => {
    expect(hledej(ix, "pojsitka")[0]!.doc.id).toBe("pojistka");
    expect(hledej(ix, "kalkul")[0]!.doc.typ).toBe("nastroj");
  });
  it("úryvek se zvýrazněním", () => {
    const v = hledej(ix, "požár")[0]!;
    expect(v.doc.id).toBe("pojistka");
    expect(v.zvyrazneni.length).toBeGreaterThan(0);
    const [od, d] = v.zvyrazneni[0]!;
    expect(normalizuj(v.uryvek.slice(od, d))).toMatch(/^pozar/);
  });
  it("prázdný dotaz a doplnění", () => {
    expect(hledej(ix, "  ")).toEqual([]);
    expect(doplneni(ix, "kab")).toContain(kmen("kabel"));
    expect(zvyrazni("Kabely a pojistky", ["kabel"])).toEqual([[0, 6]]);
  });
});

describe("chytré odpovědi (počítá engine)", () => {
  it("veličiny s jednotkami", () => {
    expect(veliciny("kabel 100 A 3 m")).toEqual([
      { hodnota: 100, jednotka: "A" },
      { hodnota: 3, jednotka: "m" },
    ]);
    expect(veliciny("2,5 mm² a 20 °C, 60 %")).toEqual([
      { hodnota: 2.5, jednotka: "mm2" },
      { hodnota: 20, jednotka: "C" },
      { hodnota: 60, jednotka: "%" },
    ]);
  });
  it("průřez z proudu a délky s odkazem do kalkulačky", () => {
    const o = odpoved("jaký kabel na 20 A a 5 m")!;
    expect(o.druh).toBe("prurez");
    expect(o.hodnoty.prurez).toBeGreaterThan(0);
    expect(o.odkaz).toContain("/cs/kalkulacka-prurezu/?");
    expect(o.odkaz).toContain("v=20");
  });
  it("rosný bod, energie a kapacita", () => {
    expect(odpoved("rosný bod 20 °C 60 %")).toMatchObject({ druh: "rosnyBod" });
    expect(odpoved("rosný bod 20 °C 60 %")!.hodnoty.rosnyBod).toBeCloseTo(12.0, 1);
    expect(odpoved("lednice 45 W 12 h")).toMatchObject({ druh: "energie", hodnoty: { wh: 540 } });
    expect(odpoved("200 Ah kolik Wh")).toMatchObject({ druh: "kapacita", hodnoty: { wh: 2560 } });
  });
  it("bez veličin žádná odpověď", () => {
    expect(odpoved("jak izolovat strop")).toBeNull();
  });
});

describe("dotaz s veličinami a slovy bez obsahu", () => {
  it("bez čísel a jednotek zbude jen text", async () => {
    const { bezVelicin } = await import("../apps/web/src/lib/odpovedi.ts");
    expect(bezVelicin("jaký kabel na 100 A a 3 m")).toBe("jaký kabel na a");
    expect(bezVelicin("rosný bod 20 °C 60 %")).toBe("rosný bod");
  });
  it("předložky a spojky nekazí pořadí", () => {
    expect(hledej(ix, "jaký kabel")[0]!.doc.id).toBe("prurez");
  });
});
