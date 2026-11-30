---
id: K-IZOL-0011
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Součinitel prostupu tepla skladby je U = 1 / RT, kde RT = Rsi + R + Rse a R = Σ d/λ; tepelná ztráta prostupem je Φ_T = Σ U · A · Δθ."
hodnota: null
jednotka: null
rozsah: null
podminky: "Rovnoběžné vrstvy bez tepelných mostů. Žebra a nosníky tento vzorec nezahrnuje, v dodávce je jich mnoho a výsledek je optimistický."
zdroje:
  - typ: clanek
    nazev: "tzb-info, Nápověda Prostup tepla vícevrstvou konstrukcí"
    url: "https://www.tzb-info.cz/docu/tabulky/0001/000140_help.html"
    misto: "Odpor konstrukce při prostupu tepla RT = Rsi + R + Rse; Tepelný odpor R (R = Σ Rj, d a λ)"
    datum-overeni: 2026-11-30
  - typ: clanek
    nazev: "SBZ Monteur, Kalkulierte Wärme (DIN EN 12831-1)"
    url: "https://www.sbz-monteur.de/sites/default/files/sbzm_pdf/file_163100.pdf"
    misto: "Příklad Transmissionswärmeverlust: 10 m² · 1 W/(m²K) · (20 − (−10)) K = 300 W"
    datum-overeni: 2026-11-30
vypocet: "U = 1 / (Rsi + Σ d/λ + Rse)"
pouzito-v: [kalkulacka-ztrata, topeni]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-IZOL-0011-2026-11-30.md
schvalil: null
---

Poznámky rešeršéra: Vzorce U, R, Rsi, Rse jsou na tzb-info jen jako obrázky, text potvrzuje RT = Rsi + R + Rse. EN ISO 6946 jen číslem.
