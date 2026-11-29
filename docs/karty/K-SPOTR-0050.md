---
id: K-SPOTR-0050
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina komfort: příkon dodatečného vyhřívání sedadla 12 V na jedno sedadlo podle tabulky v těle karty."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Tři stupně, 10–70 W na sedadlo podle návodu výrobce. Maximální proud sady pro dvě sedadla 10 A, pro jedno sedadlo 5 A."
zdroje:
  - typ: navod
    nazev: "Dometic MagicComfort MSH300 / MSH301, návod k montáži a obsluze"
    url: "https://www.dometic.com/externalassets/msh301_72171.pdf"
    misto: "s. 19 (EN), kap. 10 Technical data: Operating voltage 12 V; Power adjustable to three levels, with 10–70 W per seat; Max. power consumption 10 A (MSH300, dvě sedadla), 5 A (MSH301, jedno sedadlo)"
    datum-overeni: 2026-11-29
vypocet: "Typická 70 W = nejvyšší stupeň na jedno sedadlo (vyhřívání se zapíná hlavně na zahřátí), rozsah 10–70 W. Kontrola: 5 A × 14 V (napětí za jízdy) = 70 W; při 12 V 5 A = 60 W."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0050-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | h/den | Model → hodnota |
| --- | --- | --- | --- | --- |
| vyhrivani-sedadla | 70 | 10–70 | null | Dometic MSH300/301: 10–70 W na sedadlo, max. 5 A na sedadlo |

**Na co si dát pozor.**
- Doložen jen jeden výrobce. Výchozí stupeň ani dobu do vypnutí návod neuvádí.
- Hodnota je na jedno sedadlo; v kalkulačce násobit počtem sedadel.
- Vyhřívání sedadla se většinou používá za jízdy (z alternátoru). Na stání z obytné baterie jen tehdy, když je zapojené přes ni; to rozhodne návrh zapojení.
