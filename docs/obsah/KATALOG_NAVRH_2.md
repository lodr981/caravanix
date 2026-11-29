# Návrh rozšíření katalogu spotřebičů, dávka 2

Rešeršér, 29. 11. 2026. Karty K-SPOTR-0040 až K-SPOTR-0052 (stav `navrh`). Tento soubor ani karty nemění `packages/data/src/spotrebice.json`, `index.ts` ani `docs/karty/PREHLED.md`; sloučení dělá hlavní vlákno.

Souběžně běží rešerše topení, čerpadel, střešního ventilátoru, sezónních hodin lednice a LiFePO4. Ty tu nejsou.

## Co je potřeba změnit v datech (pro hlavní vlákno)

1. **Nové pole `pohotovostW: number | null`** v `SpotrebicKatalogu`: odběr v pohotovosti nebo v úsporném režimu [W], je-li doložen, jinak `null`. U stávajících položek `null`.
2. **Nové skupiny** v `SkupinaSpotrebice`: `hygiena` (separační WC), `komfort` (CPAP, vyhřívání sedadla) a `staly-odber` (zařízení, která berou proud trvale: hlásič plynu, alarm, lokátor, měnič naprázdno, monitor baterie, regulátor v noci). Pokud nové skupiny nechcete, dejte `hygiena` → `voda`, `komfort` → `elektronika`, `staly-odber` → `elektronika`.
3. **Úprava `satelitni-internet`** (K-SPOTR-0006): aktuální list Starlink Standard uvádí 75–100 W, ne 50–75 W. Navrhuji `satelitni-internet` nechat jen pro Mini (rozsah 25–40 W) a Standard přidat zvlášť (K-SPOTR-0045).
4. **Naftový vařič** má dvě položky (provoz a start) stejně jako `topeni-nafta-beh` / `topeni-nafta-start`. Start bere 6–20 Wh na jedno zapálení, víc než hodina vaření.

## Navržené položky

Napájení: `12V`, `12/24V`, `230V`. Rozsah je `[min, max]`. Prázdné `hodinDenne` = `null` (zdroj dobu chodu neuvádí).

| id | skupina | nazev | napajeni | prikonW | rozsahW | spickaW | pohotovostW | hodinDenne | poznamka | karta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| varic-nafta-provoz | vareni | Naftový vařič (provoz) | 12V | 3,6 | [2,4, 10,2] | null | null | null | Ventilátor a palivové čerpadlo; teplo dává nafta. Větší dvouplotýnkové modely až asi 10 W. | K-SPOTR-0040 |
| varic-nafta-start | vareni | Naftový vařič (start, žhavení) | 12V | 96 | [96, 120] | null | null | null | 4–10 minut při každém zapálení, tedy asi 6–20 Wh na jedno vaření. | K-SPOTR-0040 |
| mixer-tycovy | vareni | Tyčový mixér | 230V | 650 | [250, 650] | null | null | null | Běží desítky sekund; rozhoduje hlavně o velikosti měniče. | K-SPOTR-0041 |
| wc-separacni-ventilator | hygiena | Separační (kompostovací) WC, ventilátor | 12V | 2,5 | [0,84, 2,5] | null | null | 24 | Ventilátor běží nepřetržitě, asi 20–60 Wh denně. | K-SPOTR-0042 |
| monitor-24 | elektronika | Monitor 24″ | 230V | 11,7 | [10,9, 15,8] | null | 0,3 | null | Bez nabíjení notebooku přes USB-C; s ním až 65 W (nabíjení počítejte u notebooku). | K-SPOTR-0043 |
| mini-pc | elektronika | Stolní mini PC | 230V | 65 | [4, 65] | null | null | null | Hodnota je maximum při plné zátěži; v klidu 4–7 W. Výkonné modely až 140 W. | K-SPOTR-0043 |
| router-lte | elektronika | Mobilní router LTE | 12/24V | 1,9 | [0,88, 5,54] | null | null | null | S datovým spojením a jedním zařízením v síti; při plném přenosu až 5,5 W. | K-SPOTR-0044 |
| router-5g | elektronika | Mobilní router 5G | 12/24V | 5,45 | [5,18, 16,21] | null | null | null | Už v klidu asi 5 W; při plném přenosu 5G až 16 W. | K-SPOTR-0044 |
| satelitni-internet (úprava) | elektronika | Satelitní internet (typ Starlink Mini) | 12/24V | 35 | [25, 40] | 60 | null | null | Průměr 25–40 W na 12–48 V DC; jmenovitý vstup 60 W. Při tání sněhu víc. | K-SPOTR-0045 |
| satelitni-internet-standard | elektronika | Satelitní internet (typ Starlink Standard) | 230V | 88 | [75, 100] | null | null | null | Průměr 75–100 W podle výrobce, přes měnič. Při tání sněhu víc. | K-SPOTR-0045 |
| sat-tv-automat | elektronika | Automatická satelitní TV anténa | 12V | 14,4 | [14,4, 36] | 144 | 0,36 | null | Při příjmu 1,2 A, při hledání satelitu 3 A (do 2 minut), náběh 12 A na 0,2 s. Televize zvlášť. | K-SPOTR-0046 |
| nabijeni-dronu | elektronika | Nabíjení baterie dronu (USB-C 30 W) | 12V | 30 | [20, 30] | null | null | null | Jedna baterie malého dronu asi 19 Wh, nabití asi 1 h. Přes USB-C PD přímo z 12 V. | K-SPOTR-0047 |
| nabijecka-naradi | elektronika | Nabíječka aku nářadí 18 V (4 A) | 230V | 72 | [72, 72] | null | null | null | Výstup 4 A × 18 V; příkon ze sítě o ztráty vyšší. Doložen jeden model. | K-SPOTR-0047 |
| cpap | komfort | CPAP bez zvlhčovače | 12V | 11,2 | [4,4, 19,9] | null | null | 8 | Přes DC/DC převodník výrobce; podle předepsaného tlaku. Asi 90 Wh za noc. | K-SPOTR-0049 |
| cpap-zvlhcovac | komfort | CPAP se zvlhčovačem a vyhřívanou hadicí | 12V | 45 | [20,8, 67,3] | 73 | null | 8 | Zvlhčovač a hadice zvýší spotřebu 3–5×, asi 360 Wh za noc. | K-SPOTR-0049 |
| vyhrivani-sedadla | komfort | Vyhřívání sedadla (1 sedadlo) | 12V | 70 | [10, 70] | null | null | null | Tři stupně 10–70 W na sedadlo; násobte počtem sedadel. Hlavně za jízdy. | K-SPOTR-0050 |
| hlasic-plynu | staly-odber | Hlásič plynu (LPG nebo CO) | 12/24V | 0,31 | [0,11, 0,31] | null | 0,31 | 24 | Bezpečnostní prvek, běží trvale; asi 7,5 Wh denně. | K-SPOTR-0048 |
| alarm | staly-odber | Alarm (zapnutý) | 12/24V | 0,13 | [0,13, 0,13] | null | 0,13 | 24 | Asi 3 Wh denně. Doložen jeden model. | K-SPOTR-0048 |
| gps-lokator | staly-odber | GPS lokátor | 12/24V | 0,25 | [0,19, 0,44] | null | 0,25 | 24 | Při odesílání zprávy krátce 0,44 W; asi 6 Wh denně. | K-SPOTR-0048 |
| menic-maly-naprazdno | staly-odber | Měnič do 1600 VA, zapnutý bez zátěže | 12V | 8 | [4,2, 12] | null | 1 | null | Celý den zapnutý asi 190 Wh. V úsporném režimu asi 1 W, malé zátěže pak nemusí poznat. | K-SPOTR-0051 |
| menic-velky-naprazdno | staly-odber | Měnič nebo měnič-nabíječka 2–3 kVA, zapnutý bez zátěže | 12V | 20 | [8, 20] | null | 8 | null | Celý den zapnutý asi 480 Wh. V úsporném režimu 1,5–8 W. | K-SPOTR-0051 |
| monitor-baterie | staly-odber | Monitor baterie (bočník) | 12V | 0,012 | [0,012, 0,012] | null | 0,012 | 24 | Zanedbatelné, pod 0,3 Wh denně. | K-SPOTR-0052 |
| mppt-noc | staly-odber | Solární regulátor bez slunce | 12V | 0,12 | [0,12, 0,23] | null | 0,12 | null | Jen v noci; asi 1–3 Wh denně. | K-SPOTR-0052 |

Doloženo: 21 nových položek a 1 úprava (`satelitni-internet`), všechny z otevřeného datasheetu, návodu nebo stránky výrobce s datem ověření 29. 11. 2026.

Kávovar na kapsle 230 V už v katalogu je (`kavovar-kapsle`, K-SPOTR-0004, 1150–1260 W). Nic nového.

**Neutralita.** U měniče, monitoru baterie, regulátoru, hlásiče plynu, alarmu, lokátoru, routerů, antény a vyhřívání sedadla je doložen jen jeden výrobce. Položky jsou pojmenované obecně; než půjdou ven, doporučuji ke každé doplnit druhého výrobce (zapsáno i v kartách).

## Inspirace: co mají ostatní

Prošel jsem čtyři seznamy spotřebičů. Hodnoty jsem nepřebíral, jen to, co v nich je.

| Seznam | Co obsahuje | Co v našem katalogu (i po tomto návrhu) chybí |
| --- | --- | --- |
| camperstyle.de, „Stromverbrauch und Stromsparen im Wohnmobil“ (tabulka ke stažení) | vnitřní osvětlení, nabíječka telefonu, nabíječka MacBooku, vodní čerpadlo, akumulátory fotoaparátu, **klidový odběr USB nabíječky**, rádio | nabíjení fotoaparátu, klidový odběr nabíječek, rádio |
| fourwheelcampers.com, „Power Consumption Estimates for Common Camper Devices“ | telefon, notebook, LED světla, střešní ventilátor, kompresorová lednice, čerpadlo, CPAP, ventilátor plynového topení, indukce a konvice, Starlink | nic (CPAP a Starlink Standard doplňuje tento návrh) |
| faroutride.com, „Van Electrical Calculator“ | řádky zátěž / W / h denně / Ah denně; zaškrtávátko „používám současně“ pro velikost měniče; sloupce léto a zima; předvyplnění základní 12V výbavou | nejde o položky, ale o funkce: **souběh pro dimenzování měniče** a **léto/zima** |
| promobil.de, „Heizdecken im Camper“ | 12V elektrické deky s výkonem od prodejců | elektrická deka 12 V (zatím bez datasheetu, viz níže) |

Poznatky pro kalkulačku (ne čísla): klidový odběr (camperstyle „Ruhestrom USB-Lader“) a souběh spotřebičů pro měnič (faroutride) mají ostatní běžně. Naše nová skupina `staly-odber` a pole `pohotovostW` to pokrývají.

## Co nejde doložit

- **Elektrický kávovar 12 V (Handpresso Auto, Auto Capsule).** Web výrobce je za ochranou proti robotům (Cloudflare), prodejci (Alza, Whole Latte Love) automatické čtení blokují. Výsledky hledání uvádějí 120 W (Capsule) a 140 W (Auto); neověřeno, nepoužívat.
- **Plynový vařič, elektrický odběr.** Nehledal jsem (rozpočet). Vařiče s piezo zapalováním nemají připojení na 12 V; elektronické zapalování jiskří jen po dobu stisku. Do katalogu nedávat, v textu stačí „z baterie prakticky nic“ (vysvětlující text, ne číslo do výpočtu).
- **Kazetové WC, splachovací pumpa.** Proud vlastní pumpy (verze s nádržkou na splachovací vodu, Thetford C220-S, C250-S) jsem v dokumentech výrobce nenašel; návod Dometic CT 4050 je za Cloudflare. Zjištění: verze napojené na vodu vozu (Thetford C223-CS) splachují **vozovým čerpadlem** („Required pressure remote pump at the toilet inlet min. 0.35 bar at 4.2 L/min“, montážní návod C223-CS, https://knowledge.tiffinmotorhomes.com/Technical_Support/Resource_Library/All_Component_Manuals/Water_Heaters%2F%2FPlumbing/Thetford/Thetford_C220/Thetford_C220_Toilet%3A_Installation_Guide, kap. Connecting the water hose), tedy odběr je už v položce `cerpadlo`. Splachování trvá sekundy, energie je zanedbatelná.
- **Odvlhčovač malý.** Stránky výrobců (Pro Breeze, Meaco) a návod Lakeland automatické čtení blokují; návod Midea MDDF-16DEN7 příkon v textu nemá. Výsledky hledání: Peltierův odvlhčovač asi 23–60 W, kompresorový 10 l asi 150–165 W; neověřeno.
- **Elektrická deka 12 V.** Datasheet výrobce jsem nenašel. Článek promobil.de uvádí hodnoty prodejců (BougeRV 48 W, Dinyoan 36 W); článek s výpisem prodejců není dobrý zdroj. Pro Car Heizmatte 12 V u Fritz Berger je podlahová topná fólie (150 × 50 cm, 160 W), jiný spotřebič.
- **Monitor na 12 V nebo přenosný USB-C monitor.** Nedoloženo; doložen jen monitor 230 V.
- **Satelitní anténa Oyster, Teleco.** Nedoloženo; jen Kathrein CAP 650.
- **CPAP AirSense 11 na 12 V.** Pro AirSense 11 jen síťové hodnoty (56,1 W typ., 73,2 W špička); 12V proudy jsou z návodu pro AirSense 10 a AirMini.
- **Separační WC Trelino, Air Head.** Nehledáno (rozpočet).
- **Nehledáno (volitelné nebo rozpočet):** autorádio a reproduktor, herní konzole, kamera do auta s parkovacím režimem, čerpadlo šedé vody, elektrický gril a pánev.

## Rozpočet

Asi 18 vyhledávání a asi 50 pokusů o stažení stránky (z toho asi 12 zablokovaných nebo s omezením počtu dotazů). Rozpočet stránek (~30) jsem překročil hlavně kvůli zablokovaným stránkám.
