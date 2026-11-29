---
id: K-SPOTR-0057
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina světla: LED pásek 12 V má příkon 4,8 W na metr (60 LED/m) nebo 9,6 W na metr (120 LED/m)."
hodnota: 4.8
jednotka: "W/m"
rozsah: [4.8, 9.6]
podminky: "Bemessungsleistung (jmenovitý příkon) na metr z listu výrobce, 12 V DC, bílý pásek SMD, plný jas. Násobit délkou v metrech. Jedno napájení nejvýš 7,5 m (60 LED/m) nebo 5 m (120 LED/m)."
zdroje:
  - typ: datasheet
    nazev: "ISOLED LED SIL825 Flexband, 12V, 4,8W, IP20, warmweiß, 60 LED/m (art. 112062), datový list"
    url: "https://www.beleuchtung-mit-led.de/files/info/112062.pdf"
    misto: "s. 1, tabulka: Bemessungsleistung 4,8 W/m; Wirkleistung 4,4 W/m; Nennspannung 12 VDC; 450 lm/m; Besonderheiten: max. Flexbandlänge pro Einspeisung 7,5 m; 1 Rolle = 5 m (hodnoty ve sloupci posunuté o řádek, přiřazeno podle pořadí)"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "ISOLED LED SIL830 Flexband, 12V, 4,8W, IP20, warmweiß, 60 LED/m (art. 112244), datový list"
    url: "https://beleuchtung-mit-led.de/files/info/112244.pdf"
    misto: "s. 1, tabulka: Bemessungsleistung 4,8 W/m; Wirkleistung 4,4 W/m; 12 VDC"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "ISOLED LED SIL830 Flexband, 12V, 9,6W, IP20, warmweiß, 120 LED/m (art. 112245), datový list"
    url: "https://www.beleuchtung-mit-led.de/files/info/112245.pdf"
    misto: "s. 1, tabulka: Bemessungsleistung 9,6 W/m; Wirkleistung 9,6 W/m; 12 VDC; 900 lm/m; Besonderheiten: max. Flexbandlänge pro Einspeisung 5 m"
    datum-overeni: 2026-11-29
vypocet: "Přímo z listů: 4,8 W/m (60 LED/m), 9,6 W/m (120 LED/m). Proud na metr 4,8 / 12 = 0,4 A/m; 9,6 / 12 = 0,8 A/m. Příklad: 5 m × 9,6 W/m = 48 W = 4 A. Typická 4,8 W/m (běžná hustota 60 LED/m)."
pouzito-v: [katalog-spotrebicu, vyber-vybaveni, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0057-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W/m | Rozsah W/m | Špička W | Pohotovost W | Modely → hodnota |
| --- | --- | --- | --- | --- | --- |
| led-pasek | 4,8 | 4,8–9,6 | null | null | ISOLED SIL825 a SIL830 60 LED/m 4,8 W/m (450 lm/m); SIL830 120 LED/m 9,6 W/m (900 lm/m) |

**Na co si dát pozor.**
- Jednotka je **W na metr**. Katalog dnes pracuje s W na kus. Hlavní vlákno rozhodne, jestli metr bude „kus“ (`ks` = metry), nebo položky po 1 m.
- Doložen jen jeden výrobce (ISOLED). Třetí hustotu, pásek 5050 asi 14,4 W/m, jsme ve 12V listu výrobce nenašli. Listy LEDVANCE s 14,4 W/m jsou pro 24 V. Před zveřejněním doplnit druhého výrobce.
- Stmívač (PWM) příkon sníží; hodnota platí pro plný jas. Ovladač (stmívač, RGB) má vlastní klidový odběr; nehledáno.
- 4,4 W/m („Wirkleistung“) je u 60 LED/m naměřený činný příkon. Do katalogu dávám jmenovitých 4,8 W/m (na bezpečné straně).
