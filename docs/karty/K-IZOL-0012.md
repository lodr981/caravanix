---
id: K-IZOL-0012
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Difuzně ekvivalentní tloušťka vrstvy je sd = μ · d (m), kde μ je faktor difuzního odporu a d tloušťka vrstvy; podle DIN 4108-3 se vrstvy třídí: pod 0,5 m difuzně otevřené, 0,5–10 m brzdící, 10–100 m silně brzdící, 100–1500 m uzavírající, nad 1500 m parozábrana."
hodnota: null
jednotka: "m"
rozsah: null
podminky: "Třídění podle DIN 4108-3, jak ho cituje baunetzwissen (české názvy kategorií jsou náš překlad). Příklad ze zdroje: PE fólie 0,1 mm, μ = 100 000 → sd = 10 m."
zdroje:
  - typ: clanek
    nazev: "baunetzwissen, Funktion und Eigenschaften der Dampfbremse"
    url: "https://www.baunetzwissen.de/geneigtes-dach/fachwissen/dampfbremse/funktion-und-eigenschaften-der-dampfbremse-158447"
    misto: "Odstavec Diffusionswiderstand und sd-Wert"
    datum-overeni: 2026-11-30
  - typ: clanek
    nazev: "Wikipedia (de), Glaser-Verfahren (tlak páry se vynáší podle sd)"
    url: "https://de.wikipedia.org/wiki/Glaser-Verfahren"
    misto: "Ablauf des Glaser-Verfahrens, krok 4"
    datum-overeni: 2026-11-30
vypocet: "sd = μ · d"
pouzito-v: [kalkulacka-skladba, kalkulacka-rosny-bod]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-IZOL-0012-2026-11-30.md
schvalil: null
---

Poznámky rešeršéra: Wikipedia sd = μ·d výslovně nepíše, jen „aus Schichtdicke und μ“; vzorec je v baunetzwissen. sd plechu ve veřejném zdroji nenalezeno; doporučuji brát plech jako nekonečné sd (zjednodušení musí schválit odborník). Pravidlo „sd vnitřní aspoň 6× vyšší než vnější“ platí v baunetzwissen jen pro šikmé střechy a do této karty nevstupuje.
