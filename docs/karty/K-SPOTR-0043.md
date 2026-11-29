---
id: K-SPOTR-0043
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina elektronika: příkon monitoru 22–27″ (v provozu a v pohotovosti) a stolního mini PC (v klidu a při plném zatížení) podle tabulky v těle karty."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Monitor: příkon v zapnutém stavu podle nařízení EU 2019/2021 a 2019/2013 (výchozí nastavení, bez zátěže USB); maximum platí pro plný jas a plně zatížené USB porty. Mini PC: Apple uvádí příkon v klidu (idle) a při maximální zátěži; běžná kancelářská práce leží mezi nimi, výrobce ji neuvádí. Oba spotřebiče jsou na 230 V, z baterie přes měnič."
zdroje:
  - typ: navod
    nazev: "Dell Pro 22/24/27 Plus Monitor (P2225H, P2425H, P2425, P2725H), uživatelská příručka"
    url: "https://dl.dell.com/content/manual18231535-dell-p2425h-monitor-user-s-guide.pdf?language=en-us"
    misto: "s. 30, tabulka Electrical specifications, Power consumption: P2225H 10,9 W (On mode), 60 W (Max.); P2425H 11,7 W, 65 W; P2425 13,6 W, 74 W; P2725H 15,8 W, 74 W; Standby mode 0,3 W, Off mode 0,3 W u všech"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Apple, Mac mini power consumption and thermal output (BTU) information (support.apple.com/103253, publikováno 21. 9. 2026)"
    url: "https://support.apple.com/en-us/103253"
    misto: "Mac mini (2024) M4: Idle 4 W, Max 65 W; Mac mini (2024) M4 Pro: Idle 5 W, Max 140 W; Mac mini (2023) M2: Idle 7 W, CPU Max 50 W"
    datum-overeni: 2026-11-29
vypocet: "Monitor: typická 11,7 W (24″ P2425H), rozsah 10,9–15,8 W (22″ až 27″), pohotovost 0,3 W. Mini PC: typická 65 W = maximum základního M4 (horní mez, jako u notebooku v K-SPOTR-0006), rozsah 4–65 W (klid M4 až maximum M4); M4 Pro do 140 W je mimo rozsah."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0043-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Pohotovost W | h/den | Modely → hodnota |
| --- | --- | --- | --- | --- | --- |
| monitor-24 | 11,7 | 10,9–15,8 | 0,3 | null | Dell P2425H 11,7 W; P2225H 10,9 W; P2425 13,6 W; P2725H 15,8 W; pohotovost 0,3 W |
| mini-pc | 65 | 4–65 | null | null | Mac mini M4 4 / 65 W; M2 7 / 50 W; M4 Pro 5 / 140 W |

**Na co si dát pozor.**
- Monitor s nabíjením notebooku přes USB-C (P2425H až 15 W na USB-C, maximum 65 W) bere víc; nabíjení notebooku už je v katalogu zvlášť (`notebook`). Pokud uživatel nabíjí notebook z monitoru, nesmí se to sečíst dvakrát.
- Monitory na přímých 12 V ani přenosné USB-C monitory jsem v rozpočtu nedoložil. Oba Dell monitory mají vnitřní zdroj 230 V.
- Typická hodnota mini PC (65 W) je horní mez; při psaní a prohlížení webu bude spotřeba výrazně nižší, ale výrobce to číslem neuvádí. Rozhodne hlavní vlákno (případně dát 7 W = klid M2 jako dolní scénář).
- Oba zdroje jsou od jednoho výrobce na položku; jiné mini PC (Intel NUC, Raspberry Pi) jsem nehledal.
