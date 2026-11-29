---
id: K-SPOTR-0045
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina elektronika: průměrný příkon satelitního internetu Starlink Mini (12–48 V DC) a Starlink Standard (230 V) podle aktuálních specifikací výrobce."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Průměrný příkon podle výrobce (Average). Při tání sněhu (Snow Melt) a při vysoké zátěži je odběr vyšší. Mini: vstup 12–48 V DC, jmenovitě 60 W, nebo USB-C PD min. 100 W (20 V / 5 A). Standard: napájecí zdroj 100–240 V, 2,5 A."
zdroje:
  - typ: datasheet
    nazev: "Starlink Mini Specification Sheet (Starlink)"
    url: "https://api.starlink.com/public-files/specification_sheet_mini.pdf"
    misto: "s. 3, Antenna: Power Consumption Average 25–40 W; Input Rating 12–48 V 60 W; USB PD Requirement 100 W, 20 V / 5 A Minimum"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Starlink Standard Kit Specification Sheet (Starlink)"
    url: "https://api.starlink.com/public-files/specification_sheet_standard.pdf"
    misto: "s. 3, Antenna: Power Consumption Average 75–100 W; Snow Melt up to 40 mm/h; Power Supply 100–240 V ~ 2.5 A 50–60 Hz"
    datum-overeni: 2026-11-29
vypocet: "Mini: typická 32,5 W = střed 25–40 W (v katalogu dnes 35 W, rozdíl nepodstatný), rozsah 25–40 W, špička 60 W = jmenovitý vstup. Standard: typická 88 W = střed 75–100 W (87,5 zaokrouhleno), rozsah 75–100 W."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0045-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Špička W | h/den | Modely → hodnota |
| --- | --- | --- | --- | --- | --- |
| satelitni-internet (úprava) | 35 | 25–40 | 60 | null | Starlink Mini: průměr 25–40 W, vstup 60 W |
| satelitni-internet-standard (nová) | 88 | 75–100 | null | null | Starlink Standard: průměr 75–100 W |

**Na co si dát pozor.**
- **Rozpor s K-SPOTR-0006:** tam je Standard 50–75 W ze specifikace 2023. Aktuální list Standard Kit uvádí 75–100 W. Navrhuji Mini a Standard rozdělit na dvě položky (Mini 12 V, Standard 230 V přes měnič) a v `satelitni-internet` zúžit rozsah na 25–40 W. Rozhodne hlavní vlákno.
- Pohotovostní odběr (režim spánku) výrobce v listech neuvádí.
- Listy nemají datum vydání; ověřeno stažením 29. 11. 2026.
