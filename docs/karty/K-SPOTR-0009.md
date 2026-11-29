---
id: K-SPOTR-0009
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, střešní ventilátor 12 V: příkon podle otáček 0,3–3 A (asi 4–36 W) u Fiamma Turbo-Vent podle listu výrobce; MaxxFan Deluxe vyžaduje okruh aspoň 5 A (60 W jako horní mez); příkon po jednotlivých stupních výrobci v našich zdrojích neuvádějí, typická hodnota 12 W (asi 1 A) zůstává z K-SPOTR-0006."
hodnota: 12
jednotka: "W (typická hodnota)"
rozsah: [4, 60]
podminky: "Napájení 12 V, příkon = proud × 12 V. Ventilátory s plynulou nebo stupňovou regulací otáček; příkon roste s otáčkami. 60 W je proud okruhu, který výrobce MaxxFan předepisuje, ne naměřený odběr."
zdroje:
  - typ: datasheet
    nazev: "Fiamma: Turbo-Vent / Turbo-Vent Premium, produktový list EN (fiamma.it)"
    url: "https://fiamma.it/virtual-tour/wp-content/uploads/2023/02/Turbo-Vent_Turbo-Vent_Premium_EN.pdf"
    misto: "s. 1, tabulka Turbo-Vent (03623F02-): Feeding tension 12 V; Absorbed power 36 W; Min. electric input 0,3 A; Max electric input 3 A; Max air flow 35 m³/min; popis „12 V DC variable speed motor“. Stejné hodnoty na s. 2 pro Turbo-Vent Premium."
    datum-overeni: 2026-11-29
  - typ: navod
    nazev: "Airxcel MaxxAir: MAXXFAN Installation Instructions, Information and Operating Guide for MAXXFAN Deluxe models 5100KI, 6200KI, 7000KI, 7500KI (+ KI40), soubor 8014168"
    url: "https://cdn.shopify.com/s/files/1/2528/9006/files/8014168_manual.pdf"
    misto: "s. 1: „designed for a nominal 12 Volt DC system and requires a circuit capable of supplying a minimum of 5 amps“. Odběr podle rychlosti (10 stupňů v ručním režimu) návod neuvádí."
    datum-overeni: 2026-11-29
vypocet: "Fiamma: 0,3 A × 12 V = 3,6 → 4 W; 3 A × 12 V = 36 W (= Absorbed power 36 W z listu). MaxxFan: 5 A × 12 V = 60 W (horní mez okruhu). Typická 12 W = 1 A × 12 V z K-SPOTR-0006 (prodejce eTrailer, MaxxFan střední stupeň); leží v rozsahu Fiamma 0,3–3 A."
pouzito-v: [katalog-spotrebicu, kalkulacka-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0009-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

Upřesňuje řádek `ventilator-strecha` z K-SPOTR-0006: dolní mez 2 W (0,2 A, prodejce Reimo) → 4 W (0,3 A, list výrobce Fiamma), horní mez 60 W zůstává, ale nově je doložená předpisem okruhu výrobce MaxxFan místo odpovědi prodejce. Typická hodnota 12 W se nemění.

**Co se nepodařilo doložit.**
- Příkon po stupních (nízký / střední / vysoký) žádný ze tří výrobců v otevřených dokumentech nemá: Fiamma dává jen min. a max. proud, MaxxFan jen okruh 5 A, Dometic Fan-Tastic Vent 3350 na stránce výrobce (https://www.dometic.com/en/product/dometic-fantastic-vent-3350-75) uvádí jen 12 V, 920 m³/h, tři stupně a „low amp draw“ bez čísla.
- Typická hodnota 12 W proto nemá zdroj výrobce, jen prodejce (K-SPOTR-0006). Test podstatnosti: ventilátor 12 W proti středu Fiamma rozsahu asi 20 W dělá při 8 h chodu rozdíl kolem 64 Wh/den; rozhodnutí o baterii to u běžné sestavy nemění. Kdo chce mít jistotu, zadá horní mez 36 W (Fiamma na plný výkon).
- Rozběhový proud MaxxFan (prodejci uvádějí asi 9 A) výrobce neuvádí, `spickaW` null.
