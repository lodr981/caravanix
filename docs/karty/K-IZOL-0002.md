---
id: K-IZOL-0002
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Absolutní vlhkost vzduchu se z tlaku vodní páry počítá jako A = C · Pw / T, kde C = 2,16679 g·K/J, Pw je v Pa a T v K."
hodnota: 2.16679
jednotka: "g·K/J"
rozsah: null
podminky: "Pw v pascalech (1 hPa = 100 Pa), T v kelvinech (273,15 + °C). Výsledek v g/m³."
zdroje:
  - typ: datasheet
    nazev: "Vaisala, Humidity Conversion Formulas, B210973JA-F"
    url: "https://www.vaisala.com/sites/default/files/documents/Humidity_Conversion_Formulas_B210973JA-F.pdf"
    misto: "Rovnice (17), s. 13; příklad: Pw = 1870 Pa, 20 °C → 13,82 g/m³"
    datum-overeni: 2026-11-30
vypocet: "Potřebný objemový tok větrání V [m³/h] = G [g/h] / (A_vnitřní − A_venkovní) [g/m³], kde G je produkce vlhkosti. Toto je vlastní bilance rešeršéra, ne citovaná rovnice; zdroj slouží jen k převodu tlaku páry na g/m³."
pouzito-v: [kalkulacka-rosny-bod, vetrani-kondenzace]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-IZOL-0002-2026-11-30.md
schvalil: null
---

Poznámky rešeršéra: Jeden zdroj (Vaisala). Fyzikální kontrola (vlastní, ne zdroj): ρ = p/(Rv·T), Rv = 461,5 J/(kg·K) → C = 1000/461,5 = 2,167 g·K/J. Boydova rovnice p_i = p_e + 0,191·W/(N·V) z BSERT 9(3) má nejasné jednotky (dává jiný řád než bilance přes absolutní vlhkost), nepoužívat ji.
