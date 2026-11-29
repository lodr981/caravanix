---
id: K-SPOTR-0053
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina zásuvky: zásuvka 12 V do zapalovače má pro návrh okruhu jmenovitý proud 16 A (192 W). Zásuvky v našich zdrojích snesou 16–20 A (192–240 W)."
hodnota: 192
jednotka: "W"
rozsah: [192, 240]
podminky: "Jmenovitý (největší dovolený) proud zásuvky × 12 V. Platí pro zásuvku samotnou. Zástrčka spotřebiče bývá slabší (8–16 A, často s vlastní pojistkou 8 A). Okruh se jistí nejvýš na jmenovitý proud zásuvky, kabel podle pojistky (kalkulačka průřezu)."
zdroje:
  - typ: navod
    nazev: "Pro Car, Einbau-Normsteckdose 16 A (Art.-Nr. 67617100), montážní návod 01/19 (hostuje prodejce Wunderlich)"
    url: "https://www.wunderlich.de/shop/data/10916/dateien/10916-17547.pdf"
    misto: "s. 1–2, Sicherheitshinweise a Bestimmungsgemäße Verwendung (i česky): „maximálním proudem 16 A“, obvod „chránit pojistkou s hodnotou maximálně 16 A“; 12–24 V, DIN EN ISO 4165"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Narva 81026BL Heavy-Duty Accessory Socket, stránka výrobce"
    url: "https://www.narva.com.au/products/81026BL/heavy-duty-accessory-socket"
    misto: "Specifications: Current Rating 20A at 12V, 10A at 24V; zásuvka pro zástrčky typu zapalovač"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Hager 945702505, Power socket outlet 12 V, 20 A for vehicle (moduly Integro), produktový list 02.03.2026"
    url: "https://assets.hager.com/step-content/P/PDS_156149449001EN/Document/std.lang.all/PDS_945702505_9001_en-GB.pdf"
    misto: "s. 1, Technical Features: Rated voltage 12 V; Rated current 20 A"
    datum-overeni: 2026-11-29
  - typ: datasheet
    nazev: "Philippi, katalog USB-Ladetechnik – Steckverbinder DC 12/24 V, kapitola 26"
    url: "https://www.philippi-online.de/cdn/shop/files/USBLadesteckdosenStecker_26.pdf"
    misto: "s. 105 (3. strana PDF): ESD 12 V rund a ESD 12 V eckig (zásuvka jako zapalovač, zástrčka ø 21 mm) Strombelastbarkeit 16 A; PSD 12/24 max. 20 A; zástrčka SWS 12/24-8A s pojistkou 8 A; US 12/24 v provedení 8 nebo 16 A"
    datum-overeni: 2026-11-29
vypocet: "16 A × 12 V = 192 W (Pro Car, Philippi ESD); 20 A × 12 V = 240 W (Narva, Hager, Philippi PSD). Typická hodnota je 16 A: nejnižší jmenovitý proud mezi doloženými zásuvkami a zároveň nejvyšší proud běžných zástrček. Pojistka 16 A tak nepřekročí žádnou ze zásuvek. Zástrčka 8 A × 12 V = 96 W."
pouzito-v: [katalog-spotrebicu, vyber-vybaveni]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0053-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Jmenovitý W | Rozsah W | Proud ze 12 V | Modely → hodnota |
| --- | --- | --- | --- | --- |
| zasuvka-12v | 192 | 192–240 | 16 A (16–20 A) | Pro Car 67617100 16 A (pojistka max. 16 A); Philippi ESD 12 V 16 A; Narva 81026BL 20 A; Hager 945702505 20 A; Philippi PSD 12/24 20 A |

**Na co si dát pozor.**
- Pravidlo „pojistka nejvýš na jmenovitý proud zásuvky“ výslovně uvádí jen návod Pro Car, a to pro zásuvku DIN (normovaná zásuvka ø 12 mm). U zásuvek do zapalovače (ø 21 mm) jsme pojistku od výrobce nenašli, jen jmenovitý proud. Kdyby se z toho stala kontrola (varování nebo blok), patří pravidlo na zvláštní kartu třídy A.
- Zástrčka spotřebiče bývá slabší než zásuvka: Philippi nabízí zástrčky 8 A (s vlastní pojistkou) a 16 A. Při zástrčce 8 A spotřebič nad 96 W vyhodí pojistku v zástrčce.
- Narva uvádí pro 24 V jen 10 A. Pro 24V vůz by jmenovitý výkon byl 240 W (10 A × 24 V); položka je jen pro 12 V.
- Blue Sea 1011 (15 A) je za ochranou proti robotům, hodnotu jsme viděli jen v obchodech; nezapsáno.
