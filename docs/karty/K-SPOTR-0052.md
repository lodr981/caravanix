---
id: K-SPOTR-0052
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina stálé odběry: vlastní spotřeba monitoru baterie (bočníku) a solárního regulátoru MPPT bez slunce podle tabulky v těle karty."
hodnota: null
jednotka: "W, h/den"
rozsah: null
podminky: "Proud z datasheetu výrobce × 12 V. Monitor baterie běží trvale. Regulátor MPPT bere proud z baterie jen tehdy, když panely nedodávají (noc); load off = výstup pro zátěž vypnutý, load on = zapnutý."
zdroje:
  - typ: datasheet
    nazev: "Victron SmartShunt, datasheet"
    url: "https://www.victronenergy.com/upload/documents/Datasheet-SmartShunt-EN.pdf"
    misto: "s. 2, tabulka: Supply voltage range 6,5–70 V DC; Current draw < 1 mA"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Victron SmartSolar MPPT 75/10, 75/15, 100/15, 100/20, datasheet"
    url: "https://www.victronenergy.com/upload/documents/Datasheet-SmartSolar-charge-controller-MPPT-75-10,-75-15,-100-15,-100-20-EN.pdf"
    misto: "s. 1, tabulka: Self-consumption – load on 12 V: 19 mA; Self-consumption – load off 12 V: 10 mA (24 V: 8 mA)"
    datum-overeni: 2026-11-29
vypocet: "Monitor baterie: < 0,001 A × 12 V = < 0,012 W, × 24 h = < 0,3 Wh/den. MPPT: 0,010 A × 12 V = 0,12 W (load off), 0,019 A × 12 V = 0,23 W (load on); 12 h noci × 0,12 W = 1,4 Wh."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0052-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Pohotovost W | h/den | Model → hodnota |
| --- | --- | --- | --- | --- | --- |
| monitor-baterie | 0,012 | 0,012–0,012 | 0,012 | 24 | SmartShunt < 1 mA |
| mppt-noc | 0,12 | 0,12–0,23 | 0,12 | null | SmartSolar 75/15: 10 mA (load off), 19 mA (load on) při 12 V |

**Na co si dát pozor.**
- Obě hodnoty jsou zanedbatelné (pod 2 Wh denně). Do katalogu je dávám hlavně proto, aby kalkulačka mohla ukázat, že tyhle „stálé odběry“ nevadí, na rozdíl od měniče naprázdno (K-SPOTR-0051).
- Monitor baterie s displejem a podsvícením (např. typ s panelem) bere víc; hodnotu pro takový typ jsem nehledal.
- Jeden výrobce; pro neutralitu doplnit jiného, pokud se položky dostanou do katalogu.
