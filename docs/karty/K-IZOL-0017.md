---
id: K-IZOL-0017
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Součinitel difuzní vodivosti vodní páry v nehybném vzduchu je δ0 = 2·10⁻¹⁰ kg/(m·s·Pa) (podle DIN 4108-3:2018-10); hustota toku páry v Glaserově metodě je g = δ0/μ · (pi − pe)/d, tedy g = δ0 · (pi − pe)/sd."
hodnota: 2.0e-10
jednotka: "kg/(m·s·Pa)"
rozsah: null
podminky: "Nehybný vzduch při běžných teplotách. Přepočet na hodiny: 2·10⁻¹⁰ · 3600 = 7,2·10⁻⁷ kg/(m·h·Pa), tedy 1/δ0 ≈ 1,39·10⁶ m·h·Pa/kg (vlastní přepočet). Hodnotu 1/δ0 = 1,5·10⁶ m·h·Pa/kg (zadání koordinátora, údajně DIN 4108-3) jsem ve veřejném zdroji nenašel; liší se o 8 %, pro laika nepodstatné, ale kód musí zvolit jednu sadu jednotek."
zdroje:
  - typ: clanek
    nazev: "Prof. Rucker-Gramm, Bauphysik: Feuchte – Die Normung (Äquivalentes Perioden-Bilanzverfahren, ehemals Glaser-Verfahren), Frankfurt University of Applied Sciences, přednáška (PDF)"
    url: "https://campuas.frankfurt-university.de/mod/resource/view.php?id=454808"
    misto: "Slide s rovnicí g = δ0·(pi−pe)/sd: „Wasserdampf-Diffusionsleitkoeffizient in ruhender Luft: δ0 = 2·10⁻¹⁰ kg/(m·s·Pa)“, citace [DIN 4108-3:2018-10]"
    datum-overeni: 2026-11-30
  - typ: clanek
    nazev: "baunetzwissen, Glosář: Wasserdampfdiffusionsleitkoeffizient (definice a jednotka kg/(m·h·Pa), zkušební normy DIN 52615, DIN 53122; číslo nemá)"
    url: "https://www.baunetzwissen.de/glossar/w/wasserdampfdiffusionsleitkoeffizient-45073"
    misto: "celý heslový článek"
    datum-overeni: 2026-11-30
  - typ: norma
    nazev: "EN ISO 13788 a DIN 4108-3 (jen číslo; hodnota 2·10⁻¹⁰ v EN ISO 13788 neověřena, text neotevřen)"
    url: ""
    misto: ""
    datum-overeni: 2026-11-30
vypocet: "g [kg/(m²·s)] = δ0 · (pi − pe) / sd, pi a pe v Pa, sd v m."
pouzito-v: [kalkulacka-skladba]
obrazky: []
autor: reserser
overil: "overovatel, 2026-11-30"
schvalil: null
---

Poznámky rešeršéra: de.wikipedia Glaser-Verfahren hodnotu δ0 neuvádí (ověřeno), proto jsem použil přednášku univerzity. Jde o jeden zdroj s číslem plus definici z druhého. Prof. Rucker-Gramm uvádí DIN 4108-3:2018-10. Čísla v EN ISO 13788 (2·10⁻¹⁰ kg/(m·s·Pa)) a 1/δ0 = 1,5·10⁶ jsem nepotvrdil.
