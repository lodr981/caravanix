---
id: K-SPOTR-0008
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina voda podle modelů: proud, příkon a průtok tlakových čerpadel 12 V Shurflo 4008 (2,8–7,5 A, 11,3 l/min při 0 bar), Lilie Soft (max. 3,5–5,2 A, 7,5–11,3 l/min) a Fiamma Aqua 8 (1,4–2,7 A při 7 l/min, 3,8–4,7 A při 10 l/min) podle tabulky v těle karty."
hodnota: null
jednotka: "A, W, l/min"
rozsah: null
podminky: "Napájení 12 V, příkon = proud × 12 V. Proud membránového čerpadla roste s tlakem v rozvodu, průtok s tlakem klesá; průtok výrobci udávají při 0 bar (volný výtok). Čerpadla jsou pro přerušovaný provoz, běží jen při odběru vody. Shurflo: model 55 psi s bypassem. Lilie: katalog uvádí jen největší proud."
zdroje:
  - typ: navod
    nazev: "SHURflo: 4008 RV By-Pass Pump, Installation & Maintenance Manual (kopie u výrobce vozů Forest River)"
    url: "https://www.forestriverinc.com/brochures/0000/0000WaterPumpShurfloManual.pdf"
    misto: "PDF s. 3, tabulka Typical Performance (55 psi models), PSI/Bar – GPM [LPM] – Amps: 0/0 11,3 l/min 2,8 A; 10/0,7 8,7 l/min 3,2 A; 20/1,4 7,2 l/min 4,2 A; 30/2,1 6,0 l/min 5,1 A; 40/2,8 5,3 l/min 6,1 A; 50/3,4 3,0 l/min 6,8 A; 55/3,8 0 l/min 7,5 A. PDF s. 2, Operation: bypass se otevírá asi od 40 psi, „intermittent duty only“. Stejný dokument jako K-VYROBCE-0005."
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Lilie GmbH & Co. KG: katalog 2015 (technické produkty a řešení), kapitola wasser – Soft Serie a Smart Serie (kopie u časopisu camperonline.it)"
    url: "https://www.camperonline.it/magazine/accessori/Lilie-2015.pdf"
    misto: "PDF s. 5, Soft Serie: LS4121 12 V 7,5 l/min, vypínací tlak 1,4 bar, max. Stromaufnahme 3,5 A; LS4142 12 V 11,3 l/min, 2,1 bar, 3,5 A; LS4144 12 V 11,3 l/min, 3,1 bar, 5,2 A; LS4242 24 V 11,3 l/min, 2,1 bar, 3,6 A. PDF s. 6, Smart Serie: LP1009 12 V 14,0 l/min, 2,5 bar, 6,5 A; LP1001 14,0 l/min, 4,5 bar, 6,9 A; LP1019 18,9 l/min, 2,5 bar, 10 A (řádky tabulky Smart jsou v PDF posunuté o jeden, pořadí hodnot sedí)."
    datum-overeni: 2026-11-29
  - typ: navod
    nazev: "Fiamma: Aqua 8, Self-Priming Pump – Installation and usage instructions (kopie u prodejce vancore.fr)"
    url: "https://vancore.fr/wp-content/uploads/notice-fiamma-aqua-8-7L-10L.pdf"
    misto: "PDF s. 3, tabulka Characteristics: 01216C01 (12 V) Absorption min 1,4 / max 2,7 A, Max. flow at 0 bar 7 l/min; 01216B01 (12 V) min 3,8 / max 4,7 A, 10 l/min; 01216C01A (24 V) min 0,5 / max 2 A, 7 l/min; Pressure switch 1,5 bar; voda +4 až +40 °C."
    datum-overeni: 2026-11-29
vypocet: "Shurflo: 2,8 × 12 = 33,6 → 34 W; 7,5 × 12 = 90 W; typická 5,1 A × 12 = 61,2 → 61 W (2,1 bar, střed tabulky; střed rozsahu proudu (2,8 + 7,5) / 2 = 5,15 A dává 62 W). Lilie Soft: 3,5 × 12 = 42 W; 5,2 × 12 = 62,4 → 62 W; typická = 42 W (největší proud běžných verzí 1,4 a 2,1 bar; jiný údaj výrobce není). Fiamma 7 l: 1,4 × 12 = 16,8 → 17 W; 2,7 × 12 = 32,4 → 32 W; typická (1,4 + 2,7) / 2 = 2,05 A → 24,6 → 25 W. Fiamma 10 l: 3,8 × 12 = 45,6 → 46 W; 4,7 × 12 = 56,4 → 56 W; typická 4,25 A → 51 W."
pouzito-v: [katalog-spotrebicu, kalkulacka-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0008-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Průtok | Model → hodnota |
| --- | --- | --- | --- | --- |
| cerpadlo-shurflo-4008 | 61 | 34–90 | 11,3 l/min při 0 bar, 6,0 l/min při 2,1 bar | 2,8 A (0 bar) až 7,5 A (3,8 bar, vypnutí) |
| cerpadlo-lilie-soft | 42 | 42–62 | 7,5–11,3 l/min | LS4121 a LS4142 max. 3,5 A; LS4144 (3,1 bar) max. 5,2 A |
| cerpadlo-fiamma-aqua8-7 | 25 | 17–32 | 7 l/min | 01216C01: 1,4–2,7 A |
| cerpadlo-fiamma-aqua8-10 | 51 | 46–56 | 10 l/min | 01216B01: 3,8–4,7 A |

**Na co si dát pozor.**
- Lilie Smart (14–18,9 l/min, 6,5–10 A) do katalogu nedávám: je to velké čerpadlo s elektronickou regulací, pro běžnou dodávku netypické. Údaje jsou v tabulce zdroje, kdyby je hlavní vlákno chtělo.
- Katalog Lilie je z roku 2015 a jen v kopii u italského časopisu. Novější technický list výrobce jsem v rozpočtu nenašel. Návod Lilie (K-VYROBCE-0006) proud ani průtok neuvádí.
- **Rozdíl proti generické položce `cerpadlo` (K-SPOTR-0005, ověřeno):** tam je Fiamma 10 l/min 3,4 A podle prodejce, návod výrobce dává 3,8–4,7 A; horní mez generické položky 54 W je pod 56 W z návodu. Test podstatnosti: rozdíl 2 W u spotřebiče, který běží minuty denně, nemění rozhodnutí uživatele. Jen poznámka, generickou položku neměním.
- Shurflo: s bypassem čerpadlo nad asi 2,8 bar nevypíná, ale točí se dál s malým průtokem a velkým proudem (6–7,5 A). Při pomalém odběru (sprcha na úsporu) proto bere víc než při plně otevřeném kohoutku. Jištění a průřez řeší K-VYROBCE-0005, ne tato karta.
- Doba chodu za den v návodech není, `hodinDenne` null jako u K-SPOTR-0005.
- Všechny tři dokumenty jsou kopie (výrobce vozů, časopis, prodejce). Otevřené PDF, text přes pdftotext.
