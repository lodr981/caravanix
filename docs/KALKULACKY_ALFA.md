# Kalkulačky alfy: zadání výpočtů

Platí pro alfu (16. 11. 2026). Kalkulačka průřezu má vlastní zadání v `docs/KALKULACKA_PRUREZU.md`. Každé číslo počítá engine (`packages/engine/src/`), čisté funkce. Engine vrací čísla a kódy hlášek, texty jsou v `content/cs/`.

**Předpoklady** (výchozí hodnoty, kalkulačka je vždy ukáže a dovolí změnit): účinnost měniče 90 % (K-VODIC-0019, `docs/ZADANI.md`), účinnost indukce 85 % a využitelná kapacita LiFePO4 90 % (příklad v `docs/ZADANI.md`, kapitola Průvodce zásadami). Jmenovité napětí LiFePO4: 3,2 V na článek, tedy 12,8 V pro 12 V systém (4S) a 25,6 V pro 24 V systém (8S). Konstanta: měrné teplo vody 4,186 kJ/(kg·K), 1 l vody = 1 kg.

Vstup `undefined`, `null` nebo `{}` vrací `NEPLATNY_VSTUP` (pole podle prvního chybějícího vstupu), nikdy výjimku. Tabulka měst se předává jako pole `data` ve vstupu.

Obecně: výsledek je `{ stav: "ok", …pole…, hlasky: string[] }`, nebo `{ stav: "chyba", hlasky: ["NEPLATNY_VSTUP"], pole: "<název vstupu>" }`, když vstup není konečné číslo nebo je mimo uvedený rozsah (u seznamů pole ve tvaru `polozky[2].prikonW`). Žádná funkce nevyhazuje výjimku. Funkce se exportují z `@caravanix/engine` pod uvedenými jmény; `Unom` je exportovaná funkce `jmenoviteNapeti(napeti)`.

## A. Spotřebiče (`spotrebice.ts`)

`bilanceSpotrebicu({ napeti: 12 | 24, ucinnostMenice = 0.9, polozky: [{ prikonW, hodinDenne, na230V }] })`

- Rozsahy: prikonW 0 až 10 000, hodinDenne 0 až 24, ucinnostMenice 0,5 až 1, aspoň jedna položka.
- Pro každou položku: `WhSpotrebic = prikonW × hodinDenne`; z baterie `WhZBaterie = na230V ? WhSpotrebic / ucinnostMenice : WhSpotrebic`; proud z baterie `proud = (na230V ? prikonW / ucinnostMenice : prikonW) / Unom`, kde `Unom` = 12,8 nebo 25,6 V; `AhDenne = WhZBaterie / Unom`.
- Souhrn: `WhDenne` = součet `WhZBaterie`, `AhDenne` = `WhDenne / Unom`, `proudSoucasne` = součet proudů všech položek (všechno zapnuté najednou), `vykon230V` = součet `prikonW` položek na 230 V.
- Hlášky: `NAD_150A` když `proudSoucasne > 150` (odkaz na kalkulačku průřezu a měniče); `BEZ_MENICE` když žádná položka není na 230 V (informace, žádný měnič není potřeba).

## B. Vaření (`vareni.ts`)

`ohrevVody({ litry, tStart = 15, tCil = 100, ucinnostVareni = 0.85, ucinnostMenice = 0.9 })`

- Rozsahy: litry 0,1 až 50; tStart −10 až 99; tCil > tStart a ≤ 100; účinnosti 0,3 až 1.
- `WhTeplo = litry × 4,186 × (tCil − tStart) / 3,6` (kJ → Wh); `WhZBaterie = WhTeplo / (ucinnostVareni × ucinnostMenice)`.
- Příklad ze zadání: 1 l z 15 na 100 °C → teplo ≈ 98,8 Wh, z baterie ≈ 129,2 Wh.

`kolikUvarim({ kapacitaAh, napeti: 12 | 24, vyuzitelnost = 0.9, prikonW, minutNaJidlo, ucinnostMenice = 0.9 })`

- Rozsahy: kapacitaAh 1 až 2 000, vyuzitelnost 0,5 až 1, prikonW 1 až 10 000, minutNaJidlo 1 až 600.
- `WhVyuzitelne = kapacitaAh × Unom × vyuzitelnost`; `WhNaJidlo = prikonW × minutNaJidlo / 60 / ucinnostMenice`; `jidel = floor(WhVyuzitelne / WhNaJidlo)`; `litruVody = WhVyuzitelne / ohrevVody({ litry: 1 }).WhZBaterie` (výchozí teploty a účinnosti) a `hodinChodu = WhVyuzitelne / (prikonW / ucinnostMenice)`.
- Příklad ze zadání: 200 Ah, 12 V, 90 % → 2 304 Wh; 1 000 W, 20 min → 370,4 Wh na jídlo → 6 jídel.
- Hláška `PROUD_VELKY` když `prikonW / ucinnostMenice / Unom > 150`.

## C. Baterie (`baterie.ts`)

`potrebnaBaterie({ WhDenne, dnyAutonomie, napeti: 12 | 24, vyuzitelnost = 0.9 })`

- Rozsahy: WhDenne 1 až 50 000, dnyAutonomie 0,5 až 14, vyuzitelnost 0,5 až 1.
- `WhPotreba = WhDenne × dnyAutonomie / vyuzitelnost`; `Ah = WhPotreba / Unom`; `AhZaokrouhleno` = Ah zaokrouhlené nahoru na celých 10 Ah.

`vydrzBaterie({ kapacitaAh, napeti: 12 | 24, vyuzitelnost = 0.9, WhDenne })`

- `dny = kapacitaAh × Unom × vyuzitelnost / WhDenne`; `hodin = dny × 24`.

## D. Měnič (`menic.ts`)

`navrhMenice({ napeti: 12 | 24, ucinnostMenice = 0.9, spotrebice: [{ prikonW, rozbehNasobek = 1, soucasne = true }], spotrebaNaprazdnoW = 0, hodinZapnutoDenne = 0 })`

- Rozsahy: prikonW 0 až 10 000, rozbehNasobek 1 až 10, spotrebaNaprazdnoW 0 až 200, hodinZapnutoDenne 0 až 24.
- `trvalyVykonW` = **větší** z (součet `prikonW` spotřebičů se `soucasne = true`) a (největší `prikonW` spotřebiče se `soucasne = false`); bez spotřebičů dané skupiny se počítá 0. (Upřesněno 16. 11. 2026 po nálezu testera Q7: spotřebič, který běží samostatně, musí měnič také utáhnout.)
- `spickaW` = větší z (součet současných + největší `prikonW × (rozbehNasobek − 1)` mezi současnými) a (největší `prikonW × rozbehNasobek` mezi samostatnými); rozbíhá se vždy jen jeden spotřebič.
- Doporučení: měnič s **trvalým** výkonem aspoň `trvalyVykonW` a špičkovým aspoň `spickaW` (žádná vymyšlená rezerva; text řekne, že rezerva je na uživateli a počítá se trvalý výkon, ne špička na krabici).
- `proudZBaterie = trvalyVykonW / ucinnostMenice / Unom`; `WhNaprazdno = spotrebaNaprazdnoW × hodinZapnutoDenne`.
- Hlášky: `NAD_150A` když `proudZBaterie > 150` (zvažte 24 V); `ODKAZ_PRUREZ` vždy (proud jde do kalkulačky průřezu, odkaz s předvyplněným proudem).

## E. Booster (`booster.ts`)

Upraveno 17. 11. 2026 na Radkův pokyn (booster nejede celou jízdu na plný proud). Podklad `docs/karty/BOOSTER_REALNE.md`, karty K-BOOST-0001 a 0002.

`nabitiZJizdy({ napeti: 12 | 24, proudBoosteruA, hodinJizdyDenne, koeficient = 0.7, koeficientPlna = 0.2, kapacitaAh?, startProc? })`

- Rozsahy: proudBoosteruA 1 až 100, hodinJizdyDenne 0 až 24, koeficient 0,3 až 1, koeficientPlna 0 až 1, kapacitaAh 10 až 2 000, startProc 0 až 100. `kapacitaAh` a `startProc` jsou volitelné, ale buď obě, nebo žádná (jinak `NEPLATNY_VSTUP` s polem chybějící z nich).
- **Bez stavu baterie** (`kapacitaAh` a `startProc` chybí): `AhDenne = proudBoosteruA × koeficient × hodinJizdyDenne`.
- **Se stavem baterie:** do 90 % nabití nabíjí průměrně `I1 = proudBoosteruA × koeficient`, nad 90 % jen `I2 = proudBoosteruA × koeficientPlna`.
  - `doDevadesati = max(0, kapacitaAh × (0,9 − startProc / 100))`; `t1 = min(hodinJizdyDenne, doDevadesati / I1)` (když `doDevadesati = 0`, `t1 = 0`); `Ah1 = I1 × t1`;
  - `zbyvaDoPlna = kapacitaAh × (1 − max(startProc / 100, 0,9))`; `Ah2 = min(zbyvaDoPlna, I2 × (hodinJizdyDenne − t1))`;
  - `AhDenne = Ah1 + Ah2`; `konecProc = startProc + AhDenne / kapacitaAh × 100`.
- Vždy: `WhDenne = AhDenne × Unom`; `naivniAh = proudBoosteruA × hodinJizdyDenne` (kdyby jel celou dobu naplno); `prumernyProudA = AhDenne / hodinJizdyDenne` (při 0 h je 0).
- Hlášky: `LITHIUM_BOOSTER` vždy; `DOBITO_DO_PLNA` když `konecProc ≥ 100` (jen se stavem baterie).
- Příklady (30 A, 12 V, 100 Ah, koeficienty 0,7 / 0,2): 1 h z 30 % → 21,0 Ah, konec 51 %; 3 h z 30 % → 60,857… Ah, konec 90,857… %; 3 h ze 70 % → 30,0 Ah, konec 100 % (`DOBITO_DO_PLNA`).

## F. Solár – zapojení panelů (`solar.ts`)

`zapojeniPanelu({ panel: { Voc, Isc, Vmp, Imp, Wp, koefVocProcNaK }, serie, paralel, tMin = -20, regulator: { maxVstupV, maxVstupA } })`

- Rozsahy: Voc, Vmp 1 až 100 V; Isc, Imp 0,1 až 30 A; Wp 1 až 1 000; koefVocProcNaK −1 až 0 (%/K, záporné); serie 1 až 10; paralel 1 až 10; tMin −40 až 25 °C; maxVstupV 10 až 500; maxVstupA 1 až 200.
- `VocMraz = serie × Voc × (1 + koefVocProcNaK / 100 × (tMin − 25))`; `VmpPole = serie × Vmp`; `IscPole = paralel × Isc`; `ImpPole = paralel × Imp`; `WpPole = serie × paralel × Wp`.
- Hlášky: `VOC_NAD_MAX` (**blok**) když `VocMraz > maxVstupV`; `ISC_NAD_MAX` (varování) když `IscPole > maxVstupA`; `POJISTKA_VETVE` (varování) když `paralel ≥ 3` (každá větev vlastní pojistku); `RUZNE_PANELY` (informace) vždy jako text u volby (různé panely na samostatný regulátor) – není kód.
- Výchozí `tMin = −20 °C` je předpoklad (uživatel zadá nejnižší teplotu v místě, kde vůz stojí).

## G. Soběstačnost (`sobestacnost.ts`)

Data: `packages/data/src/solar-mesta.json` – pro každé město a měsíc průměrný denní výnos panelu uloženého **vodorovně** v kWh na 1 kWp za den (`kWhNaKWpDen[12]`), zaokrouhleno na 0,1, se zdrojem (karta). Ztráty systému (regulátor, teplota, nečistoty, kabely) jeden koeficient `ztratySystemu` (výchozí z karty v datech, `vychoziZtraty`).

`sobestacnost({ mesto, mesic (1–12), panelyWp, stineniProc = 0, ztratySystemu = vychozi, kapacitaAh, napeti: 12 | 24, vyuzitelnost = 0.9, WhDenne, jizda: { hodinDenne = 0, proudBoosteruA = 0 }, pripojkaKazdychDni = 0, dniSimulace = 30 })`

- Rozsahy: panelyWp 0 až 5 000, stineniProc 0 až 90, ztratySystemu 0,5 až 1, kapacitaAh 10 až 2 000, WhDenne 1 až 50 000, pripojkaKazdychDni 0 (nikdy) až 30.
- `vyrobaWhDen(mesic) = panelyWp / 1000 × kWhNaKWpDen[mesic] × 1000 × ztratySystemu × (1 − stineniProc / 100)`; `boosterWhDen = proudBoosteruA × koeficientBoosteru × hodinDenne × Unom`, kde `koeficientBoosteru` je vstup `jizda.koeficient` (výchozí 0,7, rozsah 0,3 až 1; K-BOOST-0001; upraveno 17. 11. 2026); `bilanceWhDen = vyrobaWhDen + boosterWhDen − WhDenne`.
- `kapacitaWh = kapacitaAh × Unom × vyuzitelnost`. Simulace po dnech d = 1 … dniSimulace: začíná se plnou baterií (`stav = kapacitaWh`); každý den `stav = min(kapacitaWh, stav + bilanceWhDen)`; když `stav ≤ 0`, je to **den vybití** (první takový den je výsledek `dnyBezPripojky = d − 1`, stav se zapíše jako 0 a simulace pokračuje od 0); když `pripojkaKazdychDni > 0` a `d` je jeho násobek, na konci dne `stav = kapacitaWh`. Výstup `prubeh` je pole délky `dniSimulace`: `prubeh[d − 1]` = stav v % kapacity na konci dne d (upřesněno 16. 11. 2026, Q2). Index měsíce: `kWhNaKWpDen[mesic − 1]`.
- `dnyBezPripojky`: první den vybití − 1; když za `dniSimulace` k vybití nedojde, `null` (= vydrží celou dobu) a příznak `vydrzi = true`.
- `bilancePoMesicich[12]` = `bilanceWhDen` pro každý měsíc daného města (ostatní vstupy stejné).
- **Co pomůže nejvíc** (bez cen): spočítat `dnyBezPripojky` (null = dniSimulace + 1 pro porovnání) pro varianty: baterie +100 Ah, panely +100 Wp, booster +10 A (jen když `hodinDenne > 0`), spotřeba −10 %. Výstup `coPomuze: [{ varianta: "BATERIE_100AH" | "PANELY_100WP" | "BOOSTER_10A" | "SPOTREBA_MINUS_10", dnyBezPripojky, prinosDni }]` seřazený podle `prinosDni` sestupně, při shodě v uvedeném pořadí.
- Hlášky: `BILANCE_KLADNA` když `bilanceWhDen ≥ 0` (solár a jízda pokryjí spotřebu); `ZIMA_MALO_SLUNCE` když `kWhNaKWpDen[mesic] < 1`.

## Testy (píše `tester`)

Pro každou funkci: příklady spočítané ručně (`tests/priklady/kalkulacky-alfa.md`), neplatné vstupy, hrany rozsahů, hlášky. Příklady ze zadání (vaření, baterie) musí sedět. U soběstačnosti test s vlastní malou tabulkou měst (funkce bere tabulku jako volitelný parametr `data`), aby nezávisel na hodnotách, které ještě ověřuje rešeršér.

## H. Průvodce zapojením (Radek 17. 11. 2026: „tvorbu zapojení obrázkovou“)

`navrhZapojeni(vstup)` v `packages/engine/src/zapojeni.ts` sestaví z výběru komponent projekt pro živé schéma. Průřez a pojistku každého kabelu pak dává `navrhSchematu` (kalkulačka průřezu v1.1, plus i mínus kabelem, samostatně).

1. **Vstupy:** `napeti` 12 / 24; `baterieAh` 10–2000; `solarWp` 0 nebo 10–3000; `boosterA` 0 nebo 5–100; `nabijeckaA` 0 nebo 2–100; `menicW` 0 nebo 50–5000; `spotrebice` nejvýš 8, s `uplne: true` nejvýš 16 (kapitola O) (jedinečné `id`, `prikonW` 0,1–3000, `ubytekProc` 3 / 5 / 10, `rezimy`); `delky` podle id kabelu 0,1–100 m. Jinak `{stav:"chyba", hlasky:["NEPLATNY_VSTUP"], pole}`.
2. **Solár:** proud z panelů = `solarWp / U` (U = jmenovité napětí LiFePO4 12,8 / 25,6 V). Regulátor = nejbližší vyšší z řady 10, 15, 20, 30, 40, 50, 60, 70, 85, 100 A; nad 100 A hláška `REGULATOR_NAD_100A` a regulátor 100 A. Kabel regulátor → baterie na jmenovitý proud regulátoru, úbytek 3 %, režim den. Kabel panel → regulátor se nepočítá (`druh: "solar"`).
3. **Booster:** vstup startovací baterie → booster = `boosterA × 1,1` (ztráta 10 %, jako R1), výstup booster → baterie = `boosterA`, úbytek 3 %, režim jízda.
4. **Nabíječka z 230 V:** nabíječka → baterie = `nabijeckaA`, úbytek 3 %, režim kemp. Přívod 230 V se nepočítá (`druh: "ac"`, elektrikář).
5. **Spotřebiče:** každý svým kabelem z pojistkové skříňky (příkon, vlastní úbytek a režimy). Hlavní vedení baterie → skříňka = součet příkonů všech spotřebičů (všechny najednou), úbytek 3 %.
6. **Měnič:** přímo z baterie s vlastní pojistkou, proud = `navrhMenice` (účinnost 0,9, jmenovité napětí); nad 150 A hláška `MENIC_NAD_150A`. Režimy den, noc, kemp.
7. **Výchozí délky:** regulátor 1,5 m, startovací → booster 4 m, booster 1 m, nabíječka 1 m, skříňka 0,5 m, měnič 1 m, spotřebič 3 m.
8. **Rozložení:** zdroje vlevo (každý svým řádkem), baterie ve 3. sloupci uprostřed, skříňka a měnič ve 4., spotřebiče v 5.
9. **Výstup:** `{ stav:"ok", projekt, regulatorA, proudSolaruA, proudMeniceA, hlasky }`.

## I. Doplňky po revizi kalkulaček (Radek 18. 11. 2026: „všechno nalezené oprav“)

Revize `docs/testy/REVIZE_KALKULACEK_A.md` a `_B.md`. Všechno jsou **nové volitelné vstupy a nové výstupy**; bez nich se dosavadní výsledky a hlášky nemění.

1. **bilanceSpotrebicu:** `WhVareniDenne` (0–50 000, výchozí 0) → `WhVareni`, `WhDenneCelkem = WhDenne + WhVareniDenne`, `AhDenneCelkem = WhDenneCelkem / Unom`; `maxProudBmsA` (1–1 000) → `nadBms = proudSoucasne > maxProudBmsA` (bez vstupu false).
2. **kolikUvarim:** `ucinnostVareni` (0,3–1, výchozí 0,85), `jidelDenne` (0–20, výchozí 0) → `litruVodyZadane = WhVyuzitelne / ohrevVody({ litry: 1, ucinnostVareni, ucinnostMenice }).WhZBaterie`, `WhVareniDenne = jidelDenne × WhNaJidlo`, `proudVareni = prikonW / ucinnostMenice / Unom`. Pole `litruVody` zůstává (výchozí účinnosti).
3. **navrhMenice:** `model: "porad-jeden"` – spotřebič `porad` (výchozí true) běží pořád, ostatní jsou velké a běží vždy jen jeden: `trvalyVykonW = Σ pořád + max(velké)`; `spickaW = trvalyVykonW + max(pořád × (rozběh − 1), velký × rozběh − max(velké))`. `maxProudBmsA` → `nadBms`; `nadMezKabelu = proudZBaterie > 200`.
4. **nabitiZJizdy:** `napetiVozu` (12/24, výchozí = napeti) → `vstupniProudA = proud × napeti / napetiVozu × 1,1`; `alternatorA` (20–500) a `podilAlternatoru` (0,1–1, výchozí 0,5) → `nadAlternator = vstupniProudA > alternatorA × podil`; `maxNabijeciA` → `nadNabijeci = proud > maxNabijeciA`; `spotrebaWhDen` → `podilSpotrebyProc = WhDenne / spotrebaWhDen × 100`.
5. **zapojeniPanelu:** `regulator.nabijeciProudA` → `maxWpRegulatoru = nabijeciProudA × Unom`, `regulatorOmezi = WpPole > maxWpRegulatoru`; `regulator.minRozdilV` → `vmpNizke = serie × Vmp < Unom + minRozdilV`; `napeti` (výchozí 12).
6. **sobestacnost:** `potrebaWp = max(0, WhDenne − boosterWhDen) / výroba 1 Wp v měsíci` (0, když stačí jízda; ∞, když je výroba 0), `potrebaWpSezona` (max duben–září), `potrebaWpRok` (max 1–12); `dnuPrazdna` = počet dní s 0 %; `upozorneni`: `MALO_SLUNCE` při ≤ 1,5 kWh/kWp, `MRAZ` v listopadu až únoru; `dnyPresne = kapacitaWh / −bilanceWhDen` (jen při záporné bilanci); `stavPo3DnechBezSlunceProc = max(0, kapacitaWh − 3 × max(0, WhDenne − boosterWhDen)) / kapacitaWh × 100`; `zmenaBilance` Wh/den pro varianty (baterie 0, panely výroba 100 Wp, booster 10 A × koeficient × hodiny × Unom, spotřeba 10 %).
7. **navrhZapojeni:** spotřebič `vyrobce` → kabel s `vyrobce` a `navrhSchematu` použije `navrhSVyrobcem` (průřez, pojistka, max. pojistka a úbytek výsledného kabelu); `napetiVozu` → vstup boosteru × napeti / napetiVozu; `privodNaPojistky` → přívod skříňky `proudA = Σ pojistek okruhů / 1,25`, kde pojistka okruhu je z `navrhSVyrobcem` u spotřebiče s výrobcem, jinak z `navrhVodice` (oprava po nálezu testera 18. 11.); výstupy `hlavniProudA = max(odběr skříňka + měnič, nabíjení regulátor + booster + nabíječka)`, `hlavniPojistkaA` = nejmenší z řady v1.1 ≥ 1,25 × hlavniProudA (jinak null); `maxProudBmsA` → `nadBms` (odběr), `maxNabijeciA` → `nadNabijeci` (nabíjení).

## K. Úplné zapojení (Radek 18. 11. 2026: „v zapojení chybějí pojistky, musí obsáhnout všechny situace“)

`navrhZapojeni({ …, uplne: true, zasuvky230? })` – po sestavení projektu (kap. H a I) se projekt přestaví:

1. **Přípojnice** `sbernice` (typ `sbernice`): nabíjení i odběry se připojí k ní. Kabely se přejmenují a dostanou místo pojistky `pojistkaU`: `regulator-sbernice`, `booster-sbernice`, `nabijecka-sbernice` → `do` (pojistka u přípojnice); `sbernice-rozvod`, `sbernice-menic` → `od`; `startovaci-booster` → `obe` (u startovací baterie i u boosteru). Délky se přebírají z původních kabelů, přepis přes `delky` pod novým id.
2. **Hlavní vedení** `baterie-sbernice`: `proudA = hlavniProudA`, délka 0,5 m (`VYCHOZI_DELKY_UPLNE`), `pojistkaU: "zadna"`, prvky v pořadí hlavní pojistka (`hodnotaA = hlavniPojistkaA`, když není null), vypínač, bočník.
3. **Prvky v cestě:** `panel-regulator` → odpojovač FV; `sit-nabijecka` → chránič s jističem; při měniči a `zasuvky230` (výchozí true, když je měnič) komponenta `zasuvky230` a kabel `menic-zasuvky230` (`druh: "ac"`), s prvkem přepínač, když je přípojka 230 V.
4. **Rozložení:** sloupec 0 zdroje (panel, startovací baterie, přípojka) v řádku svého měniče; 1 regulátor, booster, nabíječka a pod nimi baterie; 2 přípojnice uprostřed; 3 pojistková skříňka a měnič; 4 spotřebiče a zásuvky 230 V.
5. `navrhSchematu` vrací u kabelu `pojistkaU` (výchozí `od`, u solárních a AC `zadna`) a `prvky` (výchozí []).
6. Výstupy `hlavniProudA`, `hlavniPojistkaA`, `nadBms`, `nadNabijeci` se počítají z původních kabelů (před přestavbou) a nemění se.

## J. Podrobná spotřeba: sezóny, střída, použití × minuty, trvalé odběry (Radek 18. 11. 2026: „pokud počítám, jakou budu mít výdrž, chci proklik z denní spotřeby, která bude sofistikovanější“)

Rozšíření `bilanceSpotrebicu` (oddíl A) jen o **nové volitelné vstupy a výstupy**; bez nich se dosavadní výsledky a hlášky nemění. Žádné nové koeficienty: katalog (`packages/data/src/spotrebice.json`, karty K-SPOTR) má jen jednu hodnotu `hodinDenne`, proto kalkulačka předvyplní stejné hodiny pro všechny sezóny a uživatel je u každého spotřebiče může změnit.

1. **Vstup `sezona`** `"leto" | "jaroPodzim" | "zima"` (jinak `NEPLATNY_VSTUP`, pole `sezona`): pro kterou sezónu se počítá hlavní výsledek (`polozky[i].WhZBaterie`, `WhDenne`, `WhDenneCelkem`, `AhDenne…`). Bez něj platí `hodinDenne`.
2. **Položka – hodiny chodu `h`** (v tomto pořadí):
   - `trvale: true` (trvalý odběr, standby: regulátor, monitor baterie, měnič naprázdno, alarm) → `h = 24` ve všech sezónách; `hodinDenne` není povinné, střída se nepoužije.
   - `pouzitiDenne` (0–100) a `minutNaPouziti` (0–1 440), když je zadané aspoň jedno z nich (obě pak povinná) → `h = pouzitiDenne × minutNaPouziti / 60`; `h > 24` → `NEPLATNY_VSTUP`, pole `polozky[i].minutNaPouziti`. `hodinDenne` není povinné, střída se nepoužije.
   - jinak `h = (hodinSezona[sezona] ?? hodinDenne) × stridaProc / 100`; `hodinSezona` = `{ leto?, jaroPodzim?, zima? }` po 0–24 (pole `polozky[i].hodinSezona.zima` …), `stridaProc` 0–100, výchozí 100.
   - Dál beze změny: `WhSpotrebic = prikonW × h`, `WhZBaterie` (na 230 V děleno účinností měniče), proud položky na hodinách nezávisí.
3. **Nové výstupy:** `polozky[i].hodinChodu` (h pro zvolenou sezónu), `polozky[i].WhSezony` (Wh z baterie pro každou sezónu); `sezona` (vstup nebo null); `sezony.{leto, jaroPodzim, zima}` = `{ WhDenne, WhDenneCelkem = WhDenne + WhVareniDenne, AhDenneCelkem = WhDenneCelkem / Unom }` (vaření je ve všech sezónách stejné); `poradi` = indexy položek od největšího `WhZBaterie` po nejmenší (shoda: nižší index první); `WhTrvale` = součet `WhZBaterie` položek s `trvale: true`.
4. **Kalkulačka spotřebičů:** volba sezóny; u každého spotřebiče forma zadání „hodiny za den“ (s volitelnou střídou a volbou „liší se podle sezóny“ – tři pole předvyplněná katalogovou hodnotou) nebo „použití × minuty“ (vaření z katalogu, které nemá hodiny); sekce „Běží pořád“ (W × 24 h); výsledek pro zvolenou sezónu, přehled tří sezón, největší žrouti podle `poradi`, proud všeho najednou proti BMS (oddíl I).
5. **Proklik výdrž ↔ spotřeba:** kalkulačka baterie a soběstačnosti mají u pole „Spotřeba za den“ tlačítko do kalkulačky spotřebičů s `?zpet=baterie` / `?zpet=sobestacnost` (svůj stav si uloží do `sessionStorage`, klíč `caravanix.navrat`). Kalkulačka spotřebičů pak ukáže tlačítko zpět bez změny a pod výsledkem „Použít v kalkulačce …“, které vrátí uložený stav s novou spotřebou `wh = round(WhDenneCelkem)` a napětím přes `?s=…&z=spotrebice`; cílová kalkulačka to oznámí komponentou `Prevzato` a uloží do cesty. Seznam spotřebičů si prohlížeč pamatuje po dobu relace (`caravanix.spotrebice`).

## L. Soběstačnost podle sezóny (laik 18. 11. 2026: zimní spotřeba v letním měsíci)

`sobestacnost({ …, WhDennePoSezonach?: { leto, jaroPodzim, zima } })` (každá 1–50 000 Wh, jinak NEPLATNY_VSTUP s polem `WhDennePoSezonach.<sezona>`). Sezóna měsíce `sezonaMesice(m)`: zima 11, 12, 1, 2; jaro/podzim 3, 4, 9, 10; léto 5–8. Když je vstup zadán, použije se pro zvolený měsíc (simulace, „co pomůže“, potřebné Wp, 3 dny bez slunce) spotřeba jeho sezóny a v `bilancePoMesicich` pro každý měsíc spotřeba jeho sezóny; `potrebaWpSezona` a `potrebaWpRok` počítají každý měsíc s jeho sezónou. Bez vstupu se nic nemění (WhDenne pro všechny měsíce).

## M. Soběstačnost provázaná se spotřebiči (Radek 29. 11. 2026: „k soběstačnosti mi chybí provázání se spotřebou“)

`spotrebaVybranych({ polozky: [{ WhSezony: { leto, jaroPodzim, zima }, zapnuto }] })` – nejvýš 50 položek, každá hodnota 0–50 000 Wh, `zapnuto` boolean; jinak NEPLATNY_VSTUP s polem (`polozky`, `polozky[i].zapnuto`, `polozky[i].WhSezony.<sezona>`). Výstup: `sezony[z]` = součet `WhSezony[z]` zapnutých položek; `poradi[z]` = indexy zapnutých položek seřazené podle `WhSezony[z]` sestupně, při shodě podle indexu.

Web: soběstačnost má režim „Podle spotřebičů“. Seznam převezme z kalkulačky spotřebičů (Wh/den každé položky ve třech sezónách včetně vaření a trvalých odběrů) nebo si ho uživatel složí z katalogu (příkon × hodiny přes `bilanceSpotrebicu`). Do `sobestacnost` jde `WhDennePoSezonach = sezony` a `WhDenne = sezony[sezonaMesice(mesic)]`. „Bez největšího žrouta“ = druhé volání `sobestacnost` s vypnutou první položkou `poradi` zvolené sezóny; rozdíl dní ukáže web.
Okrajové případy (nález testera 29. 11.): když je součet v některé sezóně menší než 1 Wh (nic zapnuto) nebo větší než 50 000 Wh, web `sobestacnost` nevolá s těmito hodnotami: při součtu pod 1 Wh ukáže „Zapněte aspoň jeden spotřebič“, nad 50 000 Wh výsledek odmítne jako neplatné zadání (hláška kontroly vstupu).

## N. Schéma ke kontrole (vlna 1, Radek 29. 11. 2026; nejčastější prosba na fórech „zkontrolujte mi schéma“)

`kontrolaZapojeni(vstup)` – vstup jako `navrhZapojeni` plus volitelné `pocetBaterii` (1 | 2; jiná hodnota = NEPLATNY_VSTUP s polem `pocetBaterii`). Nic nového nepočítá: zavolá `navrhZapojeni` a `navrhSchematu` a jejich výsledek roztřídí na položky `{ kod, druh, kabely?, hodnoty? }`, `druh` = blok / varovani / ok / info; seřazené v tomto pořadí (uvnitř druhu podle pořadí pravidel), `souhrn` = počty podle druhu. Chybný vstup vrací stejně jako `navrhZapojeni`. Výstup obsahuje i `zapojeni` a `kabely`.

| Kód | Druh | Kdy |
| --- | --- | --- |
| KABEL_BEZ_PRUREZU | blok | stejnosměrný kabel, pro který `navrhVodice` vrátil chybu (hlavní vedení, ani 120 mm²) |
| HLAVNI_POJISTKA_MIMO_RADU | blok | kabel s prvkem hlavní pojistka a `hlavniPojistkaA` = null; hodnoty `proud` |
| HLAVNI_POJISTKA | ok | kabel s prvkem hlavní pojistka a hodnotou; hodnoty `a`, `proud` |
| POJISTKA_CHYBI | blok | stejnosměrný kabel s `pojistkaU` „zadna“ bez prvku hlavní pojistka |
| POJISTKA_NA_SPATNE_STRANE | blok | kabel začíná v baterii, přípojnici, startovací baterii nebo skříňce a pojistka není „od“/„obe“, nebo končí v baterii, přípojnici či startovací baterii a pojistka není „do“/„obe“ (přívod skříňky jistí přípojnice) |
| POJISTKY_U_ZDROJE | ok | žádný z předchozích dvou nálezů; hodnoty `pocet` stejnosměrných kabelů |
| BOOSTER_OBE_STRANY | ok | kabel ze startovací baterie má pojistku na obou koncích |
| POJISTKA_NAD_KABEL | varovani | pojistka kabelu (po tabulce výrobce) > max. pojistka, kterou kabel snese, nebo výrobce předepisuje pojistku větší, než kabel snese (`navrhSVyrobcem.pojistkaNadKabel`, ve schématu `KabelSchematu.pojistkaNadKabel`; nález testera 29. 11.) |
| POJISTKY_V_MEZI | ok | žádná taková pojistka |
| HLAVNI_VYPINAC | ok / varovani | prvek vypínač na hlavním vedení je / chybí |
| BOCNIK | ok | prvek bočník na hlavním vedení |
| MINUSY | info | vždy |
| ODPOJOVAC_FV | ok | solární kabel s odpojovačem |
| REGULATOR_NAD_100A, MENIC_NAD_150A | varovani | hláška z `navrhZapojeni`; hodnoty `proud` |
| NAD_BMS | varovani | `nadBms`; hodnoty `odber`, `bms` |
| BMS_ZADEJTE | info | proud BMS nezadán; hodnoty `odber` |
| NAD_NABIJECI | varovani | `nadNabijeci`; hodnoty `nabijeni`, `max` |
| DVE_BATERIE | info | `pocetBaterii` = 2 |
| STRANA_230 | info | přípojka nebo zásuvky 230 V ve schématu |
| PREPINAC_230 | ok | kabel k zásuvkám 230 V s přepínačem |
| PODLE_VYROBCE | ok | kabely spotřebičů s tabulkou výrobce |
| MRAZ, PODKLAD | info | vždy |

`navrhZapojeni` nově vrací i `odberA` a `nabijeniA` (součty, ze kterých už počítal `nadBms`, `nadNabijeci` a hlavní proud). Web: sekce „Kontrola schématu“ pod schématem nahrazuje dřívější hlášky pod ním (regulátor, BMS, nabíjení, měnič, chyba kabelu); tlačítko „Vytisknout schéma ke kontrole“ přepne na blokové schéma a vytiskne ho s tabulkou vedení a kontrolním seznamem (A4, „Uložit jako PDF“). Kontrola našla, že vzorový projekt R1 (`/cs/schema-r1/`) měl pojistku kabelů regulátor → baterie a booster → baterie na straně regulátoru a boosteru; opraveno v `projekty/r1.json` (`pojistkaU` „do“, vstup boosteru „obe“). Zjednodušené zapojení bez `uplne` (jen testy, web ho nepoužívá) má pojistky u „od“, a kontrola ho proto správně blokuje.

## O. Společné vybavení vozu (Radek 29. 11. 2026: „zapojení zásadně rozšiř, víc spotřebičů, bojler, víc zásuvek, LEDky, lampičky, i víckrát několik USB zásuvek a světel, sestavu promítnout do soběstačnosti a zároveň padají průřezy, vše chytře provázat“)

Jeden seznam vybavení slouží průvodci zapojením, kalkulačce spotřebičů a soběstačnosti. `vybaveni({ napeti, polozky, ucinnostMenice?, sezona? })`:

**Položka:** `id` (neprázdný, jedinečný), `nazev`, `typ` (ikona a značka ve schématu, např. „svetla“, „usb“, „bojler“), `ks` celé 1–50, `prikonW` příkon jednoho kusu (12 V 0,1–3000 W, 230 V 0,1–5000 W), `na230V` boolean, `soucasneKs` celé 1–`ks` (kolik kusů běží naráz; výchozí `ks`), hodiny jako u `bilanceSpotrebicu` (`hodinDenne`, `hodinSezona`, `stridaProc`, `pouzitiDenne` × `minutNaPouziti`, `trvale`) – jsou na jeden kus; jen 12 V: `ubytekProc` 3 / 5 / 10 (výchozí 5), `okruh` (neprázdný řetězec; položky se stejným okruhem sdílí kabel a pojistku ve skříňce, bez něj má položka vlastní okruh s id = id položky), `bezOkruhu` boolean (odběr bez okruhu ve skříňce, např. měnič naprázdno nebo monitor baterie: jen spotřeba, `okruh` ve výsledku null), `vyrobce` (id z doporučení výrobců); jen 230 V: `velky` boolean (velký spotřebič, z velkých běží vždy jen jeden; výchozí false); `rezimy` (výchozí všechny čtyři). Seznam 0–60 položek. Jinak NEPLATNY_VSTUP s polem (`polozky`, `polozky[i].<pole>`); chyby hodin hlásí `bilanceSpotrebicu` se stejným indexem.

**Výstup:**
- `polozky[i]`: `WhSezony` = `bilanceSpotrebicu` (příkon jednoho kusu, 230 V přes účinnost měniče) × `ks`; `WhDenne` pro zvolenou sezónu (bez sezóny podle `hodinDenne`); `proudA` = `soucasneKs` × `prikonW` ÷ jmenovité napětí (230 V: ÷ účinnost měniče); `okruh` (id okruhu, u 230 V null).
- `sezony[z]` = součet `WhSezony[z]` všech položek, `WhDenne` = součet `WhDenne`.
- `okruhy` (jen 12 V, v pořadí prvního výskytu): `id`, `polozky` (id), `prikonW` = Σ `soucasneKs` × `prikonW`, `ubytekProc` = nejpřísnější (nejmenší) z položek, `typ` = společný typ položek, jinak „okruh“, `rezimy` = sjednocení v pořadí den, noc, jízda, kemp, `vyrobce` jen když okruh tvoří jediná položka s `ks` = 1 a výrobcem (tabulka výrobce platí pro jeden přístroj). Tvar odpovídá `SpotrebicZapojeni` (název doplní web).
- `menic230`: null bez položek 230 V; jinak `navrhMenice` (model „pořád + jeden velký“, `porad` = !`velky`, příkon = `soucasneKs` × `prikonW`), tedy `trvalyVykonW`, `spickaW`, `proudZBaterie`.

**Zapojení:** `navrhZapojeni` s `uplne: true` přijme nejvýš 16 okruhů (`MAX_OKRUHU_UPLNE`), bez `uplne` dál nejvýš 8. Web: krok 3 průvodce je výběr vybavení (kusy, příkon, 12 / 230 V, okruh); 12V okruhy jdou do `spotrebice`, výkon měniče předvyplní `menic230.trvalyVykonW` (uživatel ho může přepsat), průřez a pojistka každého okruhu ze schématu jako dosud. Tlačítko „Promítnout do soběstačnosti“ uloží seznam do cesty (`vybaveni` v sessionStorage) a soběstačnost v režimu „Podle spotřebičů“ ho převezme se stejnými kusy, příkony a hodinami; stejně funguje cesta zpět a kalkulačka spotřebičů.

## P. Nastavení nabíječů a BMS pro LiFePO4 (vlna 1, Radek 29. 11. 2026: „postup nastavení, komprese, podvody, co nepodcenit“; bez návodu na sestavení baterie z článků)

`nastaveniLifepo4({ napeti, kapacitaAh, typ, datasheet?, nabijece, alternatorPrimo, trvalyOdberA? })`. Vstupy: `napeti` 12 / 24, `kapacitaAh` 10–2000, `typ` „hotova“ / „clanky“, `alternatorPrimo` boolean, `nabijece` { `solarA`, `boosterA`, `nabijeckaA`, `menicNabijeckaA` } každý 0–1000 A, `trvalyOdberA` 0–2000; `datasheet` (vše volitelné): `absorpceV` a `floatV` 12–15,5 V × (1 nebo 2), `floatV` ≤ `absorpceV` (když datasheet uvádí jen float, pak ≤ výchozí absorpce 14,2 × k; nález testera 29. 11.), `datasheet` musí být objekt, `maxNabijeciA` a `trvalyProudA` 1–2000, `minTeplotaNabijeniC` −40 až 30. Rozsahy datasheetu jsou jen proti překlepu. Jinak NEPLATNY_VSTUP s polem.

Výpočet (k = 1 pro 12 V, 2 pro 24 V): `clanku` = 4k; `absorpceV` = datasheet, jinak 14,2 × k; `floatV` = datasheet, jinak min(13,5 × k, absorpce) (K-LFP-0001); `bulkV` = absorpce, `storageV` = float; `zdrojNapeti` „datasheet“, když je zadané aspoň jedno napětí; `absorpceHodin` 2 (K-LFP-0002); `kompenzaceMvC` 0 (K-LFP-0003); `minTeplotaNabijeniC` = datasheet, jinak 5 (K-LFP-0004); `nabijeciA` = součet nabíječů, `nabijeciC` = ÷ Ah; `chladnoMaxA` = 0,3 × Ah; `maxOdberA` = min(1 × Ah, datasheet `trvalyProudA`) (K-LFP-0010).

Položky (řazení blok, varování, ok, info; uvnitř v tomto pořadí): ALTERNATOR_PRIMO blok (K-LFP-0012); NAD_MEZ_CLANKU blok, když absorpce > 3,65 V × počet článků (K-LFP-0001; hodnoty `absorpce`, `mez`); TEPLOTA_POD_NULOU blok, když mez z datasheetu < 0 °C (K-LFP-0004); NABIJENI_NAD_DATASHEET varování (`nabijeni`, `max`); ODBER_NAD_BMS varování (`odber`, `bms`); ODBER_NAD_1C varování (`odber`, `max`); NAPETI_DATASHEET ok; BOOSTER_OK ok (booster > 0 a ne přímo); NAPETI_PRIKLAD info (bez datasheetu); NABIJENI_NAD_05C info (bez max. proudu z datasheetu a součet > 0,5C, `doporuceno`); vždy KOMPENZACE_VYPNOUT, MRAZ_BLOKOVAT (`teplota`), CHLADNO_PROUD (`teplota` 15, `max`), VYVAZENI (`hodin` 2, `hodinOd` 4, `hodinDo` 8, K-LFP-0005); ODSTAVENI (hotová, K-LFP-0006) nebo CLANKY_SKLAD a CLANKY_SEVRENI (články, K-LFP-0007 a 0008); vždy KAPACITA_MERIT (K-LFP-0009) a MOMENT (K-LFP-0011). `souhrn` = počty podle druhu.

Web `/cs/nastaveni-lifepo4/`: zadání (napětí, kapacita, hotová / z článků, nabíječe, hodnoty z datasheetu), výsledek „Co nastavit v každém nabíječi“ (absorpce = bulk, float = storage, doba absorpce, kompenzace 0, nízká teplota) a kontrolní seznam; pod tím příručka „LiFePO4: nastavení, komprese a podvody“ (karty K-LFP). Převezme z cesty napětí, kapacitu, solár a booster.

## Q. Hmotnost a nápravy (vlna 2, Radek 30. 11. 2026; `hmotnost.ts`)

`hmotnostANapravy({ tp, zaklad, polozky, minPredniProc? })`. Vstupy: `tp` { `maxKg` 1000–7500 (největší povolená hmotnost z TP), `maxPredniKg` a `maxZadniKg` 300–5000 (volitelné), `rozvorMm` 1800–5500 }; `zaklad` buď { `druh` „vazeni“, `predniKg`, `zadniKg` 200–5000 } (vůz zvážený po nápravách), nebo { `druh` „odhad“, `celkemKg` 500–7500 } (provozní hmotnost z TP); `polozky` nejvýš 100 × { `id`, `hmotnostKg` 0–3000, `ks` celé 1–50 (výchozí 1), `polohaMm` −1500 až rozvor + 3500 (vzdálenost těžiště od přední nápravy dozadu) }; `minPredniProc` 0–60 (nejmenší podíl přední nápravy podle výrobce vozu, volitelné). Jinak NEPLATNY_VSTUP s polem.

Výpočet: položka m = hmotnost × ks; zadní = m × poloha ÷ rozvor, přední = m − zadní (momentová rovnováha k přední nápravě; za zadní nápravou je přední záporná, `rozlozeniNaNapravy`). `celkemKg` = základ + součet položek; při vážení `predniKg` / `zadniKg` = vážení + podíly položek, rezervy = mez z TP − zatížení (null bez meze), `podilPredniProc` = přední ÷ celek × 100; při odhadu jsou nápravy null.

Kontroly (řazení blok, varování, ok, info): CELKEM_NAD blok (celek > `maxKg`; `celkem`, `max`, `nad`); PREDNI_NAD a ZADNI_NAD blok (`naprava`, `max`, `nad`); PREDNI_MALO varování (podíl < `minPredniProc`; `podil`, `min`); bez bloku V_MEZICH ok (vážení) nebo CELKEM_OK ok (odhad), `rezerva`; při odhadu ODHAD info (`ridic` 75 kg v provozní hmotnosti, K-HMOT) a NAPRAVY_NEZNAME info (TP má meze náprav); NAD_3500 info (`maxKg` nebo celek > 3 500 kg, skupina B, K-HMOT); ZA_NAPRAVOU info (položky s přední < 0; `pocet`, `odlehceni`). `souhrn` = počty podle druhu.

## R. Plánovač vody (vlna 2, Radek 30. 11. 2026: „čistá a odpadní voda“; `voda.ts`)

`planVody({ osoby, dni, pitiL, vareniL, nadobiL, mytiL, pitiZLahvi?, sprcha, wc, nadrze, cerpadlo? })`. Vstupy: `osoby` celé 1–12, `dni` celé 1–60; spotřeba na osobu a den `pitiL`, `vareniL`, `nadobiL`, `mytiL` 0–100 l; `pitiZLahvi` boolean; `sprcha` { `naOsobuDenne` 0–3, `minut` 0–30, `prutokLMin` 0–20 }; `wc` { `druh` „kazeta“ (pak `splachnutiL` 0–3 a `splachnutiNaOsobuDenne` 0–20) nebo „bezVody“ }; `nadrze` { `cistaL` 0–1000, `sedaL` 0–1000, `bojlerL` 0–100 }; `cerpadlo` { `prutokLMin` 1–40, `proudA` 0–30, `napeti` 12 / 24 }. Jinak NEPLATNY_VSTUP s polem.

Výpočet (celá posádka, za den): `rozpad` pití (0 z lahví), vaření, nádobí, mytí = osoby × l; sprcha = osoby × sprch × minut × průtok; WC = osoby × splachnutí × l. `cistaDenneL` = součet; `naOsobuDenneL` = (čistá + pití z lahví) ÷ osoby; `sedaDenneL` = nádobí + mytí + sprcha; `dniCista` = čistá ÷ za den, `dniSeda` = šedá ÷ za den (null při nule); `naCestuL` = za den × dni; `doliti` = počet dolití v průběhu po dnech; `hmotnostCistaKg` = (čistá + bojler) × 1 kg/l, `hmotnostSedaKg` = šedá × 1; čerpadlo `cerpadloMinDenne` = čistá za den ÷ průtok, `cerpadloWhDenne` = proud × napětí × minut ÷ 60.

Položky: POD_MINIMEM varování (`naOsobu` < 15 l, nouzové minimum 15–20 l, K-VODA-0010); BEZ_SEDE varování (šedá vzniká, nádrž 0 l), jinak SEDA_DRIV varování (šedá plná dřív než dojde čistá a ještě během cesty; `dniSeda`, `dniCista`); CISTA_DOCHAZI info (`dniCista` < dni; `doliti`) nebo VYSTACI ok; SPRCHA_VETSINA info (sprcha > 50 %, `podil`); CERPADLO_PRUTOK info (průtok výrobce je při 0 bar). Výchozí spotřeba se nevymýšlí: web začíná příkladem „upravte podle sebe“ a u polí ukazuje čísla z karet (domácnost 121 l a minimum 15–20 l K-VODA-0010, úsporná sprcha pod 9 l/min K-VODA-0011, drtič 1–2 l K-VODA-0012, šedá 10–15 l na osobu a den K-VODA-0013, čerpadla Shurflo K-VODA-0014). Výsledek čerpadla jde do soběstačnosti (řádek čerpadla ve vybavení), hmotnost vody do hmotnosti a náprav.

Doplněk Q (30. 11., požadavky designera): `zaklad` také { `druh` „vazeniPredniCelkem“, `predniKg` 200–5000, `celkemKg` 400–7500, zadní = celkem − přední ≥ 200 } (laik váží nejdřív přední kola, pak celý vůz); položka místo `hmotnostKg` může mít `litru` 0–1000 a `latka` „nafta“ (0,845 kg/l, horní mez K-HMOT-0005) nebo „voda“ (1 kg/l); obojí zároveň je chyba.

Doplněk R (30. 11.): `dnyPrubeh` po dnech { `den`, `cista` a `seda` (podíl objemu na konci dne), `doliti`, `vyliti` }: začíná se s plnou čistou a prázdnou šedou; na začátku dne se čistá dolije, když by na den nestačila, a šedá vylije, když by přetekla. `doliti` = počet dolití v tomto průběhu.

## S. Izolace a kondenzace (vlna 2, Radek 30. 11. 2026: „správná izolace a kondenzace z mnoha zdrojů“; `kondenzace.ts`)

`kondenzace({ vnitrniC, vlhkostProc, venkovniC, venkovniVlhkostProc?, skladba, smer, plech?, plochaM2? })`. Vstupy: `vnitrniC` −10 až 40, `vlhkostProc` 1–100, `venkovniC` −40 až 40, `venkovniVlhkostProc` 1–100 (výchozí 80 jako v klimatu K-IZOL-0018), `skladba` 1–10 vrstev zevnitř ven { `id`, `tloustkaMm` 0,01–500, `lambda` 0,01–400, `mu` 1–10⁷ nebo `sdM` 0–10⁵ (má přednost; jedno z nich povinné, nález testera 30. 11.) }, `smer` „stena“ / „strop“ / „podlaha“, `plech` (výchozí true), `plochaM2` 0–100.

Výpočet: Magnus Vaisala (A 6,116441 hPa, m 7,591386, Tn 240,7263 °C; K-IZOL-0001) pro tlak nasycené páry a rosný bod; Rsi 0,13 / 0,10 / 0,17 a Rse 0,04 (K-IZOL-0003); R = d ÷ λ, U = 1 ÷ (Rsi + ΣR + Rse) (K-IZOL-0011); s plechem se přidá vrstva bez odporu se sd 10⁵ m (rozhodnutí 30. 11.: plech páru nepropustí a tepelně neizoluje, rešerše číslo nenašla); teploty rozhraní z toku (θi − θe) ÷ RT; sd = μ · d (K-IZOL-0012). Glaser (K-IZOL-0017, δ0 = 2·10⁻¹⁰ kg/(m·s·Pa)): tlak páry je dolní konvexní obálka bodů (sd, p_nas) mezi vnitřním a venkovním tlakem páry; kondenzace na rozhraní, kde se mění sklon, množství = (přítok − odtok) v g/(m²·den); `kondenzatZaObdobiKgM2` = součet × 90 dní ÷ 1000. `hloubkaRosnehoBoduMm` = kde teplota klesne pod rosný bod (lineárně ve vrstvě), `zonaPodRosnymBodemMm` od ní po plech. `ztrataW` = U × plocha × (θi − θe).

Položky: POVRCH_ROSI blok (vnitřní povrch pod rosným bodem; `povrch`, `rosnyBod`); KONDENZACE_NAD_MERITKEM varování (za 90 dní nad 0,5 kg/m², měřítko z budov pro nenasákavé vrstvy, K-IZOL-0018; `g`, `zaObdobi`, `meritko`, `dni`, `hloubka`) a MALO_PAROZABRANY varování (`sd` na teplé straně roviny rosného bodu), jinak KONDENZACE_POD_MERITKEM info; BEZ_KONDENZACE ok bez bloku a varování; ROSNY_BOD_VE_STENE info (`hloubka`, `rosnyBod`, `sd`); vždy PROUDENI info (netěsnosti přenesou víc vlhkosti než difuze; Glaser je neřeší).

`vlhkostVozu({ osoby, spankuHodin, aktivnichHodin, vareniMinut, varicPlynKw, sprchaMinut, suseni, suseniHodin, vnitrniC, venkovniC, venkovniVlhkostProc, cilovaVlhkostProc, objemM3?, vetraniM3h? })`: produkce za den = osoby × (spánek × 40 + činnost × 90 g/h, K-IZOL-0005) + vaření 1 500 g/h (horní mez K-IZOL-0006) + spalování plynu příkon × hodin × 0,13 kg/kWh (horní mez K-IZOL-0009) + sprcha 2 600 g/h (K-IZOL-0007) + sušení 500 / 200 g/h (horní meze K-IZOL-0008); průměr g/h = ÷ 24; absolutní vlhkost A = 2,16679 · p ÷ T (K-IZOL-0002); potřebné větrání = g/h ÷ (A při cíli uvnitř − A venku) (bilance hmoty; null, když venku je vlhčeji); ztráta větráním = 0,34 × m³/h × (θi − θe) (K-IZOL-0010); se zadaným větráním ustálená vlhkost uvnitř. Položky: VETRANI_MALO varování / VETRANI_STACI ok, VENKU_VLHCEJI info, PLYN_SPALINY info (K-IZOL-0015), vždy BEZPECNOSTNI_VETRANI info (K-IZOL-0014). Hodnoty materiálů pro web jen z karet (K-FLEX ST, Isover Woodsil, korek, Kingspan TW55, ArmaPET, Isover Vario statické sd 11,04 m, hliníková zábrana sd 4 000 m); obklad zadává uživatel (překližka bez λ a μ v kartě).

Doplněk S (30. 11., revize zkušeného stavitele B2 a V6): `vlhkostVozu` vrací navíc `vetraniCo2M3h` = osoby × 25 m³/h (K-IZOL-0024, EN 16798-1 kat. II), `doporuceneVetraniM3h` = vyšší z `potrebneVetraniM3h` (jen vlhkost) a CO₂, `ztrataDoporucenymW` = 0,34 × doporučené × (θi − θe); se zadaným větráním pod CO₂ položka VETRANI_CO2_MALO varování (`vetrani`, `potreba`, `osoby`, `naOsobu`). `potrebneVetraniM3h`, VETRANI_MALO a VETRANI_STACI dál znamenají jen vlhkost (testy testera). `ztrataOken(jednoducheM2, dvojiteM2, ΔT)` = (5,2 × jednoduché + 2,8 × zdvojené) × ΔT (K-IZOL-0028, 0029; zdvojené okno vozu je jen orientační, bývá horší). `odporMezery(tloušťka, směr)` [m²·K/W] (K-IZOL-0027): pod 25 mm 0,15; svisle 0,18; nahoru 0,16; dolů 0,19 (25 mm) a 0,21 (od 50 mm); web vrstvu mezery zadá jako λ = d ÷ R a μ = 1. Obklad z překližky do výpočtu nevstupuje (K-IZOL-0025 nesedí, μ chybí): bez jeho odporu a sd je výpočet na bezpečné straně. PIR: λ 0,023 (do 80 mm), od 80 mm 0,022, μ 40 (dolní mez rozsahu 40–200, na bezpečné straně pro kondenzaci; K-IZOL-0026). Vláknitá izolace bez údaje μ (PET) se počítá s μ = 1 (nejpropustnější, na bezpečné straně).
