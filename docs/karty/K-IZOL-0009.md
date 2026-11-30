---
id: K-IZOL-0009
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Spalování propanu nebo petroleje v otevřeném plameni uvolňuje do prostoru přibližně 0,1 kg vodní páry na kWh jmenovitého příkonu spotřebiče."
hodnota: 0.1
jednotka: "kg/kWh"
rozsah: [0.1, 0.13]
podminky: "Spotřebič bez odvodu spalin (vařič, katalytické topidlo). Spotřebič s odvodem spalin ven vlhkost do prostoru nevrací. Horní mez 0,13 kg/kWh je vlastní stechiometrický odhad (1,64 kg vody na kg propanu při asi 12,9 kWh/kg); zdroj odhadu je jen výsledek hledání, neotevřený."
zdroje:
  - typ: clanek
    nazev: "Boyd, Cooper, Oreszczyn, BSERT 9(3) 1988 (cituje BS 5250)"
    url: "https://www.aivc.org/sites/default/files/airbase_3509.pdf"
    misto: "Table 1, řádek Bottled gas or paraffin only: celkový příkon × doba provozu × 0,1 kg/kWh"
    datum-overeni: 2026-11-30
  - typ: norma
    nazev: "BS 5250 (jen číslo, text neotevřen; zdroj Boydovy tabulky)"
    url: ""
    misto: ""
    datum-overeni: 2026-11-30
vypocet: "kg vody = příkon [kW] · doba [h] · 0,1"
pouzito-v: [vetrani-kondenzace]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-IZOL-0009-2026-11-30.md
schvalil: null
---

Poznámky rešeršéra: Jediný otevřený zdroj, a ten cituje starší BS 5250. Vlastní stechiometrie dává o asi 30 % víc, proto rozsah 0,1 až 0,13. V kalkulačce raději počítat s horní mezí.
