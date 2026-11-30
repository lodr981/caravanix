---
id: K-IZOL-0010
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Tepelná ztráta větráním je Φ_V = 0,34 · V̇ · Δθ, kde V̇ je objemový tok vzduchu v m³/h, Δθ rozdíl teplot v K a 0,34 je objemová tepelná kapacita vzduchu ve Wh/(m³·K)."
hodnota: 0.34
jednotka: "Wh/(m³·K)"
rozsah: null
podminky: "Vzduch při běžných pokojových teplotách. V̇ = n · V (n výměn za hodinu, V objem v m³). Bez zpětného získávání tepla."
zdroje:
  - typ: clanek
    nazev: "SBZ Monteur, Kalkulierte Wärme: Heizlast-Berechnung nach DIN EN 12831 Teil 1"
    url: "https://www.sbz-monteur.de/sites/default/files/sbzm_pdf/file_163100.pdf"
    misto: "Příklad: V̇ = 100 m³/h · 0,34 Wh/(m³K) · 30 K = 1020 W"
    datum-overeni: 2026-11-30
  - typ: norma
    nazev: "DIN EN 12831-1 (jen číslo)"
    url: ""
    misto: ""
    datum-overeni: 2026-11-30
vypocet: "Kontrola 0,34 ≈ 1,2 kg/m³ · 1005 J/(kg·K) / 3600 s/h je vlastní, ne ze zdroje."
pouzito-v: [kalkulacka-ztrata, topeni]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-IZOL-0010-2026-11-30.md
schvalil: null
---

Poznámky rešeršéra: Jeden otevřený zdroj (SBZ Monteur) a jeden jen z úryvku výsledku hledání (whk-controlling.de). Vzorec je fyzikálně standardní.
