---
id: K-SPOTR-0040
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina vaření: odběr naftového vařiče z 12 V za provozu a při zapalování podle tabulky v těle karty."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Proud z technických dat výrobce × 12 V. Provoz = ventilátor, palivové čerpadlo a řízení po zapálení. Start = žhavicí svíčka při každém zapálení (minuty). Teplo vzniká z nafty, z baterie jde jen tato elektrická část."
zdroje:
  - typ: navod
    nazev: "Wallas 85 Dt a Nordic Dt, návod k montáži a obsluze (němčina)"
    url: "https://cdn.shopify.com/s/files/1/0517/4830/7108/files/anleitung_wallas_85_dt_und_nordic_dt_55481.pdf"
    misto: "s. 5, tabulka Technische Informationen: Stromverbrauch 85 Dt 0,2–0,35 A, Nordic Dt 0,55–0,85 A, poznámka „wenn gezündet ca. 5–10 Min. 8–10 A“; Betriebsspannung 12 V DC; Heizleistung 900–1900 W"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Wallas 85 DT, produktový list 4/2022"
    url: "https://cdn.shopify.com/s/files/1/0614/1843/8849/files/85DT_specs_4.2022.pdf"
    misto: "s. 2, Specifications: Operating voltage 12 V; Electricity consumption 0.2–0.35 A; Power 900–1900 W"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Webasto Diesel Cooker X 100, produktový list (soubor WEB_DieselCooker_X100_EN, hostuje distributor Swisclima)"
    url: "https://www.swisclima.ch/files/produit/pdf/WEB_DieselCooker_X100_EN.pdf"
    misto: "s. 2, tabulka technických dat: Power consumption (A) 0.3 (max. at start-up approx. 8 A for 4 min.); Start-up time ~3 min; Rated voltage 12 V; Cooking power 0.9–1.9 kW"
    datum-overeni: 2026-11-29
vypocet: "Provoz: X100 0,3 A × 12 V = 3,6 W; 85 Dt 0,2–0,35 A × 12 V = 2,4–4,2 W; Nordic Dt 0,55–0,85 A × 12 V = 6,6–10,2 W. Typická 3,6 W (X100, uvnitř rozsahu 85 Dt), rozsah 2,4–10,2 W. Start: 8 A × 12 V = 96 W (X100, 4 min = 0,53 Ah = 6,4 Wh); Wallas 8–10 A × 12 V = 96–120 W po 5–10 min = 0,67–1,67 Ah = 8–20 Wh na jedno zapálení."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0040-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Špička W | h/den | Modely → hodnota |
| --- | --- | --- | --- | --- | --- |
| varic-nafta-provoz | 3,6 | 2,4–10,2 | null | null | X100 0,3 A; Wallas 85 Dt 0,2–0,35 A; Nordic Dt 0,55–0,85 A |
| varic-nafta-start | 96 | 96–120 | null | null | X100 asi 8 A po 4 min; Wallas 8–10 A po 5–10 min |

**Na co si dát pozor.**
- Energie startu je proti provozu velká: jedno zapálení 6–20 Wh, hodina vaření jen asi 4 Wh. Kalkulačka by měla počítat starty (počet vaření za den), ne jen hodiny. Stejný vzor jako `topeni-nafta-start`.
- Wallas po vypnutí ještě dofukuje (chladicí doběh, návod s. 5, popis nad technickými údaji); proud doběhu výrobce neuvádí.
- Poznámka o 8–10 A v návodu Wallas stojí pod sloupcem 85 Dt; jestli platí i pro Nordic Dt, z tabulky jednoznačně nevyplývá.
- Produktový list X100 hostuje švýcarský distributor; je to ale list výrobce (název souboru WEB_…). Stránka webasto.com technická data v HTML neobsahuje.
