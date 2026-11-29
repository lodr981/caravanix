---
id: K-SPOTR-0058
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina nabíjení: nabíjení tabletu 20 W (adaptér výrobce, baterie asi 29 Wh) a notebooku přes USB-C 65 W (20 V × 3,25 A)."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Hodnota = jmenovitý výstup adaptéru výrobce, tedy horní mez. Ke konci nabíjení odběr klesá. Ze zásuvky USB-C ve voze stejný výkon, jen když ho zásuvka dá: tablet 20 W dá každá USB-C PD zásuvka, notebook 65 W potřebuje 20 V a víc než 3 A, tedy zásuvku 100 W (K-SPOTR-0054)."
zdroje:
  - typ: datasheet
    nazev: "Apple iPad (A16, 11palcový), technické specifikace"
    url: "https://www.apple.com/ipad-11/specs/"
    misto: "In the Box: 20W USB-C Power Adapter; Power and Battery: Built-in 28,93-watt-hour rechargeable lithium-polymer battery; Charging via power adapter or USB-C to computer system"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "HP 65W USB-C LC Power Adapter (1P3K6AA), technické specifikace výrobce"
    url: "https://www.hp.com/ie-en/products/accessories/product-details/product-specifications/2100178696"
    misto: "All tech specs: Output power 65 W; Input frequency 47–63 Hz; Input operating current 1,6 A at 90 VAC max"
    datum-overeni: 2026-11-29
  - typ: norma
    nazev: "USB-IF, USB Charger (USB Power Delivery), stránka standardu"
    url: "https://www.usb.org/usb-charger-pd"
    misto: "Odstavec o PD 3.1: do 100 W při 20 V jen s kabelem USB Type-C 5 A; viz K-SPOTR-0054"
    datum-overeni: 2026-11-29
vypocet: "Tablet: 20 W (adaptér); jedno plné nabití aspoň 28,93 Wh plus ztráty (výrobce je neuvádí), při 20 W aspoň 28,93 / 20 = 1,45 h. Notebook: 65 W; 65 W / 20 V = 3,25 A > 3 A, proto zásuvka 60 W (20 V × 3 A) dá nejvýš 60 W a notebook nabíjí pomaleji. Z 12 V bez ztrát 65 / 12 = 5,4 A."
pouzito-v: [katalog-spotrebicu, vyber-vybaveni, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0058-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Špička W | Pohotovost W | Modely → hodnota |
| --- | --- | --- | --- | --- | --- |
| nabijeni-tabletu | 20 | 20–20 | null | null | Apple iPad (A16): adaptér 20 W, baterie 28,93 Wh |
| notebook-usb-c-65 | 65 | 65–65 | null | null | HP 1P3K6AA: výstup 65 W |

**Na co si dát pozor.**
- U obou položek je doložen jen jeden výrobce. Lenovo (65 W USB-C, 20 V / 3,25 A) má stránku podpory za ochranou proti robotům (Access Denied). Samsung jsme kvůli rozpočtu nehledali. Rozsah je proto jen jedna hodnota. Než položky půjdou ven, doplnit druhého výrobce.
- Notebook 65 W je jmenovitý výkon adaptéru. Při běžné práci bere notebook méně; průměr výrobce neuvádí. Existující `notebook` (K-SPOTR-0006, MacBook Air 30–70 W) zůstává. `notebook-usb-c-65` je typ „běžný notebook s adaptérem 65 W“.
- `nabijeni-telefonu` (20 W) už má kartu s výrobcem (K-SPOTR-0006, adaptér Apple 20 W). Nic nového jsem nehledal.
- V EU Apple k iPadu adaptér v některých zemích nedává; 20 W je adaptér, který výrobce k tabletu uvádí.
