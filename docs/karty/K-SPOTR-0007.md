---
id: K-SPOTR-0007
trida: B
stav: overeno
plati-pro-zeme: [vse]
tvrzeni: "Katalog spotřebičů, skupina topení podle modelů: elektrický příkon v provozu a při startu topení Webasto Air Top 2000 STC (14–29 W, start 75 W), Autoterm AIR-2D (10–29 W, startovní příkon neuveden) a 12V části plynového topení Truma VarioHeat (0,85–3,65 A) podle tabulky v těle karty."
hodnota: null
jednotka: "W"
rozsah: null
podminky: "Jen elektrický příkon ze 12/24 V (ventilátor, palivové čerpadlo, řízení, žhavicí svíčka); teplo z nafty nebo plynu se nepočítá. Provoz = rozsah příkonu podle stupně výkonu z technických dat návodu. Start = jen to, co návod výslovně uvádí. Typická hodnota v katalogu = střed rozsahu provozu (výrobci typický příkon neuvádějí)."
zdroje:
  - typ: navod
    nazev: "Webasto Thermo & Comfort N.A.: Air Top 2000 STC Installation Manual, P/N 5012634C, rev. 11/2021 (kopie u prodejce)"
    url: "https://www.vanlifeoutfitters.com/wp-content/uploads/2021/12/webasto-airtop-2000-stc-installation-manual.pdf"
    misto: "PDF s. 23 (kap. 12.2, IMPORTANT): „requires 75 watts at 12 or 24 volts during start-up“. PDF s. 37 (kap. 16 Technical Data): Rated power consumption 14–29 W; Rated voltage 12 V (B) / 12/24 V (D); Operating voltage 10,5–16 / 21–32 V. Stejný dokument jako K-VYROBCE-0106."
    datum-overeni: 2026-11-29
  - typ: navod
    nazev: "Autoterm: AIR heaters, User's manual with installation instructions, v06.2021 (kopie u prodejce)"
    url: "https://nakatanenga.de/media/11/e1/cb/1693557221/air-en-installation-manual-v06-2021.pdf"
    misto: "PDF s. 32 (Annex 1, bod 1 AIR-2D): příkon 10–29 W (řádky tabulky jsou v PDF posunuté; pořadí hodnot odpovídá pořadí parametrů, Power consumption = 10–29 W, jako v K-VYROBCE-0107). PDF s. 23: start = test do 1 min, nahřátí svíčky „up to 120 seconds“, pak „up to 15 minutes“ na 100 % výkonu. Kap. Údržba: vypnuté topení odebírá „(30 ÷ 40) mA“. Startovní příkon svíčky ve W/A návod neuvádí."
    datum-overeni: 2026-11-29
  - typ: navod
    nazev: "Truma: VarioHeat eco AU, Operating and installation instructions, 39050-00160 · 01 · 09/2017 (kopie u prodejce)"
    url: "https://nomadem.cz/data/files/VarioHeat-Installation.pdf"
    misto: "PDF s. 10, Heater specifications: Power consumption at nominal Voltage 12 V – Operating 0,85–3,65 A, Stand-by 0,004 A; Power supply 10,5–16 V; plyn propan. Stejný dokument jako K-VYROBCE-0108."
    datum-overeni: 2026-11-29
vypocet: "Webasto: typická (14 + 29) / 2 = 21,5 → 22 W; špička 75 W (= 6,3 A při 12 V). Autoterm: (10 + 29) / 2 = 19,5 → 20 W; špička null. VarioHeat: 0,85 A × 12 V = 10,2 → 10 W; 3,65 A × 12 V = 43,8 → 44 W; typická (10,2 + 43,8) / 2 = 27,0 W; pohotovost 0,004 A × 12 V = 0,05 W. Autoterm vypnutý: 30–40 mA × 12 V = 0,36–0,48 W, za den 0,72–0,96 Ah."
pouzito-v: [katalog-spotrebicu, kalkulacka-spotrebicu, kalkulacka-sobestacnost]
obrazky: []
autor: reserser
overil: docs/karty/nalezy/K-SPOTR-0007-2026-11-29.md
schvalil: null
---

Poznámky rešeršéra:

| Položka (id) | Typ. W | Rozsah W (provoz) | Špička W (start) | Model → hodnota z návodu |
| --- | --- | --- | --- | --- |
| topeni-webasto-air-top-2000-stc | 22 | 14–29 | 75 | Air Top 2000 STC: 14–29 W; 75 W při startu (12 i 24 V) |
| topeni-autoterm-air-2d | 20 | 10–29 | null | AIR-2D: 10–29 W; start až 120 s žhavení + až 15 min plný výkon; vypnutý 30–40 mA |
| topeni-truma-varioheat | 27 | 10–44 | null | VarioHeat eco AU: 0,85–3,65 A provoz, 0,004 A pohotovost |

**Na co si dát pozor.**
- Truma VarioHeat je **plynové** topení (propan), ne naftové; v katalogu je kvůli odběru z 12 V. Je to australská verze návodu (stejná jako u K-VYROBCE-0108); evropská může mít jiné hodnoty.
- Délku startu Webasto návod neuvádí, Autoterm jen horní meze fází (žhavení až 120 s, ohřev komory až 15 min). Startovní příkon svíčky Autoterm a samostatný startovní odběr VarioHeat v otevřených návodech nejsou, proto `spickaW` null. Neodvozuji je z pojistky (25 A, 10 A), ta chrání svazek.
- Typická hodnota je střed rozsahu z návodu, ne naměřený průměr. Kolik času topení stráví na kterém stupni, výrobci neuvádějí; `hodinDenne` null jako u K-SPOTR-0003.
- Klidový odběr vypnutého Autotermu (30–40 mA, asi 0,7–1 Ah za den) je pro odstavení vozu podstatnější než pohotovost VarioHeat (0,004 A). Výrobce kvůli tomu radí při dlouhém stání topení od baterie odpojit (kap. Údržba).
- Generické položky `topeni-nafta-beh` a `topeni-nafta-start` (K-SPOTR-0003) zůstávají; nové položky je jen upřesňují pro konkrétní modely. Start 75 W z návodu leží v rozsahu 72–84 W generické položky.
- Dokumenty jsou kopie u prodejců (Webasto severoamerické vydání). Stažené PDF, text přečtený přes pdftotext.
