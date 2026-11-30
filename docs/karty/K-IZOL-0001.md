---
id: K-IZOL-0001
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Tlak nasycené páry nad vodou pro −20 až +50 °C se počítá vzorcem Pws = A · 10^(m·T/(T+Tn)) [hPa] s konstantami A = 6,116441, m = 7,591386, Tn = 240,7263 °C; rosný bod je Td = Tn / (m / log10(Pw/A) − 1), kde Pw = Pws · RH/100."
hodnota: null
jednotka: null
rozsah: null
podminky: "Teplota T ve °C v rozsahu −20 až +50 °C (chyba vzorce 0,083 %). Nad vodou, ne nad ledem."
zdroje:
  - typ: datasheet
    nazev: "Vaisala, Humidity Conversion Formulas, B210973JA-F (japonské vydání, vzorce a tabulka v angličtině)"
    url: "https://www.vaisala.com/sites/default/files/documents/Humidity_Conversion_Formulas_B210973JA-F.pdf"
    misto: "Rovnice (6) a (7), tabulka konstant A, m, Tn (s. 6–7); příklad 40 °C, 50 % RH: Pw = 36,88 hPa, Td = 27,6 °C"
    datum-overeni: 2026-11-30
  - typ: clanek
    nazev: "Wikipedia, Dew point (Magnus s konstantami Lawrence 2005: b = 17,625, c = 243,04 °C; kontrola, jiná sada konstant)"
    url: "https://en.wikipedia.org/wiki/Dew_point"
    misto: "oddíl Calculating the dew point"
    datum-overeni: 2026-11-30
vypocet: "Pws(T) = 6,116441 · 10^(7,591386·T/(T+240,7263)); Pw = Pws · RH/100; Td = 240,7263 / (7,591386 / log10(Pw/6,116441) − 1). Kontrola: T = 40 °C, RH = 50 % → Td = 27,6 °C."
pouzito-v: [kalkulacka-rosny-bod, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-IZOL-0001-2026-11-30.md
schvalil: null
---

Poznámky rešeršéra: Otevřeno jen japonské vydání dokumentu B210973 (anglické B210973EN-F na webu Vaisaly vrací 404). Čísla jsou ve vzorcích a tabulce anglicky. Druhá sada konstant (Wikipedia/Lawrence) dává rosný bod o desetiny kelvinu jinak, pro laika nepodstatné. Vzorec tlaku nasycené páry podle EN ISO 13788 jsem ve veřejném zdroji nenašel.
