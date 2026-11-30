---
id: K-IZOL-0003
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Odpory při přestupu tepla pro výpočet U jsou Rsi = 0,10 (tok tepla nahoru), 0,13 (vodorovně), 0,17 (dolů) a Rse = 0,04 m²·K/W."
hodnota: 0.13
jednotka: "m²·K/W"
rozsah: [0.10, 0.17]
podminky: "Rsi podle směru toku tepla: nahoru 0,10, vodorovně 0,13 (stěny), dolů 0,17 (podlaha). Rse = 0,04 pro vnější stranu. Jde o standardní výpočtové hodnoty pro U, ne pro povrchovou teplotu (tam se používá vyšší Rsi, jen úryvek z českých skript)."
zdroje:
  - typ: clanek
    nazev: "Ravago Building Solutions, knowledge base, Heat transfer coefficient (sekundární; norma není jmenována)"
    url: "https://ravagobuildingsolutions.com/hu/en/knowledgebase/heat-transfer-coefficient"
    misto: "Glossary: Rsi 0,10 / 0,13 / 0,17 podle směru, Rse 0,04"
    datum-overeni: 2026-11-30
  - typ: norma
    nazev: "EN ISO 6946, příloha C (Surface resistances); jen číslo, text neotevřen"
    url: ""
    misto: "příloha C (podle obsahu DIN EN ISO 6946:2018, jen z výsledku hledání)"
    datum-overeni: 2026-11-30
vypocet: "U = 1 / (Rsi + Σ d/λ + Rse)"
pouzito-v: [kalkulacka-ztrata, kalkulacka-rosny-bod]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-IZOL-0003-2026-11-30.md
schvalil: null
---

Poznámky rešeršéra: Slabá karta. Hodnoty jsem otevřel jen v sekundárním zdroji (výrobce izolace), ne v normě. tzb-info nápověda (RT = Rsi + R + Rse) čísla neuvádí. Ověřovatel by měl potvrdit proti BRE BR 443 nebo textu EN ISO 6946. Pro vozidlo za jízdy je Rse nižší vlivem větru; zdroj nenalezen.
