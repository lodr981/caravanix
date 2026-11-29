---
id: K-SPOTR-0054
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina zásuvky: vestavná USB-C zásuvka dá 60 W (20 V × 3 A) nebo 100 W (20 V × 5 A). Ze 12 V proto bere aspoň 5,0 A, resp. 8,3 A. V klidu bere 0,01–0,13 W."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Jmenovitý výstup podle USB Power Delivery a listu výrobce. Proud ze 12 V = výstup / 12 V, tedy bez ztrát převodníku. Účinnost výrobci v našich zdrojích neuvádějí, skutečný proud je o ztráty vyšší. 20 V umí jen zásuvka se zvyšujícím měničem (step-up, buck-boost). Zásuvka bez něj dá z 12 V nejvýš 12 V × 3 A = 36 W. 5 A potřebuje kabel USB-C s e-markerem (označený 5 A)."
zdroje:
  - typ: norma
    nazev: "USB-IF, USB Charger (USB Power Delivery), stránka standardu"
    url: "https://www.usb.org/usb-charger-pd"
    misto: "Odstavec o PD 3.1: před touto revizí byla PD omezena na 100 W při 20 V a kabelu USB Type-C dimenzovaném na 5 A; nová pevná napětí 28/36/48 V dávají 140/180/240 W"
    datum-overeni: 2026-11-29
  - typ: clanek
    nazev: "Renesas Engineer School, USB Power Delivery 2/5 (shrnutí USB PD 3.2 od výrobce řadičů)"
    url: "https://www.renesas.com/en/support/engineer-school/usb-power-delivery-02-fast-role-swap-programmable-power-supply"
    misto: "Table 1: Normative Voltages and Currents for source: 45–60 W až 3 A při 20 V; 60–100 W potřebuje kabel 5 A; standardní kabel USB-C nese nejvýš 3 A"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Pro Car, Power USB-C Einbausteckdose PD/QC 60 W ohne LED (Art. Nr. 67352551), datový list 13.03.2025 (hostuje Conrad)"
    url: "https://asset.conrad.com/media10/add/160267/c1/-/gl/003398292DS00/karta-katalogowa-3398292-wbudowane-gniazdo-zasilania-usb-c-pdqc-60-w-plyta-montazowa-bez-diody-led-procar-12-v-24-v.pdf"
    misto: "s. 1: Eingangsspannung 8–30 V DC; Ausgangsleistung max. 60 W; tabulka: při vstupu 12,0 V i 24,0 V výstup 5/9/12/15/20 V po 3,0 A; Stromaufnahme Leerlauf < 5 mA"
    datum-overeni: 2026-11-29
  - typ: navod
    nazev: "tigerexped convertiger 100 (TEX4216), návod V1.0"
    url: "https://www.tigerexped.de/mediafiles/downloads/tigerexped-power/tex4216-convertiger-100-manual.pdf"
    misto: "s. 2, Specifications: Input DC 9–30 V; Output max. 100 W; USB-C PD3.0 5 V/3 A, 9 V/3 A, 12 V/3 A, 15 V/3 A, 20 V/5 A (100 W max.); Standby Consumption 13 V: 10,19 mA = 0,132 W; 26 V: 6,93 mA = 0,180 W; Cable gauges 12 V: 4 m 2,5 mm², 7 m 4 mm², 10 m 6 mm² (délka tam i zpět)"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "tigerexped convertiger100 pro Berker (nová verze), technické údaje na stránce prodejce Reimo"
    url: "https://www.reimo.com/en/new-in/elektrik-fuer-wohnmobile-batterien/usb-steckdose/81217/usb-c/usb-a-buck-boost-charger-110w-convertiger100-for-berker-without-mounting-frame"
    misto: "Technical specifications: Input 12 V/24 V DC (10–30 V); USB-C 5–20 V / 5 A (100 W max, at Vin > 11.8 V); both ports simultaneously USB-C max. 65 W, USB-A max. 36 W (at Vin > 13.8 V); Good to know: USB-C cable quality (E-mark required for 5A)"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Scanstrut ROKK Charge Pro SC-USB-03, Product Range Info Issue 2 a stránka výrobce"
    url: "https://www.scanstrut.com/file/inline/upload/USB_Chargers/SC-USB-03/New_SC-USB-03_Product_Range_Info_-_Issue_2.pdf"
    misto: "Technical information: Input 10–32 V DC; Input current Max 6 A; Output Type C (12V System) 5 V 3 A, 9 V 3 A, 12 V 3 A MAX; (24V System) až 20 V 3 A; Standby draw 0,01 W. Stránka https://www.scanstrut.com/rv/charge/usb/rokk-charge-pro: USB-C 60 W max on 24V system, 36 W max on 12V system"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Philippi, katalog USB-Ladetechnik, kapitola 26"
    url: "https://www.philippi-online.de/cdn/shop/files/USBLadesteckdosenStecker_26.pdf"
    misto: "s. 104 (2. strana PDF): USC 60, USB-C High-Power-Ladesteckdose mit integriertem Step-UP Wandler, 60 W bei DC 12/24 V Eingang, Eigenverbrauch < 5 mA; USC 50, USB-C Ladesteckdose PD/QC, 36 W bei DC 12 V, 50 W bei DC 24 V, Eigenverbrauch < 1 mA"
    datum-overeni: 2026-11-29
vypocet: "60 W = 20 V × 3 A; 60 W / 12 V = 5,0 A. 100 W = 20 V × 5 A; 100 W / 12 V = 8,3 A; při nejnižším vstupu pro plný výkon 11,8 V (Reimo, list convertiger100) 100 / 11,8 = 8,5 A. Bez zvyšovače: 12 V × 3 A = 36 W, 36 / 12 = 3,0 A. Klid: Pro Car < 5 mA × 12 V < 0,06 W; Philippi < 1–5 mA → < 0,012–0,06 W; convertiger 0,132 W při 13 V; Scanstrut 0,01 W."
pouzito-v: [katalog-spotrebicu, vyber-vybaveni]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0054-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Jmenovitý W | Proud ze 12 V (bez ztrát) | Klid W | Modely → hodnota |
| --- | --- | --- | --- | --- |
| zasuvka-usb-c-60 | 60 | 5,0 A | 0,06 | Pro Car 67352551 60 W i při 12 V, < 5 mA; Philippi USC 60 (step-up) 60 W při 12 V, < 5 mA |
| zasuvka-usb-c-100 | 100 | 8,3 A (8,5 A při 11,8 V) | 0,13 | tigerexped convertiger 100: 20 V/5 A, 0,132 W při 13 V |
| (jen poznámka) USB-C bez zvyšovače | 36 | 3,0 A | 0,01 | Scanstrut SC-USB-03 36 W na 12 V (60 W až na 24 V), max. vstup 6 A; Philippi USC 50 36 W při 12 V, < 1 mA |

**Na co si dát pozor.**
- **Účinnost ani vstupní proud při plném výkonu jsme u žádné 12V USB-C zásuvky nenašli.** Proud „bez ztrát“ je dolní mez. Scanstrut uvádí jen max. vstup 6 A pro celou zásuvku (USB-C + USB-A). Hlavní vlákno rozhodne, jestli okruh navrhovat z výstupu, nebo počkat na list s účinností.
- **Zásuvka „USB-C 60 W“ dává 60 W z 12 V jen se zvyšujícím měničem.** Řada zásuvek (Scanstrut, Philippi 36 W) dá při 12 V nejvýš 36 W (12 V × 3 A). Notebook, který chce 20 V, pak nabíjí pomalu nebo vůbec. Do výběru vybavení patří tip „pro notebook zásuvka s 20 V (step-up)“.
- 100 W jde jen s kabelem 5 A (e-marker), jinak jen 60 W (USB-IF, Renesas, Reimo u convertiger100).
- tigerexped v návodu doporučuje průřez kabelu podle délky (12 V: 4 m 2,5 mm², 7 m 4 mm², 10 m 6 mm²). Hodí se jako doporučení výrobce (`doporuceni-vyrobcu.json`, karta K-VYROBCE); to zde nezakládám.
- Reimo u novější verze convertiger100 uvádí USB-A 36 W a souběh USB-C 65 W + USB-A 36 W; návod V1.0 uvádí USB-A 20 W. Pro USB-C (100 W) se zdroje shodují.
- Renesas je výrobce řadičů USB PD, ne USB-IF. Text specifikace USB PD (zip na usb.org) jsem nestahoval. Hodnota 100 W = 20 V × 5 A je přímo na stránce USB-IF.
