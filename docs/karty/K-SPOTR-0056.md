---
id: K-SPOTR-0056
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina světla: LED lampička na čtení 12 V má příkon typicky 2,2 W, v našich zdrojích 1–2,2 W na kus."
hodnota: 2.2
jednotka: "W"
rozsah: [1, 2.2]
podminky: "Jmenovitý příkon z technických údajů (u Carbest i spotřeba na energetickém štítku, kWh/1000 h). Lampičky bez stmívání; na jednu lampičku."
zdroje:
  - typ: datasheet
    nazev: "Carbest LED 12V Leseleuchte schwarz/silber, 2,2 W, L 325 mm, Anbau (Reimo, art. 17000)"
    url: "https://www.reimo.com/se/17000/led-12v-leseleuchte-schwarz/silber-2-2-w-l-325mm-anbau"
    misto: "Technische Daten: Stromverbrauch bei 1000 h Betrieb 2,2 kWh/1000 h; Nennleistung 2,2 W; 192 lm; Spannungsversorgung 12 V Gleichspannung"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "LED 12V reading light 1W matt silver 330 mm (Reimo, art. 17001)"
    url: "https://www.reimo.com/en/camping-shop/electrics-batteries-for-motorhomes-campervans-caravans/led-lamps-12v/17001/led-12v-reading-light-1w-matt-silver-330mm-fixed-surface-sb"
    misto: "Technical data: Power consumption at 1000 h operation 1 kWh/1000 h; Rated power 1 W; 84 lm; Power supply 12 V DC"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "LED Schwanenhalsleuchte schwarz s USB (Reimo, art. 26512)"
    url: "https://www.reimo.com/ch/camping-shop/elektrik-fuer-wohnmobile-batterien/led-leuchten-12v/26512/led-schwanenhalsleuchte-1-8-w-schwarz"
    misto: "Parametry: Spannung 12 V; Watt 1,3 W; Stromaufnahme 1,5 A (jde o USB zásuvku v lampičce, USB-Ladesteckdose 1,5 A)"
    datum-overeni: 2026-11-29
vypocet: "Přímo z listů: 2,2 W (= 2,2 kWh/1000 h), 1 W (= 1 kWh/1000 h), 1,3 W. Typická 2,2 W = nejjasnější doložený model (192 lm) a horní mez, tedy na bezpečné straně. Proud 2,2 W / 12 V = 0,18 A."
pouzito-v: [katalog-spotrebicu, vyber-vybaveni, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0056-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Špička W | Pohotovost W | Modely → hodnota |
| --- | --- | --- | --- | --- | --- |
| lampicka-cteci | 2,2 | 1–2,2 | null | null | Carbest 325 mm 2,2 W (192 lm); lampička 330 mm 1 W (84 lm); husí krk s USB 1,3 W |

**Na co si dát pozor.**
- Všechny tři listy jsou ze stránek Reimo (vlastní značka Carbest a zboží Reimo). Druhého výrobce jsme kvůli rozpočtu nehledali. Než položka půjde ven, doplnit model jiné značky.
- Lampička 26512 má v názvu 1,8 W, v parametrech 1,3 W. Do rozsahu nerozhoduje (leží uvnitř 1–2,2 W). Její „1,5 A“ je proud USB zásuvky v lampičce, ne odběr světla. Kdo z ní nabíjí, počítá nabíjení zvlášť.
- Lampička se v okruhu chová jako bodovka (`navrhOkruhu: svetla`).
