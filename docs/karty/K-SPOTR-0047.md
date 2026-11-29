---
id: K-SPOTR-0047
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina elektronika: příkon nabíjení baterie malého dronu (USB-C PD 30 W) a nabíječky aku nářadí 18 V (4 A) podle tabulky v těle karty."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Hodnota je výstupní výkon nabíječky (horní mez); ke konci nabíjení odběr klesá, příkon ze sítě je o ztráty nabíječky vyšší. Nabíjecí proud nářadí závisí na teplotě a typu akumulátoru."
zdroje:
  - typ: datasheet
    nazev: "DJI Mini 4 Pro, Specs (dji.com)"
    url: "https://www.dji.com/global/mini-4-pro/specs"
    misto: "Battery, Energy: Intelligent Flight Battery 18,96 Wh; Charging Time 58 min (DJI 30W USB-C Charger, Two-Way Charging Hub), 70 min v dronu; Recommended Charger: DJI 30W USB-C Charger or other USB PD chargers (30 W), max. charging power 30 W"
    datum-overeni: 2026-11-29
  - typ: navod
    nazev: "Bosch GAL 18V-40 Professional, online návod, Technical Data (bosch-pt.co.in)"
    url: "https://bosch-pt.co.in/manuals/professional/in/en/online-manual/200590831/en-GB/12533007627.html"
    misto: "Technical Data: Charging current 4,0 A (depends on temperature and rechargeable battery type); Battery charging voltage 10,8–18 V"
    datum-overeni: 2026-11-29
vypocet: "Dron: 30 W (max. nabíjecí výkon). Jedna baterie 18,96 Wh za 58 min: 18,96 Wh / 0,97 h = 19,6 W průměrně, horní mez 30 W × 0,97 h = 29 Wh. Nářadí: 4,0 A × 18 V = 72 W výstupu (horní mez)."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0047-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | h/den | Model → hodnota |
| --- | --- | --- | --- | --- |
| nabijeni-dronu | 30 | 20–30 | null | DJI Mini 4 Pro: baterie 18,96 Wh, nabíječka 30 W, 58 min |
| nabijecka-naradi | 72 | 72–72 | null | Bosch GAL 18V-40: 4,0 A, 10,8–18 V |

**Na co si dát pozor.**
- U obou doložen jen jeden model. Větší drony a rychlonabíječky nářadí (8–12 A) berou víc; rozsah je proto zatím úzký.
- Dolní mez 20 W u dronu je průměr jednoho nabití (energie baterie / doba), ne údaj výrobce.
- Dron jde nabíjet přímo z 12 V přes USB-C PD nabíječku do auta (bez ztrát měniče); nabíječka nářadí je na 230 V, z baterie přes měnič.
- Doba nabití akumulátoru nářadí jsem z otevřené stránky nedoložil, proto `hodinDenne` null.
