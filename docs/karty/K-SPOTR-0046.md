---
id: K-SPOTR-0046
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina elektronika: odběr automatické satelitní TV antény na střechu z 12 V při příjmu, hledání satelitu, náběhu a v pohotovosti podle tabulky v těle karty."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Proud z technických dat výrobce × 12 V. Hledání satelitu trvá typicky 10–120 s (první satelit) nebo 2–30 s (další); náběh 10–12 A asi 200 ms. Přijímač nebo televize se počítá zvlášť (`televize-12v`)."
zdroje:
  - typ: navod
    nazev: "Kathrein MobiSet 3 CAP 650, návod k obsluze (anglický překlad, hostuje prodejce Svět karavanů)"
    url: "https://www.svetkaravanu.cz/data/files/old/18027_CAP%20650%20Manual.pdf"
    misto: "s. 35, kap. 10.1 Technical Data: Power supply (vehicle battery) 10,9–13,8 V; Power consumption from the 12 V electrical system: Inrush current typ. 10, max. 12 A; Duration of the inrush current ca. 200 ms; Satellite search typ. 3 A; TV reception typ. 1,2 A; Standby < 30 mA; Power consumption from the CAP converter typ. 160 mA; Search time for the first satellite typ. 10–120 s"
    datum-overeni: 2026-11-29
vypocet: "Příjem 1,2 A × 12 V = 14,4 W; hledání 3 A × 12 V = 36 W; náběh 10–12 A × 12 V = 120–144 W (200 ms); pohotovost < 0,03 A × 12 V = 0,36 W. Energie jednoho hledání: 36 W × 120 s = 1,2 Wh (horní mez), zanedbatelné."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0046-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Špička W | Pohotovost W | h/den | Model → hodnota |
| --- | --- | --- | --- | --- | --- | --- |
| sat-tv-automat | 14,4 | 14,4–36 | 144 | 0,36 | null | Kathrein CAP 650: příjem 1,2 A, hledání 3 A, náběh max. 12 A / 200 ms, pohotovost < 30 mA |

**Na co si dát pozor.**
- Doložen jen jeden model. Oyster (ten Haaft) a Teleco jsem v rozpočtu nenašel.
- Pohotovost < 30 mA znamená až 0,7 Ah (8,6 Wh) denně, pokud anténa zůstává pod proudem; na dlouhém stání stojí za vypnutí hlavním vypínačem.
- Náběh 12 A je důležitý pro pojistku a průřez, ne pro energii.
- „Power consumption from the CAP converter 160 mA“ je odběr z převodníku (po koaxiálu); jestli se k 1,2 A přičítá, z tabulky jednoznačně nevyplývá.
