---
id: K-SPOTR-0059
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina elektronika: televize 230 V s úhlopříčkou 32″ (HD) má v zapnutém stavu příkon typicky 27 W (26–27 W) a v pohotovosti 0,5 W."
hodnota: 27
jednotka: "W"
rozsah: [26, 27]
podminky: "On mode power demand in SDR z informačního listu EU (databáze EPREL, nařízení o energetických štítcích elektronických displejů). Výchozí obraz, SDR. Přes měnič se k tomu přičítají ztráty a vlastní odběr měniče."
zdroje:
  - typ: datasheet
    nazev: "EPREL, informační list STRONG SRT32HG4723C (registrace 2302831)"
    url: "https://eprel.ec.europa.eu/fiches/electronicdisplays/Fiche_2302831_EN.pdf"
    misto: "ř. 4 On mode power demand in SDR 27,0 W; ř. 8 Standby 0,5 W; ř. 9 Networked standby 1,5 W; ř. 10 Television; ř. 12 1366 × 768; ř. 14 32 inches; na trhu od 01/08/2025"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "EPREL, informační list Panasonic TB-32S40AEY (registrace 1883660)"
    url: "https://eprel.ec.europa.eu/fiches/electronicdisplays/Fiche_1883660_EN.pdf"
    misto: "ř. 4 On mode power demand in SDR 26,0 W; ř. 7 Off mode 0,3 W; ř. 8 Standby 0,5 W; ř. 9 Networked standby 2,0 W; ř. 10 Television; ř. 12 1366 × 768; ř. 14 32 inches; na trhu od 30/07/2024"
    datum-overeni: 2026-11-29
vypocet: "Přímo z informačních listů: 27,0 W a 26,0 W; typická 27 W (vyšší z obou, na bezpečné straně). Pohotovost 0,5 W (oba modely); se síťovou pohotovostí 1,5–2,0 W. Za den v pohotovosti 0,5 × 24 = 12 Wh, se síťovou až 2,0 × 24 = 48 Wh."
pouzito-v: [katalog-spotrebicu, vyber-vybaveni, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0059-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Špička W | Pohotovost W | Modely → hodnota |
| --- | --- | --- | --- | --- | --- |
| televize-230v | 27 | 26–27 | null | 0,5 | STRONG SRT32HG4723C 27,0 W; Panasonic TB-32S40AEY 26,0 W; pohotovost 0,5 W, síťová 1,5–2,0 W |

**Na co si dát pozor.**
- Doloženy jsou jen 32″ HD. Televizi 24″ jsme kvůli rozpočtu nehledali; bude mít nižší příkon, takže 26–27 W je pro 24–32″ horní mez.
- Samsung S32D800UAU (EPREL 1963526, 32″, 3840 × 2160) má 33,0 W, ale v kategorii Monitor, ne Television. Do rozsahu nezapsán. Ukazuje, že 32″ 4K bere víc.
- Pohotovost přes měnič: kdo nechá měnič zapnutý kvůli televizi, platí hlavně odběr měniče naprázdno (`menic-naprazdno`, 4–20 W), ne 0,5 W televize.
- Televize 12 V (19–22″) má vlastní položku `televize-12v` (K-SPOTR-0006).
