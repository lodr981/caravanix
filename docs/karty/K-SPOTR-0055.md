---
id: K-SPOTR-0055
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina zásuvky a stálý odběr: dvojitá USB-A zásuvka 12 V dá 15–25 W (typicky 2 × 2,5 A při 5 V = 25 W). Vestavná USB zásuvka bez zátěže bere typicky 0,06 W, v našich zdrojích 0,01–0,24 W."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Výstup = 5 V × součet proudů portů podle listu výrobce. Proud ze 12 V = výstup / 12 V, bez ztrát převodníku (účinnost výrobci neuvádějí). Klidový odběr = proud naprázdno × 12 V, na jednu zásuvku připojenou trvale (bez vypínače)."
zdroje:
  - typ: datasheet
    nazev: "Pro Car, Power USB Doppelsteckdose (Art. Nr. 67321000, 67321500), datový list 02.07.2019 (hostuje ELV)"
    url: "https://media.elv.com/file/116570_data_doppelsteckdose.pdf"
    misto: "s. 1: Eingangsspannung 8–34 V DC; Ausgangsspannung 5 V DC; Ausgangsstrom max. 5 A (2 × 2,5 A); Ausgangsstrom Dauer 4,4 A (2 × 2,2 A); Stromaufnahme < 3 mA (Leerlauf)"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Philippi, katalog USB-Ladetechnik, kapitola 26"
    url: "https://www.philippi-online.de/cdn/shop/files/USBLadesteckdosenStecker_26.pdf"
    misto: "s. 103 (1. strana PDF): USD 5D a USD 12/24 A výstup 5 V, 2 × 2,5 A; USD FM a USD GW 5 V, 2 × 1,5 A. s. 104 (2. strana PDF): Eigenverbrauch USB-C a USB-C/A zásuvek < 1 mA až < 5 mA podle typu"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Offgridtec USB-Doppelsteckdose (Art.-Nr. 8-01-014880), datový list"
    url: "https://b2b.offgridtec.com/media/product_attachements/Offgridtec_USB-Doppelsteckdose_8-01-014880.pdf"
    misto: "s. 1, Technische Daten: USB-A 5 V / 2,4 A; USB-C 5–12 V / 2,4 A; Stromaufnahme (Ruhestrom) 20 mA (hodnoty ve sloupci posunuté o řádek, přiřazeno podle pořadí)"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Scanstrut ROKK Charge Pro SC-USB-03, Product Range Info Issue 2"
    url: "https://www.scanstrut.com/file/inline/upload/USB_Chargers/SC-USB-03/New_SC-USB-03_Product_Range_Info_-_Issue_2.pdf"
    misto: "Technical information: Standby draw 0,01 W"
    datum-overeni: 2026-11-29
  - typ: navod
    nazev: "tigerexped convertiger 100 (TEX4216), návod V1.0"
    url: "https://www.tigerexped.de/mediafiles/downloads/tigerexped-power/tex4216-convertiger-100-manual.pdf"
    misto: "s. 2, Standby Consumption: 13 V: 10,19 mA = 0,132 W"
    datum-overeni: 2026-11-29
vypocet: "USB-A: 2 × 2,5 A × 5 V = 25 W (Pro Car, Philippi USD 5D), trvale 2 × 2,2 A × 5 V = 22 W; 2 × 1,5 A × 5 V = 15 W (Philippi USD FM). 25 W / 12 V = 2,1 A. Klid: Scanstrut 0,01 W; Pro Car < 3 mA × 12 V < 0,036 W; Pro Car 60 W a Philippi < 5 mA × 12 V < 0,06 W; convertiger 0,132 W; Offgridtec 20 mA × 12 V = 0,24 W. Typická 0,06 W = nejčastější horní mez v listech (< 5 mA); za den 0,06 × 24 = 1,4 Wh, horní mez 0,24 × 24 = 5,8 Wh na zásuvku."
pouzito-v: [katalog-spotrebicu, vyber-vybaveni, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0055-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W | Proud ze 12 V | Klid W | Modely → hodnota |
| --- | --- | --- | --- | --- | --- |
| zasuvka-usb-a-dvojita | 25 | 15–25 | 2,1 A | 0,036 | Pro Car 67321000 2 × 2,5 A (trvale 2 × 2,2 A), < 3 mA; Philippi USD 5D 2 × 2,5 A; Philippi USD FM 2 × 1,5 A |
| usb-zasuvka-klid | 0,06 | 0,01–0,24 | 0,005 A | 0,06 | Scanstrut 0,01 W; Pro Car < 3 mA; Pro Car 60 W a Philippi < 5 mA; convertiger 0,132 W; Offgridtec 20 mA |

**Na co si dát pozor.**
- Listy udávají klidový proud jako horní mez („< 5 mA“). Typická hodnota 0,06 W je proto horní mez nejčastější skupiny, ne naměřený průměr.
- Klidový odběr se počítá jen u zásuvky trvale pod napětím. Zásuvka za vypínačem v klidu nebere nic.
- Offgridtec 8-01-014880 má v PDF hodnoty posunuté o řádek. Ruhestrom 20 mA sedí s listem 8-01-014910, kde je řádek správně.
- Ve výběru vybavení je zásuvka jen zapojení (0 Wh). Klidový odběr patří buď do `pohotovostW` zásuvky, nebo jako samostatná položka ve skupině `staly-odber`. Nemá se započítat dvakrát.
- Zásuvku 2 × 2,4 A přesně jsme v otevřeném listu nenašli. Doloženo je 2 × 2,5 A (Pro Car, Philippi) a 2,4 A na port u Offgridtec (USB-A + USB-C).
