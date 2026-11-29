---
id: K-SPOTR-0049
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina komfort a zdraví: odběr přístroje CPAP z 12 V (přes DC/DC převodník výrobce) bez zvlhčovače a se zvlhčovačem a vyhřívanou hadicí podle tabulky v těle karty."
hodnota: null
jednotka: "W, h/den"
rozsah: null
podminky: "ResMed Battery Guide: proud ze 12 V při použití DC/DC převodníku ResMed, podle tlaku terapie (cm H2O) a nastavení zvlhčovače a hadice; výrobce počítá s 8 h použití za noc. AirSense 11: příkon ze sítě přes zdroj 65 W (typický a špičkový). Tlak předepisuje lékař; hodnoty nejsou zdravotní doporučení."
zdroje:
  - typ: navod
    nazev: "ResMed Battery Guide – Using stand-alone, deep-cycle batteries (198103/7, 2018-08; PDF hostuje prodejce)"
    url: "https://cdn.shopify.com/s/files/1/2790/7304/files/ResMed_Battery_Guide_Converter.pdf"
    misto: "s. 4 Getting Started: předpoklad „use your device for an 8-hour period“. s. 7, tabulka Air10 series, Current draw @ 12 V DC: AirSense 10 + SlimLine 0,70 A (6 cm H2O) až 1,66 A (20), 0,93 A při 10; + SlimLine, humidifier @4 1,73–4,19 A, 2,30 A při 10; + SlimLine, humidifier @8 3,44–4,59 A; + ClimateLineAir, humidifier Auto 3,12–4,35 A, 3,77 A při 10; + ClimateLineAir @30 °C, humidifier @8 4,71–5,61 A. s. 6: AirMini 0,37–0,76 A"
    datum-overeni: 2026-11-29
  - typ: navod
    nazev: "ResMed AirSense 11, uživatelská příručka UK/EU (398272/1, 2024-08)"
    url: "https://document.resmed.com/documents/products/machine/airsense-11/user-guide/398272_airsense11-uk-eu_user-guide_eur_mul.pdf"
    misto: "s. 24 (English 21), Technical specifications: 65W power supply unit 100–240 V, DC output 24 V 2,71 A; Typical power consumption 56,1 W (111,5 VA); Peak power consumption 73,2 W (137,6 VA)"
    datum-overeni: 2026-11-29
vypocet: "Bez zvlhčovače (AirSense 10, 10 cm H2O): 0,93 A × 12 V = 11,2 W; rozsah AirMini 0,37 A × 12 = 4,4 W až AirSense 10 při 20 cm H2O 1,66 A × 12 = 19,9 W. Se zvlhčovačem a vyhřívanou hadicí (10 cm H2O, ClimateLineAir, zvlhčovač Auto): 3,77 A × 12 = 45,2 W; rozsah 1,73 A × 12 = 20,8 W (zvlhčovač 4, 6 cm H2O) až 5,61 A × 12 = 67,3 W (hadice 30 °C, zvlhčovač 8, 20 cm H2O). Špička 73 W = AirSense 11 peak (ze sítě). Noc: 11,2 W × 8 h = 90 Wh; 45,2 W × 8 h = 362 Wh."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0049-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Špička W | h/den | Modely → hodnota |
| --- | --- | --- | --- | --- | --- |
| cpap | 11,2 | 4,4–19,9 | null | 8 | AirSense 10 0,70–1,66 A @ 12 V (0,93 A při 10 cm H2O); AirMini 0,37–0,76 A |
| cpap-zvlhcovac | 45 | 20,8–67,3 | 73 | 8 | AirSense 10 + ClimateLineAir + zvlhčovač 3,12–5,61 A; AirSense 11 typ. 56,1 W, špička 73,2 W (230 V) |

**Na co si dát pozor.**
- Zvlhčovač a vyhřívaná hadice zvyšují spotřebu 3–5×. Pro provoz z baterie je to největší rozhodnutí; kalkulačka by měla nabídnout obě položky.
- Battery Guide (2018) pokrývá řadu Air10, ne AirSense 11. Pro AirSense 11 mám jen síťové hodnoty (56,1 W typ., zdroj 65 W, a to včetně ztrát zdroje). Proudy pro AirSense 11 na 12 V jsem v dokumentu výrobce nenašel.
- Battery Guide hostuje prodejce na CDN Shopify; je to ale dokument ResMed s číslem 198103/7.
- Napájení CPAP přes měnič 230 V výrobce nedoporučuje (Battery Guide, kapitola Converter or Inverter); hodnoty platí pro DC/DC převodník.
- CPAP je zdravotnický prostředek. Kalkulačka má počítat s plnou nocí a nesmí radit „vypnout zvlhčovač kvůli úspoře“ bez upozornění, ať se uživatel poradí s lékařem.
