---
id: K-SPOTR-0051
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina stálé odběry: vlastní spotřeba měniče 12 V / 230 V naprázdno (bez zátěže) a v úsporném režimu (ECO, AES, Search) podle tabulky v těle karty."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Zero-load power = příkon zapnutého měniče z baterie bez připojeného spotřebiče (12V verze). ECO / Search mode = měnič se jen periodicky probouzí a zkouší zátěž; plný příkon jen při připojeném spotřebiči. AES = úsporný režim MultiPlus. Hodnoty pro 12 V (první číslo z trojice 12 / 24 / 48 V)."
zdroje:
  - typ: datasheet
    nazev: "Victron Phoenix Inverter VE.Direct 250VA–1200VA (a 12/1600), datasheet"
    url: "https://www.victronenergy.com/upload/documents/Datasheet-Phoenix-Inverter-VE.Direct-250VA-1200VA-EN.pdf"
    misto: "s. 2, tabulka Inverter, řádek Zero-load power (12 V): 12/250 4,2 W; 12/375 5,6 W; 12/500 6 W; 12/800 6,5 W; 12/1200 10 W; 12/1600 12 W. Default zero-load power in ECO mode (12 V): 0,8 / 0,9 / 1 / 1 / 1 W; 12/1600 1,8 W"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Victron Phoenix Inverter Smart 1600VA–5000VA, datasheet"
    url: "https://www.victronenergy.com/upload/documents/Datasheet-Phoenix-Inverter-Smart-1600VA-5000VA-EN.pdf"
    misto: "s. 2, řádky Zero load power 12/24/48 V: 12/1600 8 W; 12/2000 8 W; 12/3000 12 W. Zero load power in ECO mode: 0,6 W; 0,6 W; 1,5 W"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Victron MultiPlus inverter/charger 800VA–5kVA, datasheet"
    url: "https://www.victronenergy.com/upload/documents/Datasheet-MultiPlus-inverter-charger-800VA-5kVA-EN.pdf"
    misto: "s. 2, sekce Inverter (12 V / 24 V): Zero load power C12/800 8 W, C12/1200 8 W, C12/1600 8 W, C12/2000 9 W, 12/3000/120 20 W; Zero load power in AES mode 5 / 5 / 5 / 7 / 15 W; Zero load power in Search mode 2 / 2 / 2 / 3 / 8 W"
    datum-overeni: 2026-11-29
vypocet: "Malý měnič (do 1600 VA): typická 8 W = medián hodnot tříd 800–1600 VA (6,5; 8; 8; 10; 12), rozsah 4,2–12 W, pohotovost 1 W (ECO 12/800–12/1200; rozsah 0,6–2 W). Velký měnič nebo měnič-nabíječka (2–3 kVA): typická 20 W (MultiPlus 12/3000, aby spotřeba nebyla podhodnocena), rozsah 8–20 W, pohotovost 8 W (Search mode MultiPlus 12/3000; Phoenix Smart 12/3000 ECO 1,5 W). Den naprázdno: 8 W × 24 h = 192 Wh; 20 W × 24 h = 480 Wh."
pouzito-v: [katalog-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0051-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Pohotovost W | h/den | Modely → hodnota (12 V) |
| --- | --- | --- | --- | --- | --- |
| menic-maly-naprazdno | 8 | 4,2–12 | 1 | null | Phoenix 12/250 4,2 W … 12/1200 10 W, ECO 0,8–1 W; Phoenix Smart 12/1600 8 W, ECO 0,6 W; MultiPlus 12/800–1600 8 W, Search 2 W |
| menic-velky-naprazdno | 20 | 8–20 | 8 | null | MultiPlus 12/3000 20 W, AES 15 W, Search 8 W; Phoenix Smart 12/3000 12 W, ECO 1,5 W; MultiPlus 12/2000 9 W |

**Na co si dát pozor.**
- Všechny tři datasheety jsou od jednoho výrobce (zveřejňuje hodnoty přehledně pro celou řadu). Pro neutralitu doporučuji doplnit aspoň jeden měnič jiného výrobce; v rozpočtu jsem ho nehledal.
- Ztráta naprázdno je u celodenně zapnutého měniče často větší než spotřeba drobných spotřebičů na 230 V (192–480 Wh/den). Kalkulačka by měla mít volbu „měnič zapnutý celý den / jen při použití / úsporný režim“.
- Úsporný režim (ECO, Search) nemusí poznat malé zátěže (nabíječka telefonu, router); měnič je pak „nevidí“ a nespustí. Hodnoty pohotovosti platí jen bez zátěže.
- Účinnost při zátěži (max. 89–95 %) je jiná věc; tato karta řeší jen chod naprázdno.
