---
id: K-SPOTR-0048
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina stálé odběry: trvalý odběr hlásiče plynu (LPG/narkotické plyny nebo CO), alarmu a GPS lokátoru na 12 V podle tabulky v těle karty."
hodnota: null
jednotka: "W, h/den"
rozsah: null
podminky: "Proud podle výrobce × 12 V. Zařízení jsou trvale zapojená a hlídají i na stání, proto běží 24 h denně. U lokátoru je vyšší proud jen během odesílání zprávy."
zdroje:
  - typ: datasheet
    nazev: "Thitronik G.A.S.-pro III, stránka výrobce, Technical data"
    url: "https://thitronik.de/en/products/product/gas-pro-iii"
    misto: "Technical data: Power supply 12 / 24 V DC; Current consumption 9 mA (CO) / 26 mA (LPG/KO gas). Popis: „permanently installed in your vehicle“"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Thitronik WiPro III (alarm), stránka výrobce, Technical data"
    url: "https://thitronik.de/en/products/product/wipro-iii"
    misto: "Technical data: Power supply 12 V oder 24 V; Current consumption approx. 11 mA @ 12 V (standby)"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Thitronik Pro-finder (GPS/GSM lokátor), stránka výrobce, Technical data"
    url: "https://thitronik.de/en/products/product/pro-finder"
    misto: "Technical data: Power supply 12/24 V DC; Current consumption approx. 37 mA (Transmission); Standby current draw approx. 16–21 mA"
    datum-overeni: 2026-11-29
vypocet: "Hlásič LPG: 0,026 A × 12 V = 0,31 W, × 24 h = 7,5 Wh/den; CO: 0,009 A × 12 V = 0,11 W (2,6 Wh/den). Alarm: 0,011 A × 12 V = 0,13 W (3,2 Wh/den). Lokátor: 0,016–0,021 A × 12 V = 0,19–0,25 W, odesílání 0,037 A × 12 V = 0,44 W; typická 0,25 W (6 Wh/den)."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0048-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Pohotovost W | h/den | Model → hodnota |
| --- | --- | --- | --- | --- | --- |
| hlasic-plynu | 0,31 | 0,11–0,31 | 0,31 | 24 | G.A.S.-pro III: 26 mA (LPG/KO), 9 mA (CO) |
| alarm | 0,13 | 0,13–0,13 | 0,13 | 24 | WiPro III: asi 11 mA v pohotovosti |
| gps-lokator | 0,25 | 0,19–0,44 | 0,25 | 24 | Pro-finder: 16–21 mA pohotovost, 37 mA při odesílání |

**Na co si dát pozor.**
- Všechny tři hodnoty jsou od jednoho výrobce. Pro neutralitu doporučuji doplnit aspoň jeden další hlásič plynu (např. samostatný hlásič na 12 V) a jiný lokátor; v rozpočtu jsem je nehledal.
- Hodnoty jsou malé, ale sečtené (hlásič + alarm + lokátor asi 17 Wh denně) jsou za týden stání bez dobíjení asi 10 Ah při 12 V. To je přesně „klidový odběr“, který lidé podceňují.
- Hlásič plynu je bezpečnostní prvek: kalkulačka ho nesmí nabízet „vypnout kvůli úspoře“.
