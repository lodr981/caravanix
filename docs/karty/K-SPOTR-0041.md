---
id: K-SPOTR-0041
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina vaření: příkon tyčového mixéru 230 V podle tabulky v těle karty."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Jmenovitý příkon z listu výrobku. Mixér běží jen krátce (desítky sekund až minuty); rozhoduje hlavně o velikosti měniče, ne o denní energii."
zdroje:
  - typ: datasheet
    nazev: "Philips Daily Collection ProMix HR2535/00, list výrobku (vydáno 2023-10-15)"
    url: "https://www.documents.philips.com/assets/20231015/c6393bd27f5b4d83bb6eb09c00c62242.pdf"
    misto: "s. 2, Specifications: Power 650 W"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Philips handblender HR1350/70, list výrobku (vydáno 2022-09-23)"
    url: "https://www.documents.philips.com/assets/20211219/b1db534a76994a35ab14ae03006c3a00.pdf"
    misto: "s. 1, Specifications: Wattage 250 W"
    datum-overeni: 2026-11-29
vypocet: "Bez přepočtu, hodnoty ze štítku. Typická 650 W (běžný tyčový mixér se sekáčkem), rozsah 250–650 W."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0041-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | h/den | Modely → hodnota |
| --- | --- | --- | --- | --- |
| mixer-tycovy | 650 | 250–650 | null | Philips HR2535 650 W; HR1350 250 W |

**Na co si dát pozor.**
- Oba modely jsou od jednoho výrobce. Stolní mixéry (smoothie) mívají vyšší příkon; ty jsem nehledal.
- Rozběhový proud motoru listy neuvádějí, proto `spickaW` null.
