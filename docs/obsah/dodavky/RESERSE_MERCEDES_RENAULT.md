# Rešerše: Mercedes-Benz a Renault (30. 11. 2026)

Rozpočet: 25 vyhledávání, 28 otevřených stránek. Data jsou v `mercedes.json` a `renault.json`. Většina čísel (olej, objem, interval) je ze sekundárních zdrojů (stav S), protože návody a servisní plány výrobce se nepodařilo otevřít. Nic nebylo domýšleno, prázdné pole = nezjištěno.

## Přehled generací

| Model | Generace | Roky | Motory v datech | Poznámka |
|---|---|---|---|---|
| Mercedes Sprinter | W906 | 2006–2018 | OM646, OM651, OM642, M271 | rez karoserie jen z portálu, TÜV 2025 ji u Sprinteru nezmiňuje |
| Mercedes Sprinter | W907/W910 (VS30) | od 2018 | OM651, OM654 | 14 svolávacích akcí v tabulce ADAC |
| Mercedes Vito/Viano | W639 | 2003–2014 | OM646, OM651 | rez hlavně do 2006, airbag Takata |
| Mercedes Vito/V-Klasse | W447 | od 2014 | OM651, OM654 | OM654 od 05/2019 |
| Renault Master | II | do 2010 | G9U | dvojčata Movano A, Interstar |
| Renault Master | III | 2010–2024 | M9T | dvojčata Movano B (do 2021), NV400 |
| Renault Master | IV | od 2024 | 2.0 Blue dCi | téměř bez údajů |
| Renault Trafic | II | 2001–2014 | (M9R, 1.9 dCi) | téměř bez údajů |
| Renault Trafic | III | od 2014 | R9M, M9R | dvojčata Vivaro B, Talento (podle zadání) |

## Motory (rozvod, olej, interval, pozor)

| Motor | Rozvod | Olej a objem | Interval | Pozor |
|---|---|---|---|---|
| OM646 | řetěz (zdroj obecně pro Sprinter) | W906: MB 229.31, u prodlouženého 228.51/229.51; 11 l | W906 24 měs. a 30–60 tis. km podle převodovky | spolehlivý podle průvodce, únik oleje obecně |
| OM651 | řetěz, interval není | 228.51/229.31/229.51/229.52; 11,5 l (BR 907), 8,0 l (BR 910) | ASSYST PLUS | protažení řetězu (první příznaky kolem 150 tis. km), vstřikovače/„black death“ (jen blogy), svolávací akce 2019 a 2020 |
| OM642 V6 | řetěz, interval není | 228.51/229.31/229.51; 12,5 l | ASSYST PLUS | těsnění olejového chladiče, svolávací akce táhla 10/2009–03/2010 |
| OM654 | řetěz na straně převodovky | MB 229.52 | ASSYST PLUS | vahadla 100–120 tis. km, ředění oleje při DPF, svolávací akce klikové hřídele (72 ks) a palivové hadice (Vito) |
| M271 (1.8 benzín) | nezjištěno | 8 l, 5W-30/5W-40 | nezjištěno | nic nezjištěno |
| G9U 2.5 dCi | řemen; interval nepotvrzen (zdroje 160 tis. km/6 let vs. 80–120 tis./5 let) | 7,5 l | nezjištěno | jen fórové zprávy |
| M9T 2.3 dCi | řetěz, interval není | 8 l; spec. RN nepotvrzena | 40 000 km / 24 měs. (Haynes) | palivová hadice KBA 14121R, turbo olejové potrubí, rez od 6. roku |
| M9R 2.0 dCi | nezjištěno | nezjištěno | 40 000 km / 24 měs. (Haynes, Trafic) | nic |
| R9M 1.6 dCi | nezjištěno | 7,4 l (úryvek) | 40 000 km / 24 měs. (Haynes) | svolávací akce brzda/pás; k motoru nic |

## Co doložitelně nedoporučit nebo ověřit

- Master III vyrobený 2014–2023: svolávací akce palivové hadice, KBA 14121R, 3 913 vozů v DE; M9T 2018–2019 ještě odřené palivové potrubí (ÖAMTC).
- ADAC Pannenstatistik 2026: Renault Master (2019) je na seznamu nejhorších ve třídě transportérů; Sprinter mezi nejlepšími (hodnocení celých vozů).
- Sprinter 910 s OM651 a pohonem předních kol 03/2018–03/2020: riziko požáru při čelním nárazu (13 764 vozů v DE).
- OM651 Euro 5 (do 06/2016): rozhodnutí KBA z 11. 10. 2019 (emisní software).
- Vito/Viano W639 12/2002–02/2006: airbag Takata, KBA 15198R. Sprinter W906 2005–2018: airbag, 14 934 vozů v DE.
- Vito/V-Klasse 447 s OM654 07/2020–04/2022: odtoková hadice filtru, KBA 012418.
- U všech ojetin ověřit provedení akcí podle VIN. Žádný z motorů nemá doložený zákaz, jen svolávací akce.

## Mýty z fór a co k nim říká zdroj

Konkrétní vlákna (sprinter-forum, sprinter-source, camper-bauen, forum-trafic, Reddit) jsem neotevřel; formulace tezí jsou typické, ne citace.

- „Řetěz OM651 / M9T vydrží celý život.“ Pevný interval není, rozhoduje protažení; dílna uvádí první příznaky kolem 150 tis. km. Konkrétní mez 82/84 mm je jen z neověřeného úryvku.
- „Longlife interval stačí i při krátkých jízdách.“ Servisní zdroj ho při náročném provozu půlí; OM654 ředí olej naftou při regeneraci DPF.
- „Olej podle viskozity, specifikace je jedno.“ Servisní tabulky uvádějí konkrétní schválení MB; Renault RN0720 jen z neotevřených úryvků.
- „Sprinter je nezničitelný.“ ADAC ho řadí mezi nejlepší, ale TÜV uvádí od šestého roku brzdové hadice, zavěšení, osvětlení a únik oleje.
- „Master rezaví.“ TÜV-report 2025 rez u Masteru od šestého roku uvádí, u Sprinteru, Vita a Traficu ne.
- „Black death je legenda.“ Oficiální bulletin nenalezen; popis je jen z blogů prodejců dílů a fór.

## Nedoloženo

- Výrobcem potvrzené výměnné intervaly rozvodu (řetěz OM651/OM642/OM654/M9T, řemen G9U), mez protažení řetězu.
- Oficiální specifikace oleje Renault (RN0710/RN0720/RN17), viskozity a objemy bez sekundárních zdrojů; ASSYST přesná km.
- Objemy a výkony většiny motorů, Euro, roky nasazení motorů (u dat jen z úryvků).
- ADAC Pannenstatistik pro Vito, Trafic a Sprinter W906 po letech; DEKRA, Auto Bild, ADAC Pannen po modelech.
- Technický bulletin k vstřikovačům OM651; EU Safety Gate nebyla prohledávána.
- Rez Sprinteru W906 (jen úryvek carwiki, stránka vrátila 403); kompletní seznam svolávací akcí Trafic/Master II.
- Rozvod R9M, M9R, 2.0 Blue dCi; M274 vůbec; Master IV, Trafic II téměř bez údajů; dvojčata kromě M9T z obecné znalosti.
- Fóra: žádné konkrétní vlákno nebylo otevřeno.

## Zdroje

Úplné URL a místa jsou v polích `zdroje` obou JSON. Hlavní: ADAC Pannenstatistik 2026; auto motor und sport (TÜV 2025, Master KBA 14121R, OM654, Sprinter VS30, Vito OM654); Mercedes-Benz Group (OM651 KBA 2019); ADAC Autokatalog (Rückrufe Sprinter 907/910 a 906); ÖAMTC (Master M9T); Renault návod Master 3; Haynes (plány Master III, Trafic III); repareo.de, cararac.com, kfz-dietrich.com, planeterenault.com, gebrauchtwagenberater.de (sekundární).
