---
id: K-HMOT-0003
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Zatížení zadní nápravy se spočítá z momentové rovnováhy kolem přední nápravy jako součet (hmotnost položky krát vzdálenost jejího těžiště od přední nápravy směrem dozadu) dělený rozvorem; zatížení přední nápravy je celková hmotnost minus zatížení zadní nápravy."
hodnota: null
jednotka: kg
rozsah: null
podminky: "Vůz stojí na rovině, zatížení nápravy je statické svislé (tak je náprava definována v 1230/2012 čl. 2). Dvě nápravy, rozvor L > 0. Vzdálenost x se měří od osy přední nápravy; položka za zadní nápravou má x větší než L a přední nápravu odlehčuje. Platí pro vůz se dvěma nápravami, ne pro tandem."
zdroje:
  - typ: norma
    nazev: "Nařízení Komise (EU) č. 1230/2012, čl. 2 (kopie legislation.gov.uk): definice zatížení nápravy jako statického svislého zatížení a rozvoru"
    url: "https://www.legislation.gov.uk/eur/2012/1230/article/2"
    misto: "čl. 2, 'technically permissible maximum mass on the axle' (bod 13), 'wheelbase' (bod 25)"
    datum-overeni: 2026-11-30
vypocet: "R = Σ(m_i * x_i) / L; F = M - R, kde M = Σ m_i. Ruční příklad: rozvor L = 3 800 mm; prázdný vůz vážením: přední 1 300 kg, zadní 900 kg (M0 = 2 200 kg, x0 = 900 * 3 800 / 2 200 = 1 554,5 mm od přední nápravy, tedy R0 = 900). Přidáme položky: voda 100 kg při x = 3 000 mm, baterie 50 kg při x = 2 000 mm, nafta navíc 40 kg při x = 4 500 mm (za zadní nápravou je x > L). Σ(m*x) položek = 100*3000 + 50*2000 + 40*4500 = 300 000 + 100 000 + 180 000 = 580 000 kg*mm. Přírůstek zadní nápravy = 580 000 / 3 800 = 152,6 kg. Zadní R = 900 + 152,6 = 1 052,6 kg. Celkem M = 2 200 + 190 = 2 390 kg. Přední F = 2 390 - 1 052,6 = 1 337,4 kg. Podíl přední nápravy = 1 337,4 / 2 390 = 56,0 %."
pouzito-v: [kalkulacka-hmotnost-napravy]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-HMOT-0003-2026-11-30.md
schvalil: null
---

Poznámky rešeršéra: u vzorce nemáme otevřený zdroj, který by jej uváděl (Engineers Edge z RESERSE_POSTUPY jsme v tomto kole neotevřeli, stav S). Je to statika (rovnováha momentů); karta stojí na definicích z 1230/2012 a na ručním příkladu. Doporučuji nezávislou kontrolu příkladu (overovatel) a případně doložit vzorec z podkladu výrobce vozu. Čísla v příkladu jsou ilustrativní, ne data žádného vozu. Pozor: příklad s nádrží za zadní nápravou je jen ukázka znaménka.
