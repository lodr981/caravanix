---
id: K-HMOT-0005
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Hustota motorové nafty při 15 °C podle evropské specifikace (EN 590) je 820 až 845 kg/m3 (0,820 až 0,845 kg/l); u zimních a arktických tříd se hodnoty podle klimatu liší."
hodnota: 0.832
jednotka: kg/l
rozsah: [0.820, 0.845]
podminky: "Letní třída při 15 °C. Pro výpočet hmotnosti nafty v nádrži je 0,832 kg/l střed rozsahu (pomocná hodnota, ne ze zdroje); nejistota je do ±1,5 %, pro nádrž 80 l to je ±1 kg. Zimní třídy mohou mít dolní mez nižší (hodnota nepotvrzena otevřeným zdrojem)."
zdroje:
  - typ: clanek
    nazev: "IEA Advanced Motor Fuels TCP, Fuel properties, Table 1 (Selected requirements ... diesel fuel properties in Europe and in the U.S.)"
    url: "https://iea-amf.org/content/fuel_information/diesel_gasoline/fuel_properties"
    misto: "Table 1, řádek Density at 15 °C, sloupec Standard A (2022), poznámka b"
    datum-overeni: 2026-11-30
vypocet: "m [kg] = V [l] * 0,832. Příklad: 70 l * 0,832 = 58,2 kg."
pouzito-v: [kalkulacka-hmotnost-napravy]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-HMOT-0005-2026-11-30.md
schvalil: null
---

Poznámky rešeršéra: zdroj je sekundární (agentura IEA), tabulka uvádí „Standard A“, číslo EN 590 přímo neuvádí; samotná norma je placená a neotevřena. Kvůli praktické přesnosti (±1 kg na nádrž) to pro kalkulačku stačí. Střed 0,832 je naše volba pro výpočet.
