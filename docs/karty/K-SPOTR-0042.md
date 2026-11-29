---
id: K-SPOTR-0042
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina hygiena: trvalý odběr ventilátoru separační (kompostovací) toalety 12 V podle tabulky v těle karty."
hodnota: null
jednotka: "W, h/den"
rozsah: null
podminky: "Ventilátor odsává pevnou část a běží nepřetržitě (24 h denně). Proud nebo příkon podle výrobce."
zdroje:
  - typ: datasheet
    nazev: "Separett Villa 9010 (12 V), produktový list"
    url: "https://cdn.shopify.com/s/files/1/0782/2077/files/Separett_Product_Sheet.pdf"
    misto: "s. 1, text: „The fan (2.5 W, 210 mA)… With battery operation (12 V, 100 Ah) the operating time for the fan is about two weeks“; tabulka: 12 DC / 2.5 W / 210 mA, Power consumption 0.06 kWh / 24 hrs"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Nature's Head, stránka výrobce, Electrical & Power Specs"
    url: "https://natureshead.net/"
    misto: "Electrical & Power Specs: Power Requirement 12 V DC; Ultra-Low Draw 0.07 Amps"
    datum-overeni: 2026-11-29
vypocet: "Nature's Head 0,07 A × 12 V = 0,84 W. Separett 2,5 W × 24 h = 60 Wh = 0,06 kWh/24 h (souhlasí s listem výrobce). Kontrola Separett: 100 Ah × 12 V = 1200 Wh / 60 Wh = 20 dní, výrobce píše „asi dva týdny“ (využitelná kapacita olověné baterie). Typická 2,5 W (vyšší ze dvou, aby spotřeba nebyla podhodnocena), hodinDenne 24."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0042-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | h/den | Modely → hodnota |
| --- | --- | --- | --- | --- |
| wc-separacni-ventilator | 2,5 | 0,84–2,5 | 24 | Separett Villa 9010 2,5 W (210 mA), 0,06 kWh/24 h; Nature's Head 0,07 A |

**Na co si dát pozor.**
- Odběr je malý, ale trvalý: 20–60 Wh denně, tedy 1,7–5 Ah při 12 V. Při týdenním stání bez slunce to už je znát.
- Nature's Head má na webu jen proud, ne datum ani číslo verze listu.
- Separett Villa 9000 (230 V, dvě rychlosti) je jiná verze; hodnota platí pro 12V verzi 9010.
- Trelino a Air Head jsem nehledal (rozpočet). Kazetové WC viz `docs/obsah/KATALOG_NAVRH_2.md`, oddíl „Co nejde doložit“.
