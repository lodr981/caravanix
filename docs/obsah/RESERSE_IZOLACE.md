# Rešerše: izolace a kondenzace v plechové dodávce (mnohozdrojová)

Datum: 30. 11. 2026. Zadal Radek: „promysli správnou izolaci a kondenzaci, zjisti z mnoha zdrojů“. Proto zde neplatí „jeden zdroj stačí“. U postupů hledám shodu aspoň tří nezávislých zdrojů. Kde se to nepodařilo, je to řečeno.
Navazuje na kapitolu 2 v `docs/obsah/RESERSE_POSTUPY.md` (neopakuji ji, doplňuji a ověřuji).
Rozpočet: 28 vyhledávání z 30, 30 otevřených stránek z 30 (z toho několik stránek bez použitelného obsahu: 403, 404, přihlašovací stránka, PDF bez textu).
Stavy: **O** = otevřeno a hodnota přečtena z dokumentu, **S** = jen úryvek z výsledku hledání nebo sekundární zdroj, **N** = neotevřeno (placená norma).
Normy jsou uvedeny jen číslem. Fóra slouží jen k zjištění problémů, ne jako zdroj čísla.

## Hlavní závěr

**Doporučená jedna cesta pro laika:** celoplošně přilepená kaučuková pěna s uzavřenými buňkami (FEF, μ řádově 7 000–10 000) přímo na očištěný plech, spoje zalepené nebo pásky, bez vzduchových kapes. Pěna je zároveň izolací i parozábranou. Tloušťku z výpočtu doplnit (tepelné mosty, podlaha, strop), uvnitř větrání a tvrdé pravidlo: bezpečnostní větrání se nezakrývá.
**Kdy jiná cesta:** minerální nebo PET vlna jen s **souvislou, slepenou** parozábranou na teplé straně (jediná chyba ve spoji a vlhkost se v plechové skořepině nemá kam odsušit). Thinsulate a „difuzně otevřené“ skladby bez parozábrany: v našich zdrojích nemají žádné doložené výpočty ani technický list pro tento účel, proto je laikovi nedoporučujeme.

Poznámka k síle důkazů: u vozidel jsem nenašel žádný test časopisu (promobil, Reisemobil International, CARAVANING, ADAC), který by srovnával skladby z hlediska vlhkosti měřením. Časopisy popisují zásady slovně. Čísla jsou z technických listů a z odborné literatury o budovách. Fraunhofer IBP ani WTA jsem pro vozidla nenašel (jediný možný zdroj je článek Bauphysik 2006 „Untersuchungen zum klimatischen Verhalten von Wohnmobilen“, DOI 10.1002/bapi.200610006, jen z výsledků hledání, nenalezen v plném textu).

---

## 1. Strategie proti vlhkosti v plechové dodávce

| Postup (vlastními slovy) | Zdroje (URL + místo) | Stav |
| --- | --- | --- |
| **Vlhkost vzniká uvnitř (dýchání, vaření) a sráží se na nejchladnějším povrchu, v dodávce na neizolovaném plechu za obložením.** Proto je cílem, aby vlhký vzduch nikdy nedosáhl na studený plech. | promobil, „Heizen & Lüften im Camper“, odd. „Wie vermeidet man Schwitzwasserbildung?“: https://www.promobil.de/tipps/wintercamping-richtig-heizen-lueften-caravan/ ; test.de (Stiftung Warentest), 11 Tipps, tip 4 „Extratipp für Selbstausbauer“: https://www.test.de/Feuchtigkeit-in-Wohnmobil-und-Wohnwagen-11-Tipps-fuer-weniger-Naesse-im-Camper-6190933-0/ ; Glaser-Verfahren (kondenzace tam, kde tlak páry dosáhne nasycení): https://de.wikipedia.org/wiki/Glaser-Verfahren | O, O, O |
| **Cesta A – kaučuková pěna s uzavřenými buňkami lepená celoplošně.** μ = 10 000 (tloušťka do 25 mm), 7 000 (nad 25 mm), nasákavost < 0,1 %. Při celoplošném přilepení a zalepených spojích je to izolace i parozábrana v jedné vrstvě. Nesmí zůstat vzduchové kapsy (tam by se sráželo). | K-FLEX ST TDS, 3. 7. 2024, tabulka „Physical properties“ (μ, nasákavost) : https://etaz.rs/imgDocuments/2486/K-FLEX%20ST_TDS_ENG_03.07.2024.pdf ; promobil, Aufbautechnik (FEF „wasserunempfindlich“): https://www.promobil.de/tipps/aufbautechnik-im-reisemobil-waenden-sind-nach-dem-zwiebelprinzip-aufgebaut/ ; promobil, Dämmmaterialien (výsledek hledání: elastomer „dampfdichte Funktion“, vollflächig verklebt): https://www.promobil.de/werkstatt/daemmmaterialien-reisemobil-gutes-klima ; Hornbach „vollflächig und luftdicht“: https://www.hornbach.de/projekte/camper-daemmen/ | O (list), O (promobil Aufbautechnik), S (promobil Dämmmaterialien: stránka po otevření tuto větu neobsahovala, jen úryvek), S (Hornbach) |
| **Cesta B – vlna (minerální, PET, ovčí) + souvislá parozábrana na teplé straně.** Vlna je paropropustná (μ ≈ 1), plech páru nepustí ven, proto vlhkost, která se do vlny dostane, nemá kudy odejít. Parozábrana musí být bez děr a se slepenými spoji. | promobil, Aufbautechnik, odd. „Wände und Isoliermaterialien bei Campingbussen“ (minerální vlna: kondenzace na vnějším plechu, mezi vlnou a interiérem fólie): https://www.promobil.de/tipps/aufbautechnik-im-reisemobil-waenden-sind-nach-dem-zwiebelprinzip-aufgebaut/ ; baunetzwissen, „Funktion und Eigenschaften der Dampfbremse“, odd. „Rolle der Dampfbremse“ a „Austrocknung“ (parozábrana na teplé straně; vrstvy těsné z obou stran brání vysychání): https://www.baunetzwissen.de/geneigtes-dach/fachwissen/dampfbremse/funktion-und-eigenschaften-der-dampfbremse-158447 ; Isover Woodsil TL (μ = 1, návrhová λ 0,038 místo 0,035): https://www.isover.cz/dokumenty/technicke-listy/tl-isover-woodsil-en.pdf ; Toom (S, úryvek, „lückenlose Folie“): https://toom.de/selbermachen/garten-freizeit/freizeit/camping/camper-isolieren/ | O, O, O, S |
| **Cesta C – Thinsulate / „difuzně otevřené“ bez parozábrany.** V našich zdrojích nenalezeno žádné doložení, že to v plechové skořepině funguje. Prodejce uvádí „hydrophobic“ a nasákavost nízkou, ale μ ani nasákavost technický list 3M v rozpočtu neotevřel. Teoreticky: pokud je vnější vrstva (plech) parotěsná, difuzní otevřenost uvnitř jen přivede páru na plech. | Prodejní list (třetí strana, ne 3M): https://www.secondskinaudio.com/cdn/shop/files/3m-thinsulate-spec-sheet.pdf ; technický list 3M SM600L vrátil 403; Green Building Advisor (vlákno, jen zjištění problému): https://greenbuildingadvisor.com/question/campervan-insulation-moisture ; Wikipedia Glaser, odd. „Annahmen und Grenzen“ (jednorozměrný model, ignoruje proudění vzduchu spárami) | S, N, S (fórum), O |
| **Přesnost plošného lepení a dutiny.** Mezery za tuhými deskami (XPS, PIR) na zakřiveném plechu jsou místa, kde se tvoří kondenzace. Proto buď celoplošné lepení pružného materiálu, nebo utěsnění mezer. | Hornbach, campingwagner (S, úryvky: „keine Lufteinschlüsse“); Glaser: proudění vzduchu spárami v modelu není (O) | S, O |
| **Základ vlhkosti je větrání a chování uživatele, ne jen izolace.** Hygrometr, cílová vlhkost 40–60 %, krátké příčné větrání ráno a po vaření a sprše, nesušit prádlo uvnitř, nepoužívat odvlhčovače při nucené ventilaci. | test.de, 11 Tipps (tipy 1, 2, 5, 6, 10); promobil Wintercamping | O, O |

### Kde se zdroje shodují

- Vlhkost vzniká uvnitř a kondenzuje na nejchladnější ploše (promobil, test.de, Glaser).
- Parozábrana je na teplé (vnitřní) straně izolace (baunetzwissen, promobil, Isover v tom smyslu, že dává vyšší návrhovou λ pro riziko kondenzace).
- Minerální vlna potřebuje souvislou fólii; kaučuková pěna s uzavřenými buňkami nasákne minimálně (K-FLEX < 0,1 %).
- Vzduchové kapsy na plechu jsou chyba (Hornbach, campingwagner, Glaser).
- Větrání je nutné vždy a bezpečnostní otvory se nezakrývají (test.de, promobil).

### Kde se liší

- **Parozábrana: ano, ne.** Časopisy a prodejci uvádějí obojí (Armaflex „je sám dampfdicht“ vs. fólie zvlášť). Technický list K-FLEX to podporuje číslem (μ). Pro Thinsulate nemáme list s μ.
- **Poměr sd vnitřní : vnější vrstvy.** Pravidlo „vnitřní sd aspoň 6× vyšší než vnější“ uvádí baunetzwissen, ale **pro nepovinně dokazované šikmé střechy**. Pro plechovou skořepinu (sd plechu je prakticky nekonečné) neplatí, protože nejde o odvod páry ven, ale o její zastavení uvnitř. Číslo 6 proto do kalkulačky nedoporučuji bez schválení odborníka.
- **Vlastnosti Thinsulate:** údaje z prodejního listu a z listu 3M (SM 400/600) se mohou lišit; list 3M se otevřít nepodařilo.
- **λ výrobce vs. deklarovaná:** kaučuk K-FLEX ST do 25 mm má λ 0,033 (0 °C) a 0,037 (+40 °C); starší verze listu uvádí 0,035 / 0,039. Pro výpočet vzít hodnotu z listu konkrétního výrobku a data vydání.

### Typické chyby (z fór a časopisů)

- Parozábrana s dírami nebo neslepenými spoji. „Díra je jako savka“ (tx-board.de, fórum, jen zjištění; promobil: vlna bez fólie v Campingbus).
- Bodové lepení kaučuku, vzduchové kapsy (Hornbach, campingwagner).
- Nedostatečná tloušťka Thinsulate (Green Building Advisor: 1,5″ v otevřené skladbě nestačilo; fórum).
- Zakrytá nebo ucpaná větrací mřížka (test.de, promobil: „Erstickungs- oder Vergiftungsgefahr“).
- Plynový vařič nebo trouba jako přitápění (promobil).
- Matrace přímo na plné desce nebo u studené vnější stěny (test.de tip 9, promobil o polstrech).
- Odvlhčovač granulát jako hlavní řešení: odsaje méně, než vznikne, a nehodí se při nucené ventilaci (test.de tip 10).

---

## 2. Materiály (jen z technických listů)

| Materiál | λ [W/(m·K)] | μ | Oheň (EN 13501-1) | Hustota | Vlhko a omezení | Zdroj | Stav |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kaučuková pěna K-FLEX ST, desky ≤ 25 mm | 0,033 (0 °C), 0,037 (+40 °C); −30 °C až +70 °C: 0,030 až 0,042 (EN 12667) | 10 000 (≤ 25 mm), 7 000 (> 25 mm) (EN 12086) | B-s3,d0 (desky a samolepicí desky 3–50 mm) | neuvedeno | nasákavost < 0,1 % (EN 13472); max. +85 °C desky; skladovat ne pod −10 °C; samolepicí vrstva 40 g/m² | K-FLEX ST TDS 3. 7. 2024, s. 1–2, https://etaz.rs/imgDocuments/2486/K-FLEX%20ST_TDS_ENG_03.07.2024.pdf | O (pozn.: sloupce oheň v textovém výpisu jsou rozbité; přiřazení B-s3,d0 k deskám potvrzuje i úryvek z DoP výrobce) |
| Kaučuková pěna AF/ArmaFlex Evo (z `RESERSE_POSTUPY`) | 0,036 (0 °C), 0,041 (40 °C) | ≥ 7 000 desky | B-s2,d0 | – | UV ochrana, lepidla 525/520, +85 °C při celoplošném lepení | Armacell en-GB | S (403) |
| Kamenná vlna Isover Woodsil | 0,035 deklarovaná, 0,038 návrhová | 1 (MU1) | A1 | – (neuvedeno v použitém výpisu) | max. teplota 1000 °C; nutná parozábrana v plechu (náš závěr) | Isover TL, 1. 8. 2025: https://www.isover.cz/dokumenty/technicke-listy/tl-isover-woodsil-en.pdf | O |
| Korek expandovaný (Amorim, deska) | 0,039 (v certifikaci ACERMI 0,040) | MU20 (označení EN 13170, při 60 mm) | E | 110 ± 10 kg/m³ | nasákavost WS < 0,5 kg/m²; tepelná kapacita 1560 J/(kg·K) | Amorim, Material Data Sheet: https://amorimcorksolutions.com/media/10945/tds_expanded-insulation-corkboard_en.pdf | O |
| XPS (Styrodur 3035 CS) | 0,034 až 0,038 podle tloušťky | v ETA neuveden | E | – | tloušťky 50–200 mm | ETA-19/0120, odd. 3.3 | O (z `RESERSE_POSTUPY`) |
| PIR s fólií (Kingspan TW55) | 0,022 | jádro > 50 MN·s/g | neověřeno | – | | brožura Kingspan | S |
| PU pěna ve spreji, uzavřené buňky, 40 kg/m³ | 0,026 (EPD PU Europe, „aged“) | 50–150 (třída „střední propustnost“, PU Europe, obecně) | E (u konkrétních výrobků, jen úryvek) | 40 kg/m³ | vznikají mezery v nepřesné aplikaci; v dodávce stříkání dělá firma | PU Europe EPD: https://www.pu-europe.eu/wp-content/uploads/2023/06/PU_thermal_insulation_spray_foam__closed-cell__density_40_kg_m3.pdf | O (λ, hustota), S (μ, oheň) |
| PET vlna (MOGADÄMM PET, ArmaPET Eco50) | 0,036 (návrhová, DIN 4108-10); ArmaPET 0,033 nebo 0,036 | neověřeno (obecně pro polyester 4,5, S) | neověřeno | 48 ± 10; 50 ± 10 | desky 40–200 mm | výsledky hledání (heinze.de, DIBt) | S |
| Ovčí vlna (Thermafleece CosyWool) | 0,039 | neuvedeno | neověřeno | – | | DoP u prodejce | S (z `RESERSE_POSTUPY`) |
| 3M Thinsulate SM400L / SM600L | R 3,8 / 5,2 (tj. 3,5 na palec) podle prodejce; 3M uvádí v listu SM 400/600 0,039 (úryvek) | neuvedeno | splňuje FMVSS 302, ISO 3795, DIN 75200 (prodejce) | 0,10 / 0,15 lb/sq ft | polypropylen 65 % + polyester 35 %; „hydrophobic“ | prodejní list: https://www.secondskinaudio.com/cdn/shop/files/3m-thinsulate-spec-sheet.pdf | S |
| Reflexní bublinková fólie | **nenalezeno** (není měřitelná λ; reflexní efekt vyžaduje vzduchovou mezeru) | | | | | – | N |

**Pozn.:** Tabulku nelze vzít jako srovnání. Hodnoty jsou z různých vydání listů a zkušebních teplot. Tenké desky XPS 20–40 mm, běžné v dodávkách, nemají v ETA hodnoty.
Omezení výrobce (UV, lepidla, teploty): K-FLEX: +85 °C u desek; Armacell: celoplošné lepení +85 °C, UV ochrana (S). Lepidla specifická pro vozidla v rozpočtu nenalezena.

---

## 3. Tepelné mosty

| Postup | Zdroj | Stav |
| --- | --- | --- |
| Žebra, nosníky, rámy oken, podlaha a dveře jsou místa, kde plech není izolován nebo je izolace přerušena. Zde je nejchladnější povrch a nejdřív se rosí. Izolovat je i za skříněmi a v dutinách (tam se vlhkost nedá utřít). | test.de, tip 4 „Extratipp“: izolovat vnější plochy hlavně za skříněmi; promobil/Hornbach/Toom: „keine Wärmebrücken entstehen lassen“, tepelný most utěsnit páskou (S); Glaser: model jednorozměrný, tepelné mosty neřeší (O) | O (test.de), S, O |
| Posouzení tepelného mostu u budov (ČSN 73 0540, teplotní faktor, lineární činitel ψ) je mimo rozsah. Pro vozidlo není v našich zdrojích přenositelné číslo. | tzb-info, Šubrt, „Hodnocení tepelných mostů“ (příklad ψ krokví 0,04 W/(m·K); budova, nelze přenést) | O (budova) |

Nedoloženo: kvantitativní dopad žebra karoserie na U vozidla, doporučená tloušťka přerušení mostu, teplotní faktor pro okna dodávky.

---

## 4. Fyzika pro kalkulačku

| Postup / konstanta | Zdroje (URL + místo) | Stav |
| --- | --- | --- |
| **Magnus / Vaisala:** Pws = A · 10^(m·T/(T+Tn)) [hPa], T v °C. Konstanty A = 6,116441, m = 7,591386, Tn = 240,7263 pro −20 až +50 °C (chyba 0,083 %). Rosný bod Td = Tn / (m / log10(Pw/A) − 1), kde Pw = Pws · RH/100. Příklad v dokumentu: 40 °C, 50 % → Pw = 36,88 hPa, Td = 27,6 °C. | Vaisala, Humidity Conversion Formulas, B210973**JA**-F (japonské vydání, vzorce a čísla jsou v angličtině), rovnice (6), (7), tabulka konstant (s. 6–7): https://www.vaisala.com/sites/default/files/documents/Humidity_Conversion_Formulas_B210973JA-F.pdf (anglické B210973EN-F: URL vrací 404 – nenalezeno) | O (JA vydání) |
| **Magnus – kontrola z druhého zdroje:** b = 17,625, c = 243,04 °C, γ = ln(RH/100) + b·T/(c+T), Td = c·γ/(b−γ); optimalizováno pro −40 až +50 °C. Jiné konstanty než Vaisala, rozdíl je v desetinách K. | Wikipedia „Dew point“ (cituje Lawrence 2005, BAMS): https://en.wikipedia.org/wiki/Dew_point | O |
| **Absolutní vlhkost:** A = C · Pw / T [g/m³], C = 2,16679 g·K/J, Pw v Pa, T v K. Příklad 20 °C a Pw = 1870 Pa → 13,82 g/m³. | Vaisala B210973JA-F, rovnice (17), s. 13 | O |
| **Tlak nasycené páry podle EN ISO 13788.** Veřejný zdroj, který by vzorec citoval, jsem nenašel (hledal jsem Magnus-typ 610,5·exp(17,269 θ/(237,3+θ)) a pod nulou 21,875/265,5; pouze nepotvrzený úryvek z R balíčku). **Nepoužívat do karty.** Do výpočtu je lepší Vaisala. | – | N |
| **Rsi a Rse (EN ISO 6946, příloha C):** tok nahoru Rsi 0,10 / Rse 0,04, vodorovně 0,13 / 0,04, dolů 0,17 / 0,04 [m²·K/W]. Pro teplotu povrchu a riziko plísně se Rsi bere vyšší (0,25, univerzitní skripta podle tzb-info, jen úryvek). | Ravago Building Solutions, knowledge base „Heat transfer coefficient“, odd. Glossary (nezmiňuje normu): https://ravagobuildingsolutions.com/hu/en/knowledgebase/heat-transfer-coefficient ; tzb-info nápověda (RT = Rsi + R + Rse, hodnoty nejsou): https://www.tzb-info.cz/docu/tabulky/0001/000140_help.html ; DIN obsah EN ISO 6946:2018 (příloha C „Surface resistances“, S) | O (Ravago), O (tzb-info, bez čísel), N (norma) |
| **Glaserova metoda:** (1) teplota na rozhraních vrstev z q = (θi−θe)/RT; (2) tlak nasycené páry z teploty; (3) parciální tlaky vnitřní a vnější z teploty a RH; (4) tlak páry v řezu podle sd; (5) kondenzace, kde křivka dosáhne nasycení; (6) množství vody z rozdílu toků. Dovolené množství v budově < 1 kg/m² (0,5 kg/m² u neabsorbujících vrstev). Neřeší proudění vzduchu spárami, kapilaritu, tepelné mosty. | de.wikipedia „Glaser-Verfahren“: https://de.wikipedia.org/wiki/Glaser-Verfahren ; EN ISO 13788 (N), DIN 4108-3 (N) | O, N |
| **sd = μ · d** (m). Třídy podle DIN 4108-3: < 0,5 m difúzně otevřené, 0,5–10 m brzdící, 10–100 m silně brzdící, 100–1500 m uzavírající, > 1500 m parozábrana (nahrazuji německé názvy českými, kategorie podle baunetzwissen). Příklad 0,1 mm PE, μ = 100 000 → 10 m. | baunetzwissen, „Funktion und Eigenschaften der Dampfbremse“, odd. „Diffusionswiderstand und sd-Wert“: https://www.baunetzwissen.de/geneigtes-dach/fachwissen/dampfbremse/funktion-und-eigenschaften-der-dampfbremse-158447 | O |
| **Pravidlo poměru sd:** „první brzdící vrstva má aspoň 6× vyšší sd než vrstvy směrem ven“ – jen pro nepovinně dokazované střechy; plechová skořepina je mimo. | baunetzwissen (stejná stránka); bau.de fórum (S, 5–10×) | O, S |
| **sd plechu:** hodnotu sd/μ pro ocelový nebo hliníkový plech jsem ve veřejném zdroji nenašel. Praxe: kov je „diffusionsdicht“ (baunetzwissen jen jmenuje kov jako příklad). **V kalkulačce doporučuji brát plech jako nekonečné sd a zapsat to jako schválené zjednodušení.** | baunetzwissen, odd. „Feuchtevariable Dampfbremsen“ (jen zmínka) | O (jen jmenovka, ne číslo) |

---

## 5. Produkce vlhkosti

| Zdroj vlhkosti | Hodnota | Zdroje (URL + místo) | Stav |
| --- | --- | --- | --- |
| Osoba v klidu / spánek | 40 g/h (Mayringer); 0,04 kg/h na osobu v noci při 7 h (Boyd; BS 5250 nepřímo); 30–60 g/h při lehké činnosti (tzb-info, Gertis a Erhorn 1985). test.de a promobil: „asi půl litru za noc“ (promobil), konkrétní číslo test.de nemá. | Mayringer, Ki Klima-Kälte-Heizung 2/1986, Tabelle 1: https://www.aivc.org/sites/default/files/airbase_2172.pdf (OCR s chybami, čísla 40 a 90 g/h čitelná); Boyd, Cooper, Oreszczyn, BSERT 9(3) 1988, Table 1: https://www.aivc.org/sites/default/files/airbase_3509.pdf ; tzb-info: https://www.tzb-info.cz/tabulky-a-vypocty/34-orientacni-hodnoty-vyvinu-vodni-pary-v-byte-podle-udaju-gertise-a-erhorna-1985 | O, O, O (tři nezávislé zdroje, shoda 30–60 g/h) |
| Osoba v běžné činnosti | 90 g/h (Mayringer), 0,055 kg/h (Boyd, den); sedící mírně aktivní 98 g/h při 24 °C, 116 g/h při 26 °C (tzb-info, Chyský a Hemzal 1993) | Mayringer Tab. 1; Boyd Tab. 1; https://www.tzb-info.cz/tabulky-a-vypocty/61-produkce-tepla-a-vodni-pary-osob-podle-cinnosti (tabulka má nejnižší teplotu 24 °C, ne 20 °C) | O, O, O |
| Vaření | 600–1500 g/h (Gertis a Erhorn); plynové vaření 3 kg/den, elektrické 2 kg/den (Boyd) | tzb-info 34; Boyd Tab. 1 | O, O |
| Sprcha | cca 2600 g/h (Gertis a Erhorn; shoda s Mayringer 2600 g/h u „Duschbad“ v OCR); koupel ve vaně cca 700 g/h | tzb-info 34; Mayringer Tab. 1 | O, O |
| Sušení prádla | 100–500 g/h mokré kapající, 0–200 g/h odstředěné (4,5 kg náplň); Boyd: praní 0,5 kg/den (ne sušení) | tzb-info 34 | O (jediný zdroj) |
| Spalování propanu v otevřeném plameni | 0,1 kg/kWh jmenovitého příkonu (Boyd, u lahvového plynu/petroleje „Total rating × occupancy × 0,1 kg/kWh“, cituje BS 5250). Stechiometricky ~0,13 kg/kWh (vlastní výpočet: 1,64 kg vody na kg propanu, ~12,9 kWh/kg; zdroj odhadu S). | Boyd Tab. 1; BS 5250 (N) | O (Boyd), S (stechiometrie) |
| Nafta ve vzduchovém topení | spaliny jdou ven, vlhkost se do prostoru nevrací (u odvodu spalin) – číslo nenalezeno | – | N |

BS 5250 je podle Boyda zdrojem Tab. 1. Sám text BS 5250, DIN 4108, IEA Annex 14, ČSN 73 0540-3 jsem neotevřel (N). Tabulka tzb-info pochází ze skript ČVUT (Brož, 1998) podle Gertise a Erhorna (1985): staré, bytové, nesporné pro řád.

---

## 6. Větrání proti kondenzaci

| Postup | Zdroje | Stav |
| --- | --- | --- |
| **Výpočet větrání z vlhkosti:** potřebný objemový tok vzduchu V̇ = G / (ρ_v,uvnitř − ρ_v,venku), kde G je produkce vlhkosti [g/h] a ρ_v absolutní vlhkost [g/m³] z Magnusova a Vaisala vzorce. (Vlastní odvození z bilance, ne citovaná rovnice; vstupy jsou z karet.) Srovnání: Mayringer pro byt 100 m², 12 kg/den (cca 500 g/h): 85 m³/h, tj. 30 m³/h na osobu. | Mayringer, odd. „Tabelle 3“; Vaisala (A = C·Pw/T) | O (vstupy), vlastní odvození |
| Boydova rovnice p_i = p_e + 0,191·W/(N·V) (kPa, W v kg/den): **rozměrově nejistá** (kontrola: dává řádově 30× jinou hodnotu než bilance přes absolutní vlhkost). Do kalkulačky nepoužívat. | Boyd, rov. (1) | O (ale podezřelé OCR) |
| **Bezpečnostní větrání vozidel:** EN 721:2019 (Leisure accommodation vehicles – Safety ventilation requirements). Otvory musí zůstat vždy otevřené. Text normy neopisuji. | DIN katalog: https://www.din.de/de/mitwirken/normenausschuesse/nasport/veroeffentlichungen/wdc-beuth:din21:310225015/toc-3083499/download (jen výsledek hledání); test.de tip 2; promobil Tipp 5 | S (norma), O (test.de), O (promobil) |
| **Okna, krátké větrání:** příčné větrání ráno a po vaření/sprše; stálé pootevření nestačí; promobil: nouzové větrání obvykle nestačí. | test.de tip 2; promobil, odd. „Wie lüftet man richtig im Campingfahrzeug?“ | O, O |
| **Studené kouty a matrace:** polštáře a matrace přímo na studené vnější stěně nebo plné desce plesniví první. Řešení: lamelový rošt, rozpěrná síťovina (Abstandsgewirke), nadzvednutí. | test.de tip 9; promobil „Schimmelgefahr … Polster“ (S, úryvek); camper.help (S) | O, S, S |
| **Odvlhčovače:** granulát odsaje méně než vzniká, hodí se na dlouhé stání v těsném prostoru, ne při nucené ventilaci. | test.de tip 10 | O |
| **Topení bez odvodu spalin (katalytická, plynová kamna):** vydávají vodní páru a CO do prostoru; zdravotnické úřady je v karavanu nedoporučují; promobil: plynový vařič nebo trouba není přitápění. | Better Health Channel (Victoria, vláda): https://betterhealth.vic.gov.au/health/healthyliving/gas-heating-health-and-safety-issues , odd. „How to use a gas heater safely“, „Old unflued gas heaters“; promobil Wintercamping tip 9 | O, O |

### Čísla pro kalkulačku (viz též karty)

| Veličina | Hodnota | Jednotka | Zdroj | Místo | Stav | Karta |
| --- | --- | --- | --- | --- | --- | --- |
| Magnus A | 6,116441 | hPa | Vaisala B210973JA-F | tab. konstant, s. 6, −20 až +50 °C | O | K-IZOL-0001 |
| Magnus m | 7,591386 | – | tamtéž | tamtéž | O | K-IZOL-0001 |
| Magnus Tn | 240,7263 | °C | tamtéž | tamtéž | O | K-IZOL-0001 |
| Absolutní vlhkost C | 2,16679 | g·K/J | tamtéž | rov. (17), s. 13 | O | K-IZOL-0002 |
| Rsi vodorovně | 0,13 | m²·K/W | Ravago KB | Glossary | O (sekundární) | K-IZOL-0003 |
| Rsi nahoru / dolů | 0,10 / 0,17 | m²·K/W | tamtéž | tamtéž | O (sekundární) | K-IZOL-0003 |
| Rse | 0,04 | m²·K/W | tamtéž | tamtéž | O (sekundární) | K-IZOL-0003 |
| λ kaučuk K-FLEX ST ≤ 25 mm, 0 °C / +40 °C | 0,033 / 0,037 | W/(m·K) | K-FLEX ST TDS | tab. „Sheets thickness ≤ 25 mm“ | O | K-IZOL-0004 |
| μ kaučuk K-FLEX ST ≤ 25 mm | 10 000 | – | tamtéž | „Physical properties“ | O | K-IZOL-0004 |
| Osoba spánek | 40 (rozsah 30–60) | g/h | Mayringer, Boyd, tzb-info | Tab. 1 | O | K-IZOL-0005 |
| Vaření | 600–1500 | g/h | tzb-info (Gertis, Erhorn) | tabulka | O | K-IZOL-0006 |
| Sprcha | 2600 | g/h | tzb-info, Mayringer | tabulka | O | K-IZOL-0007 |
| Sušení prádla | 100–500 (mokré) | g/h | tzb-info | tabulka | O | K-IZOL-0008 |
| Spalování propanu | 0,1 (až 0,13) | kg/kWh | Boyd (BS 5250) | Tab. 1 | O | K-IZOL-0009 |
| Ztráta větráním | 0,34 | Wh/(m³·K) | SBZ Monteur | „Kalkulierte Wärme“, příklad | O | K-IZOL-0010 |
| U, ztráta prostupem | U = 1/RT, RT = Rsi + R + Rse; Φ = ΣU·A·Δθ | – | tzb-info help; SBZ | sekce „Odpor konstrukce“; příklad 10 m²·1 W/(m²K)·30 K | O | K-IZOL-0011 |
| sd = μ·d | – | m | baunetzwissen | „Diffusionswiderstand und sd-Wert“ | O | K-IZOL-0012 |
| Korek Amorim λ, třída E | 0,039 / E | W/(m·K) | Amorim MDS | tab. „Technical characterization“ | O | K-IZOL-0013 |
| Kamenná vlna Isover Woodsil: návrhová λ, μ, A1 | 0,038 / 1 / A1 | W/(m·K) | Isover TL 1. 8. 2025 | tab. „Thermal technical properties“, „Other properties“ | O | K-IZOL-0016 |

**Doplněk 30. 11. 2026 (kalkulačka kondenzace; 10 hledání a 12 otevřených stránek navíc):**

| Veličina | Hodnota | Jednotka | Zdroj | Místo | Stav | Karta |
| --- | --- | --- | --- | --- | --- | --- |
| δ0 (difuzní vodivost vzduchu) | 2·10⁻¹⁰ (= 7,2·10⁻⁷ kg/(m·h·Pa); 1/δ0 ≈ 1,39·10⁶ m·h·Pa/kg, vlastní přepočet) | kg/(m·s·Pa) | Rucker-Gramm, Univ. Frankfurt, přednáška (cituje DIN 4108-3:2018-10); de.wikipedia hodnotu neuvádí | slide g = δ0·(pi−pe)/sd | O (1 zdroj, norma N) | K-IZOL-0017 |
| Dovolený kondenzát za období | 1,0 (0,5 u vrstev bez kapilarity) | kg/m² | de.wikipedia Glaser-Verfahren | „Interpretation der Ergebnisse“; klima 90 dnů | O (sekundární); u vozu jen měřítko | K-IZOL-0018 |
| Vario XtraSafe sd | 0,3–25 (proměnné), oheň E | m | Isover TI, 21. 3. 2024 (heinze.de) | s. 1–2 | O | K-IZOL-0019 |
| Alu parozábrana BARRIER ALU NET SD1500 sd | 4000 (> 1500), B-s1,d0 | m | Rothoblaas TL | tabulka vlastností | O | K-IZOL-0020 |
| PIR Kingspan TW55 λ | 0,022; oheň F | W/(m·K) | Kingspan brožura | Introduction, Fire performance | O (μ nenalezeno) | K-IZOL-0021 |
| ArmaPET Eco50 (tuhá PET deska) λB | 0,036; 48 ± 10 kg/m³; oheň E | W/(m·K) | Armacell TL 01/2023 | Technische Daten | O (μ nečitelné) | K-IZOL-0022 |
| Březová překližka hustota, oheň | ≈ 700 (680); D-s2,d0 od 9 mm | kg/m³ | Koskisen, Metsä Wood | tabulky | O (λ a μ nenalezeno) | K-IZOL-0023 |

**Nenalezeno v doplňku (bez karty):** λ a μ překližky (EN ISO 10456, tab. 8.2 a 8.3, placeno; ve výsledcích hledání jen nepotvrzené 0,13 a μ 50–300); PE parozábrana s listem (Jutafol N, Dörken Delta: 403 a bez nálezu; nejbližší je Nevoga PE fólie sd ≥ 100 m při 200 µm podle úryvku, list vrátil 403); λ ocelového plechu (EN ISO 10456, jen N); XPS tenké desky 20–40 mm (jen úryvek, URSA 30 mm 0,033 z obchodu); U oken obytných vozů (Dometic S4 uvádí „exzellente Isolierung“, ale žádné číslo; Polyplastic/Polyvision bez čísla) a U jednoduchého skla dodávky. Pro ocel bereme sd jako nekonečné (rozhodnutí, ne karta).

**Doplněk 2 (30. 11. 2026; 14 hledání a 10 otevřených stránek):**

| Veličina | Hodnota | Jednotka | Zdroj | Místo | Stav | Karta |
| --- | --- | --- | --- | --- | --- | --- |
| Venkovní vzduch na osobu (CO₂, obytný prostor) | 25 (7 l/s = 25,2; minimum 15) | m³/h na osobu | REHVA Journal (EN 16798-1); tzb-info (ČSN EN 15665/Z1) | REHVA Table 2, kat. II; tzb-info tabulka „Požadavky na větrání obytných prostorů“, řádek dávka na osobu | O (sekundární; sloupce min/doporučeno nejisté) | K-IZOL-0024 |
| Překližka λ (μ nenalezeno) | 0,12 (jiné zdroje v úryvcích 0,13; μ 70/200 neověřeno) | W/(m·K) | datasheet překližky v23-02 | Technical characteristics | O (λ), N (μ) | K-IZOL-0025 |
| PIR Puren FD-L λD / μ jádra | 0,022–0,023 / 40–200 | W/(m·K) / – | Puren TL 12/2020 | tabulka, λD; řádek „Faktor difúzního odporu (PIR-jádro)“ EN 12086 | O | K-IZOL-0026 |
| Vzduchová mezera, uzavřená, zima | svisle 0,15 (10 mm), 0,18 (25–50 mm); vodorovně nahoru 0,15–0,16; dolů 0,15 / 0,19 / 0,21 | m²·K/W | tzb-info, nápověda výpočtu U | tabulka R_cv,p | O (norma stránkou nepřipsána) | K-IZOL-0027 |
| Okno jednoduché sklo | 4,50 / 5,20 (norm. / výpočt.) | W/(m²·K) | ČSN 73 0540-3 (1994) přes tzb-info | řádek 1.1 | O (zrušená edice) | K-IZOL-0028 |
| Zdvojené okno, dvě skla (náhrada za akrylát) | 2,40 / 2,80 | W/(m²·K) | tamtéž | řádek 2.1 | O (analogie) | K-IZOL-0029 |

**Nenalezeno v Doplňku 2:** návrhová λ a μ překližky z EN ISO 10456 / ČSN 73 0540-3 (tabulky placené; úryvky 0,13 a 70/200 z EN 13986 příkladu a SEAI tabulky jsem neotevřel nebo vrátily 403); μ PET vlny či desky (jen K-IZOL-0022, μ nečitelné); μ PIR s hliníkovou fólií (jen jádro); U akrylátového okna obytného vozu; nezávislé potvrzení EN ISO 6946 pro vzduchovou mezeru. Zvláštní hodnotu pro ložnici (spánek) zdroj neuvádí.

Karty třídy A: **K-IZOL-0014** (bezpečnostní větrání se nezakrývá), **K-IZOL-0015** (topidlo a vařič bez odvodu spalin).

---

## 7. Tepelná ztráta a výkon topení

| Postup | Zdroj | Stav |
| --- | --- | --- |
| U = 1 / (Rsi + Σ d/λ + Rse); RT = Rsi + R + Rse; R = d/λ. | tzb-info, nápověda „Prostup tepla vícevrstvou konstrukcí“ (RT = Rsi + R + Rse; R = Σ Rj): https://www.tzb-info.cz/docu/tabulky/0001/000140_help.html ; EN ISO 6946 (N) | O, N |
| Ztráta prostupem Φ_T = Σ U·A·Δθ. Příklad v zdroji: 10 m² · 1 W/(m²K) · 30 K = 300 W. | SBZ Monteur, „Kalkulierte Wärme“ (Heizlast DIN EN 12831-1): https://www.sbz-monteur.de/sites/default/files/sbzm_pdf/file_163100.pdf | O |
| Ztráta větráním Φ_V = 0,34 · V̇ · Δθ (V̇ v m³/h; faktor je objemová tepelná kapacita vzduchu v Wh/(m³K)). Příklad v zdroji: 100 m³/h · 0,34 · 30 K = 1020 W. Odvození 0,34 ≈ 1,2 kg/m³ · 1005 J/(kg·K) / 3600 je vlastní kontrola, ne ze zdroje. | SBZ Monteur (stejně); whk-controlling (S, úryvek) | O, S |
| Typické plochy dodávek (m² plechu, skla): **nenalezeno** ve zdroji. | – | N |
| Zimní třídy EN 1646-1 (obytné vozy) a EN 1645-1 (přívěsy) – jen číslem; pro laika měřítko, ne povinnost. | EN 1646-1, EN 1645-1 | N |

---

## Nedoloženo

- Žádný test časopisu (promobil, Reisemobil International, CARAVANING, ADAC) s měřením vlhkosti v různých skladbách; Fraunhofer IBP a WTA pro vozidla nenalezeny.
- Technický list 3M Thinsulate pro vozidla (μ, nasákavost): 3M vrací 403.
- Veřejný zdroj vzorce tlaku nasycené páry z EN ISO 13788 (tak jak ho cituje norma) a samotné normy (EN ISO 6946, 13788, 10456, EN 721, BS 5250, DIN 4108, ČSN 73 0540-3) jsou N.
- Hodnota sd (μ) plechu z veřejného zdroje.
- Parozábrana pro dodávky: konkrétní fólie (např. hliníková, butylová pásky), její sd a doporučení lepení. Nenalezeno.
- Reflexní bublinková fólie: λ ani test.
- PET vlna: μ a třída oheň z technického listu; ovčí vlna: μ a oheň.
- Produkce vlhkosti u vznětového topení a u elektrického vaření specificky pro vozidlo; sušení prádla pro menší objem.
- Pravidlo „sd vnitřní : sd vnější“ pro plechovou skořepinu: žádný odborný zdroj.
- Bezpečný odstup hořlavé izolace od topení a výfuku: žádný otevřený zdroj, proto bez karty (XPS třída E a korek třída E jsou doložené, odstup ne).
- Typické plochy dodávky a typický výkon topení z tepelné ztráty.

## Seznam zdrojů

1. Vaisala, Humidity Conversion Formulas, B210973JA-F: https://www.vaisala.com/sites/default/files/documents/Humidity_Conversion_Formulas_B210973JA-F.pdf (O)
2. Wikipedia, Dew point (Lawrence 2005): https://en.wikipedia.org/wiki/Dew_point (O)
3. Wikipedia (de), Glaser-Verfahren: https://de.wikipedia.org/wiki/Glaser-Verfahren (O)
4. Ravago Building Solutions, Heat transfer coefficient: https://ravagobuildingsolutions.com/hu/en/knowledgebase/heat-transfer-coefficient (O)
5. tzb-info, nápověda prostup tepla: https://www.tzb-info.cz/docu/tabulky/0001/000140_help.html (O)
6. tzb-info, vývin vodní páry (Gertis, Erhorn): https://www.tzb-info.cz/tabulky-a-vypocty/34-orientacni-hodnoty-vyvinu-vodni-pary-v-byte-podle-udaju-gertise-a-erhorna-1985 (O)
7. tzb-info, produkce tepla a páry osob: https://www.tzb-info.cz/tabulky-a-vypocty/61-produkce-tepla-a-vodni-pary-osob-podle-cinnosti (O)
8. tzb-info, Šubrt, tepelné mosty: https://www.tzb-info.cz/docu/clanky/0092/009274_sbornik_Subrt_TepelneMosty.pdf (O, budovy)
9. Boyd, Cooper, Oreszczyn, BSERT 9(3), 1988: https://www.aivc.org/sites/default/files/airbase_3509.pdf (O)
10. Mayringer, Ki Klima-Kälte-Heizung 2/1986: https://www.aivc.org/sites/default/files/airbase_2172.pdf (O, OCR)
11. SBZ Monteur, Heizlast DIN EN 12831: https://www.sbz-monteur.de/sites/default/files/sbzm_pdf/file_163100.pdf (O)
12. baunetzwissen, Funktion und Eigenschaften der Dampfbremse: https://www.baunetzwissen.de/geneigtes-dach/fachwissen/dampfbremse/funktion-und-eigenschaften-der-dampfbremse-158447 (O)
13. baunetzwissen, Auftreten von Tauwasser: https://www.baunetzwissen.de/drucken/auftreten-von-tauwasser-und-einsatz-von-dampfbremsen-158449 (O, bez sd poměru)
14. K-FLEX ST TDS 3. 7. 2024: https://etaz.rs/imgDocuments/2486/K-FLEX%20ST_TDS_ENG_03.07.2024.pdf (O)
15. Isover Woodsil TL 1. 8. 2025: https://www.isover.cz/dokumenty/technicke-listy/tl-isover-woodsil-en.pdf (O)
16. Amorim, expanded insulation corkboard MDS: https://amorimcorksolutions.com/media/10945/tds_expanded-insulation-corkboard_en.pdf (O)
17. PU Europe EPD, closed-cell spray foam 40 kg/m³: https://www.pu-europe.eu/wp-content/uploads/2023/06/PU_thermal_insulation_spray_foam__closed-cell__density_40_kg_m3.pdf (O)
18. test.de (Stiftung Warentest), Feuchtigkeit in Wohnmobil und Wohnwagen, 29. 1. 2025: https://www.test.de/Feuchtigkeit-in-Wohnmobil-und-Wohnwagen-11-Tipps-fuer-weniger-Naesse-im-Camper-6190933-0/ (O)
19. promobil, Heizen & Lüften: https://www.promobil.de/tipps/wintercamping-richtig-heizen-lueften-caravan/ (O)
20. promobil, Aufbautechnik (Zwiebelprinzip): https://www.promobil.de/tipps/aufbautechnik-im-reisemobil-waenden-sind-nach-dem-zwiebelprinzip-aufgebaut/ (O)
21. promobil, Dämmmaterialien: https://www.promobil.de/werkstatt/daemmmaterialien-reisemobil-gutes-klima (O, bez tvrzení o parozábraně) a Dämmung im Campingbus: https://www.promobil.de/weitere-ratgeber/isolierungen-im-van-technik-wissen/ (O, jen úvod, ostatní za paywallem)
22. Better Health Channel (Victoria): https://betterhealth.vic.gov.au/health/healthyliving/gas-heating-health-and-safety-issues (O)
23. Prodejní list 3M Thinsulate (ne 3M): https://www.secondskinaudio.com/cdn/shop/files/3m-thinsulate-spec-sheet.pdf (S)
24. Jen úryvky ze hledání (S): Hornbach https://www.hornbach.de/projekte/camper-daemmen/ ; Toom https://toom.de/selbermachen/garten-freizeit/freizeit/camping/camper-isolieren/ ; campingwagner; Green Building Advisor https://greenbuildingadvisor.com/question/campervan-insulation-moisture ; tx-board.de (fórum); camper.help.
25. Normy jen číslem (N): EN ISO 6946, EN ISO 13788, EN ISO 10456, EN 12831-1, DIN 4108-3, BS 5250, ČSN 73 0540-3, EN 721, EN 1646-1, EN 1645-1, EN 13501-1.
