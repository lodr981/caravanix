---
id: K-VODA-0014
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Tlakové čerpadlo Shurflo Trail King 7 (12 V) dává 7,0 l/min, vypíná při 1,4 bar (20 psi, 2095-204-112) nebo 2,0 bar (30 psi, 2095-204-113) a odebírá nejvýše 3,5 A, respektive 3,7 A; Trail King 10 dává 10 l/min a odebírá nejvýše 4,6 A při 2,0 bar (30 psi)."
hodnota: 3.5
jednotka: "A (max., Trail King 7, 20 psi)"
rozsah: [3.5, 4.6]
podminky: "Maximální proud z katalogové tabulky výrobce, tj. horní odhad pro jištění a bilanci; u neznámého modelu se pro jištění bere nejvyšší z uvedených 4,6 A. „Při 0 bar“ katalog výslovně neuvádí (oprava po ověření 30. 11.). Typický proud při průtoku je nižší. Průtok je při nulovém protitlaku; při otevřených kohoutcích a výškových rozdílech je nižší. Čerpadlo je samonasávací do 2,44 m, snese chod nasucho, má vestavěný zpětný ventil."
zdroje:
  - typ: datasheet
    nazev: "Pentair SHURflo, EMEA RV Catalog"
    url: "https://www.pentair.com:443/content/dam/extranet/web/nam/shurflo/catalogs/shurflo-emea-rv-catalog.pdf"
    misto: "Tabulka „Classic Series Multi-Fixture Automatic Demand Pumps“: Trail King 7, 2095-204-112: 1,8 GPM (7,0 LPM), 3,5 A, 20 PSI (1,4 BAR); 2095-204-113: 3,7 A, 30 PSI (2,0 BAR); Trail King 10, 2095-403-143: 2,6 GPM (10 LPM), 4,6 A, 30 PSI (2,0 BAR). Text vedle tabulky: self-prime do 8 ft, chod nasucho, zpětný ventil, nastavitelný spínač"
    datum-overeni: 2026-11-30
vypocet: ""
pouzito-v: [kalkulacka-sobestacnost, kalkulacka-prurezu]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-VODA-0014-2026-11-30.md
schvalil: null
---

Poznámky rešeršéra: jeden otevřený zdroj výrobce. Řádek Trail King 10, 2095-403-144 (45 psi, 3,1 A) vyšel z extrakce textu s nižším proudem než model s 30 psi, což je nezvyklé, proto do karty nevstoupil. Opravuje prodejcům rozcházející se údaje v `RESERSE_POSTUPY.md` (1–4,5 A). Seaflo (asi 4 A, 5,5 GPM, 60 psi), Reich Power Jet Plus (75 W, 25 l/min, 2,1 bar) a Lilie mám jen z úryvků prodejců (S), proto nemají kartu. Fiamma Aqua 8 je v `RESERSE_POSTUPY.md`, kap. 3 (O, kopie návodu).
