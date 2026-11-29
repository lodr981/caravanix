# Rešerše: německé weby o stavbě dodávky a co si z nich vzít

Stav k 29. 11. 2026. Jde jen o rešerši a návrhy, nic se nestaví. Čísla z německých zdrojů tu nejsou jako fakta: zajímala mě témata a struktura, ne hodnoty. Německé předpisy (TÜV, G 607, „Mindestausstattung“) v Česku neplatí. U každého článku je proto potřeba dohledat české znění zákona nebo vyhlášky.

## Jak jsem hledal a co se nepovedlo

- **kamperbauen.de = camper-bauen.de.** Doména kamperbauen.de neexistuje (NXDOMAIN), stejně jako www.kamperbauen.de, kamper-bauen.de a kamperbauen.com. Radek potvrdil, že myslel **forum.camper-bauen.de** („Forum für Camper-Selbstausbauer“), kam přesměruje i camper-bauen.de. Podrobný rozbor fóra je v oddílu 6.
- **Clever Campen** (clever-campen.de) už jako samostatný web neexistuje, přesměruje na promobil.de/clever-campen/.
- **campingbusausbau.de** je doména na prodej.
- **Checklist TÜV NORD** ke schválení obytného vozu je PDF, které se dá získat jen přes formulář s kontaktními údaji. Formulář jsem nevyplňoval.
- **Ukázku knihy** z wohnmobil-selbstausbau.com (PDF, asi 7 MB) jsem nestahoval, obsah znám jen z webu.
- **Kalkulačku rosného bodu nebo topného výkonu pro dodávku jsem v němčině nenašel.** Existují jen stavební kalkulačky pro domy (Glaserova metoda) a obecné rady. To je mezera, kterou můžeme zaplnit.
- Spotřeba: asi 13 vyhledávání a 25 stažených stránek (curl a převod na text).

## 1. Zdroje a co umí

### camper-bauen.de (fórum, phpBB) – hlavní zdroj

**Struktura** (kategorie a podfóra; počty témat jsou zaokrouhlené, z listopadu 2026):

| Blok | Podfóra |
|---|---|
| O nás, pravidla, FAQ, poruchy | provozní věci, sraz **CBT – Camper-Bauen-Treffen** (8. ročník) |
| **Fast & Fertig** | **Ausbautagebuch** – deníky stavby (asi 530 témat, 32 000 příspěvků), **Ich hab's geschafft** – hotové vozy (asi 130) |
| **Schale & Kern** (vestavba) | Baterie a elektro (asi 1 940), Solár (asi 420), **Schémata** (asi 320), Topení a klima (asi 730), Plyn (asi 110), Kuchyň a sanita (asi 540), Čistá a odpadní voda (asi 470), **Plech a okna** (asi 890), **Izolace a obložení** (asi 630), Bydlení a spaní (asi 720), TV/SAT, Přídavné díly (nosiče kol, schůdky, markýzy, střešní nosiče, tažné), Příslušenství, Zvířata, Speciální vestavby (modulární, bezbariérové) |
| **Technika základního vozu** | motor, podvozek a brzdy, elektrika vozu (D+, CAN, alternátor), ostatní. Témata mají povinné **předpony podle typu vozu**, aby šlo hledat podle modelu. |
| **Helferlein** | vlastní dílna (koupené nářadí, nářadí vlastní výroby, materiály, kde koupit), **Werkzeugweitergabe** – „bydlím v PSČ xxx a půjčím nářadí“ |

**Co z toho plyne:**
- Elektro je i v Německu největší téma. **Karoserie a okna, topení, nábytek a izolace mají ale dohromady víc témat než celé elektro včetně soláru a schémat (asi 2 960 proti 2 680, viz oddíl 6).** Laik stavějící dodávku řeší elektro jen asi z třetiny.
- V podfóru Schémata se pořád opakuje stejný typ dotazu: „tady je moje schéma, zkontrolujte mi ho“. Ve vodě je to podobné: „plán zapojení vody, prosím o kontrolu“. **Lidé chtějí druhý pár očí na svůj návrh.**
- Deníky stavby se pojmenovávají podle vozu a rozměrové třídy (Ducato/Boxer/Jumper L2H2 až L5H3, Sprinter, Crafter, Daily, Transit, Doblo) a podle záměru („bez předchozích znalostí“, „low budget“, „celoroční se 24 V“, „pro 3 osoby“).

**Typické dotazy podle témat** (vlastními slovy, z názvů témat):
- **Izolace:** kaučuková pěna nepřestává zapáchat, plíseň za obložením, ovčí vlna a „difuzně otevřená“ skladba a kam s kondenzátem, lepení na zakřivené plochy, zda strhnout staré zbytky izolace, rozebíratelná podlaha, jak připevnit střešní nosič přes izolaci, akustické panely, sloupek D.
- **Topení a větrání:** 2, nebo 4 kW, spotřeba nafty při nule, kam s topením v Ducatu, vedení vzduchové hadice, hlučné sání, teplá voda z naftového topení (vodní okruh), podlahové topení na 12 V, kondenzát u topení, alternativy ke střešním ventilátorům, řízená výměna vzduchu, zda topení napájet ze startovací, nebo obytné baterie.
- **Voda:** odpadní nádrž uvnitř, nebo venku, hadice, nebo trubky, vypouštění rozvodů, výběr čerpadla, tlakový systém a vypínání čerpadla, filtry, dezinfekce, nádrž v podběhu, průchod podlahou, levná odpadní nádrž svépomocí.
- **Plyn:** požadavky na plynovou skříňku (odvětrání u dna, těsnost vůči obytnému prostoru), vaření na kartuši uvnitř, kam umístit detektor plynu, první revize, „smím si vůbec vestavět plynovou varnou desku“, hadice a spoje trubek, plynová nádrž pod podlahou, venkovní přípojka plynu.
- **Plech a okna:** demontáž obložení podběhů, řezání otvorů, nýtovací matice, těsnění.

**Nejlepší na tom:** deníky stavby řazené podle vozu, kontrola návrhů komunitou, půjčování nářadí podle PSČ a sraz. Fórum ale nemá žádné nástroje ani strukturovaného průvodce. Znalosti jsou rozptýlené ve vláknech.

### promobil.de – rubrika Selbstausbau

- **Rozcestník** s články a dvěma seriály: přestavba VW T6 a přestavba dodávky „Do-it-yourself-Camper díl 1–6“ (výběr vozu → hrubá stavba → elektřina a voda „nejdřív se počítá“ → kuchyň a koupelna → … → poslední doladění). K tomu seriál o Renault Master s cílem stavby pod pevný rozpočet, rozhovor s technikem TÜV, článek o schválení s „minimální výbavou“ a čtenářské vozy s rozpočtem.
- **Průvodce krok za krokem** (Bus zum Wohnmobil umbauen) má tohle pořadí:
  1. plánování (k čemu, kolik osob, zima ano či ne, kemp, nebo volně, z toho míra soběstačnosti),
  2. půdorys (obrys karoserie v měřítku, pozor na podběhy, časová i finanční rezerva, kde stavět, kdo pomůže, nářadí, případně 3D v SketchUpu),
  3. základní vůz (malý bus, nebo dodávka s výškou na stání; rez řešit před vestavbou),
  4. střecha (výklopná kvůli parkovacím domům, nebo vysoká kvůli zimě),
  5. okna (původní prosklení, nebo obytná dvojitá okna, předsazená, nebo rámová),
  6. střešní okna (do koupelny alespoň malé nebo houbový větrák, správný tmel, spoiler proti hluku),
  7. izolace (parozábrana u otevřených materiálů, pružná pěna na stěny, tuhá deska na podlahu),
  8. postel (oddělit sezení a spaní, matraci odvětrat zespodu proti plísni),
  9. nábytek (obrys páskou na podlahu, montážní lišty pod obložení, lehká překližka, nebo sendvičové desky, moduly),
  10. WC,
  11. sprcha (dva odtoky kvůli náklonu, spád odpadu),
  12. kuchyň (plyn, elektřina nebo powerstation, kompresorová lednice).
- **Nejlepší:** jasné pořadí, v každém kroku rozhodovací otázky a seriál s průběžnou bilancí, kolik co stálo a trvalo.
- **Pozor:** elektro v seriálu je zastaralé (olověná AGM a počítání s polovinou kapacity). Caravanix je v elektru dál a tohle převzít nechceme.

### TÜV NORD – průvodce přestavbou a kalkulačka zatížení

- **Stránka o přestavbě dodávky:** plánování, výběr vozu, postup (izolace → obložení → elektro → nábytek → kuchyň a voda), požadavky na schválení jako obytný vůz (sezení se stolem, spaní, vaření, úložný prostor, pásy, materiály, únikové cesty), přejímka technikem a **časté chyby**: slabé plánování, přetížení, špatná izolace s kondenzací a plísní, chybějící větrání a elektro jako příčina požáru. Na konci je **příklad stavby s „profilem použití“**: kdo jezdí, kam, v jakém počasí, co veze a jak kempuje. Z profilu pak vychází půdorys a technika.
- **Stránka o užitečné hmotnosti** obsahuje **online kalkulačku naložení**, kontrolní otázky (pohotovostní hmotnost z technického průkazu proti skutečnosti, těžké příslušenství, jestli vozit plnou nádrž vody, lehčí lahve, řidičské oprávnění) a radu zvážit vůz na zemědělské nebo stavební váze. Laicky tu vysvětluje i **zadní převis**: nosič kol vzadu přetěžuje zadní nápravu a odlehčuje přední. U předního náhonu pak hrozí ztráta trakce.
- Dál informace o revizi plynu a kontrolní seznam na technickou kontrolu.
- **Nejlepší:** profil použití jako výchozí zadání a hmotnost s nápravami vysvětlená bez vzorců. Checklist ke stažení je ale za formulářem, je to lákadlo na kontakty.

### Bergzeit Magazin – „Velký checklist přestavby“

Otázky před startem (kam jezdit, nový, nebo ojetý vůz, třída vozu, kolik osob, jaké nářadí a jaké místo na stavbu), hrubý odhad hodin práce, drahé nářadí si půjčit, vyjít se sousedy, když se staví na ulici, realistická očekávání. Hlavní rada je **sepsat si „Lastenheft“, tedy vlastní zadání**, dřív než se začne řezat. K tomu série čtyř videí.
**Nejlepší:** koncept jako seznam otázek, ze kterých vznikne zadání.

### PiNCAMP (ADAC) – izolace

Proč izolovat (teplo a chlad, vlhkost, hluk), co izolovat (stěny, strop, podlaha, kabina zvenku termokrytem), podlahu nelepit natvrdo kvůli kontrole rzi, **nezakrýt nucené větrání** (CO, plyn). Dál přehled materiálů (polystyren, skelná vata, kaučuková pěna, alubutyl spíš proti hluku, konopí a korek), **nákupní seznam materiálu pro vůz velikosti Sprinteru** a zimní doplňky (vnější termorohože na okna, zástěry, kryty mřížek lednice).
**Nejlepší:** nákupní seznam podle velikosti vozu.

### wohnmobil-selbstausbau.com – kniha a komunita kolem ní

Vše se točí kolem knihy pro samostavitele a vylepšovatele: **galerie vozů čtenářů** (každý vůz má číslovaný profil), **koučink stavby**, **bezplatné webináře s výrobci podle témat** (koncepce vozu od půdorysu po energii, které topení vybrat, nábytek z lehkých desek, okna, dveře a poklopy, filtrace vody, vaření a topení bez plynu na naftu, kabiny ze sendvičových panelů, palubní internet), projektová skupina a štítky Ausbautipp, Schraubertipp a Reisetipp. Je i anglická verze.
**Nejlepší:** témata webinářů přesně ukazují, co samostavitelé řeší (topení, lehký nábytek, otvory, voda). Galerie hotových vozů s parametry.

### Plan your Van (plan-your-van.com) – 3D plánovač

Plánovač v prohlížeči. Vyberete předpřipravený vůz a vkládáte do něj **skutečné produkty**, takže se **cena a hmotnost vestavby sčítají samy**. Umí víc variant plánu a funguje i na mobilu. Model je freemium: zdarma pár objektů, za víc objektů a variant se platí jednorázově.
**Nejlepší:** hmotnost a rozpočet vznikají jako vedlejší produkt plánování, uživatel je nemusí zvlášť počítat.

### AMUMOT (amumot.de)

Blog člověka, který 15 let žije v obytném voze a živí se autarkním elektrem. Píše o elektřině, nabíjení a skladování LiFePO4, mobilním soláru a generátorech, ale také o **lepení a těsnění (když zatéká)**, nájezdových klínech a internetu na cestě. Má e-shop. Pro nás je zajímavé hlavně téma údržby karoserie a těsnění.

### camperstyle.de

Spotřebitelský magazín. Rubrika Camper-Ausbau obsahuje hlavně reportáže a produkty (moduly, systémy polic, hotové vestavby) a článek o registraci jako obytný vůz. Strukturovaný průvodce nemá, hodnota pro nás je malá.

## 2. Matice témat

● = soustavně, ◐ = zmínka, prázdné = nic. Sloupec „Caravanix“ ukazuje dnešní stav.

| Téma | camper-bauen (fórum) | promobil | TÜV NORD | Bergzeit | PiNCAMP | w-selbstausbau | Caravanix |
|---|---|---|---|---|---|---|---|
| Koncept, zadání, profil použití | ◐ | ● | ● | ● |  | ● |  |
| Výběr vozu (stav, rez, třída L/H) | ● | ● | ● | ● |  | ● |  |
| Půdorys v měřítku | ◐ | ● |  |  |  | ● |  |
| Elektro 12/24 V, solár, booster | ● | ◐ (zastaralé) | ◐ |  |  | ● | **●** |
| Izolace, parozábrana, kondenzace | ● | ● | ◐ |  | ● |  |  |
| Okna, střešní okna, větrák, otvory | ● | ● | ◐ |  |  | ● |  |
| Podlaha, montážní lišty, obložení | ● | ● | ◐ |  | ◐ |  |  |
| Nábytek a jeho hmotnost | ● | ● | ◐ |  |  | ● |  |
| Voda: nádrže, čerpadlo, bojler, odpad | ● | ● | ◐ |  |  | ● | ◐ (řez dodávkou) |
| Zazimování vody | ● |  |  |  |  |  |  |
| Plyn a revize | ● | ◐ | ● |  |  |  |  |
| Topení: nafta, plyn, elektro | ● | ◐ |  |  |  | ● | ◐ (řez, klimatizace) |
| Větrání a CO | ● | ◐ | ● |  | ● |  |  |
| Střecha (výklopná, vysoká), nosiče | ● | ● |  |  |  |  |  |
| WC a sprcha | ● | ● |  |  |  |  |  |
| Legislativa a schválení | ◐ | ● | ● | ◐ |  | ◐ | ● (STK) |
| Hmotnost a nápravy | ◐ | ◐ | ● |  |  |  |  |
| Nářadí, dílna, místo na stavbu | ● | ◐ |  | ● |  |  |  |
| Rozpočet a čas | ◐ | ● | ◐ | ● |  |  |  |

## 3. Jak to strukturují

**Pořadí stavby.** Zdroje se v detailech liší (výklopnou střechu někdo dává úplně na začátek, izolaci jiný až po oknech). Shodují se na tomto postupu (moje syntéza):

0. **Zadání:** kdo, kam, kdy, kemp, nebo volně, kolik dní bez doplnění.
1. **Vůz:** stav a rez, rozměrová třída, rezerva užitečné hmotnosti.
2. **Půdorys v měřítku** a hned i **trasy rozvodů** (elektro, voda, topení, plyn).
3. **Karoserie:** ošetřit rez, udělat střechu a vyříznout otvory (okna, střešní okna, větrák, průchodky pro topení, výfuk, plyn a odpad).
4. **Izolace a parozábrana** (lepit celoplošně, nezakrýt větrací otvory).
5. **Podlaha.**
6. **Kabely a hadice do chrániček, dokud jsou stěny otevřené.** Fotit si trasy a nechat rezervu na délce.
7. **Montážní lišty a obložení.**
8. **Nábytek a postel.**
9. **Voda, topení a plyn:** zapojit.
10. **Elektro komponenty, první zapnutí.**
11. **Zkoušky:** těsnost vody, revize plynu, kontrola elektro.
12. **Vážení a schválení přestavby.**

Nejčastější chyby podle fór: zapomenout na kabely nebo průchodky před obložením, nerovně lepená izolace s kapsami vzduchu a plísní, přetížená zadní náprava a nábytek nezajištěný pro jízdu.

**Checklisty, které existují:** koncept (Bergzeit), naložení vozu (TÜV NORD), schválení (TÜV NORD jako PDF za formulářem, promobil článek), průběžná bilance nákladů a hodin (seriál promobil). **Nikdo nemá checklist typu „než zavřete stěnu“** ani osobní pořadí prací podle toho, co do vozu chcete.

**Plánovače a kalkulačky, které existují:** 3D plánovač s cenou a hmotností (Plan your Van), kalkulačka naložení (TÜV NORD), konfigurátory výrobců (mimo naši rešerši). Elektro plánovače jsou v předchozí rešerši. **Chybí:** rosný bod a kondenzace pro skladbu stěny dodávky, topný výkon, plánování vody, plynu a lahví, zatížení náprav podle polohy nákladu a zadání, ze kterého by se naplnily ostatní kalkulačky.

## 4. Co je na nich nejlepší (a stojí za převzetí jako princip)

1. **Profil použití jako začátek** (TÜV NORD, Bergzeit „Lastenheft“): všechno ostatní z něj vychází.
2. **Pevné pořadí kroků s rozhodovací otázkou** (promobil).
3. **Hmotnost a cena se počítají samy během plánování** (Plan your Van).
4. **Kontrola návrhu druhýma očima** (fórum, schémata elektro i vody).
5. **Vzorové a hotové vozy podle typu** (deníky stavby, galerie s parametry).
6. **Nákupní seznam podle velikosti vozu** (PiNCAMP, izolace).
7. **Hmotnost a nápravy vysvětlené obrázkem** (zadní převis, nosič kol, TÜV NORD).

## 5. Návrhy pro Caravanix

### (a) Nové příručky (15)

Mimo elektro:

| # | Název (pracovní) | O čem v jedné větě | Proč |
|---|---|---|---|
| 1 | **Od prázdné dodávky po STK: v jakém pořadí stavět** | Mapa celé stavby ve 12 krocích, ke každému kroku co musí být hotové, než se jde dál. | Každý zkoumaný zdroj má nějaké pořadí, my máme jen cestu k elektřině. Stane se z toho páteř webu. |
| 2 | **Izolace dodávky: co kam a proč** | Strop, stěny, žebra, podlaha a dveře: jaký typ materiálu kam, proč celoplošně lepit a kde nechat volno. | Druhé největší téma fóra, laik neví, kde začít. |
| 3 | **Proč mi kape ze stropu?** | Kondenzace a rosný bod bez vzorců: odkud se bere voda (dech, vaření, sušení, plynový vařič) a proč samotná izolace nestačí. | Mýtus „víc izolace, žádná kondenzace“. Na fóru se často řeší plíseň za obložením. |
| 4 | **Okna, střešní okna a větrák: kolik a kam** | Typy oken, umístění střešních oken a ventilátoru, tmely a těsnění, hluk za jízdy. | Plech a okna jsou na fóru druhý největší blok. |
| 5 | **Řežu díru do karoserie** | Jak naměřit, vyříznout, ošetřit hranu proti rzi a utěsnit, a co si rozmyslet předem (žebra, kabely, posuvné dveře). | Nejobávanější nevratný krok. |
| 6 | **Podlaha a obložení: od plechu po hotovou stěnu** | Montážní lišty, nýtovací matice, rozebíratelná podlaha a chráničky na kabely. | Krok, kde se nejčastěji zapomíná na rozvody. |
| 7 | **Kolik váží moje vestavba a vejde se do TP?** | Pohotovostní hmotnost proti skutečnosti, zatížení náprav, převis a nosič kol a proč vůz zvážit. | U TÜV patří přetížení mezi časté chyby a navazuje na kalkulačku hmotnosti. |
| 8 | **Voda v dodávce: kanystr, nebo nádrž s tlakem?** | Ponorné, nebo tlakové čerpadlo, hadice, nebo trubky, filtr, bojler a odpadní nádrž uvnitř, nebo pod podlahou. | Celá sekce fóra, přitom u nás dnes voda existuje jen jako vrstva v řezu dodávkou. |
| 9 | **Zazimování: aby voda nepraskla** | Vypouštění rozvodů, bojleru a čerpadla, odpadní nádrž v mrazu a co dělat při celoročním provozu. | Opakovaný dotaz, hodí se k článku o nabíjení LiFePO4 v zimě. |
| 10 | **Plyn v obytňáku: co smím sám a kdy revize** | Plynová skříňka, odvětrání, detektor, kartuše uvnitř a co předepisuje česká revize (dohledat ČR předpis). | Na fóru panuje zmatek v požadavcích. Přínos je v tom, že napíšeme jen to, co stojí v českém předpisu. |
| 11 | **Naftové topení: kolik kW a kam s ním** | Výkonová třída, umístění, výfuk, sání a hadice, spotřeba nafty a proud ze 12 V při startu. | Obří téma a přirozený most k elektru (odběr při startu topení, napájení z obytné baterie). |
| 12 | **Topení bez plynu: nafta, elektřina, nebo vodní okruh?** | Přehled systémů a kdy dává smysl který (víkendy, zima, kemp s 230 V, teplá voda). | Trend „bez plynu“ je vidět na fóru i ve webinářích. |
| 13 | **Větrání: proč střešní ventilátor nestačí sám** | Přívod i odvod, nucené větrání kvůli plynu a CO, detektory CO a plynu. | Chybějící větrání je u TÜV mezi častými chybami, navazuje na článek 3. |

V elektru (navazují na to, co už máme):

| # | Název (pracovní) | O čem v jedné větě | Proč |
|---|---|---|---|
| 14 | **Kabely dřív než obložení** | Trasy, chráničky, průchodky přes plech, rezerva na délce, oddělení 230 V a fotodokumentace. | V našich 27 příručkách chybí okamžik, kdy se kabely fyzicky pokládají, přitom na něm závisí krok 6 stavby. |
| 15 | **Než pošlete schéma ke kontrole** | Kontrolní seznam, na který se zeptá zkušený elektrikář (pojistky, průřezy, hlavní vypínač, kostra, nabíjení). | Opakované „zkontrolujte mi schéma“ na fóru. Navazuje na náš průvodce zapojením. |

Další kandidáti: postel a nábytek (lehce, pevně a zajištěně za jízdy), WC a sprcha v malé dodávce, internet na cestě z 12 V (router, satelitní anténa) a lepení a těsnění, když zatéká.

### (b) Softwarové doplňky (11)

Pořadí odpovídá doporučené prioritě. Sdílený **profil vozu** (bod c) by se vyplňoval jen jednou. Všechno je mimo rozsah první alfy, patří to do zásobníku. Každý koeficient, který vstupuje do výpočtu, potřebuje kartu se zdrojem: tepelná vodivost materiálů, produkce vodní páry, spotřeba paliva a měrné hmotnosti. Nejsnáz se ozdrojuje nástroj 2 (statika) a 5 (objemy), nejvíc karet potřebuje nástroj 3 a 4.

1. **Zadání stavby (profil použití)**
   - Vstup: počet osob, sezóna (léto, přechodné období, celoročně), styl (kemp s 230 V, stellplatz, volně), kolik dní bez doplnění, sportovní vybavení, zda vozit WC a sprchu.
   - Výstup: zadání na jedné stránce (doporučená třída vozu, úroveň izolace, topení ano či ne a jaký typ, objem vody, předvyplněné odkazy do kalkulaček spotřebičů, baterie a soláru) a seznam toho, co vynechat.
   - Proč: vstupní brána, která naplní ostatní nástroje.
2. **Hmotnost a nápravy**
   - Vstup: z TP pohotovostní hmotnost, největší povolená hmotnost a zatížení náprav. Dále rozvor, zadní převis, seznam položek s hmotností a polohou (kabina, mezi nápravami, za zadní nápravou, střecha, nosič vzadu), osoby, náplň vody a paliva v procentech.
   - Výstup: celková hmotnost a rezerva, zatížení přední a zadní nápravy (jednoduchá páková rovnováha), varování (překročená náprava, odlehčená přední náprava), tipy co přesunout nebo ubrat a výzva vůz zvážit.
   - Proč: fyzika je jednoduchá a spolehlivá, přitom v češtině nic takového neexistuje.
3. **Riziko kondenzace (rosný bod)**
   - Vstup: vnitřní teplota a vlhkost, nebo jen počet osob a zda se vaří a suší, venkovní teplota, skladba stěny (plech, typ izolace a tloušťka, parozábrana ano či ne, obklad).
   - Výstup: rosný bod vnitřního vzduchu, zjednodušený teplotní průběh stěnou, ve které vrstvě hrozí kondenzace, srozumitelné doporučení (větrat, parozábrana, lepit celoplošně) a odhad litrů vody, které posádka za noc vydýchá a vyvaří.
   - Proč: v němčině jsem takový nástroj nenašel.
4. **Topný výkon a spotřeba topení**
   - Vstup: vnější rozměry nebo profil vozu, úroveň izolace, plocha oken, venkovní a vnitřní teplota, větrání.
   - Výstup: odhad tepelné ztráty ve W, vhodná výkonová třída topení, spotřeba nafty nebo plynu za noc a odběr ventilátoru a čerpadla v Ah, který se přenese do kalkulačky spotřebičů.
   - Proč: odpovídá na dotaz „2, nebo 4 kW?“ a propojí topení s naším elektrem.
5. **Plánovač vody**
   - Vstup: osoby, dny bez doplnění, sprcha (ne, krátká, denně), vaření a mytí nádobí, WC na splachování ano či ne.
   - Výstup: potřebný objem čisté a odpadní vody, hmotnost plné nádrže (přenese se do nástroje 2), typ čerpadla a jeho denní odběr v Ah (přenese se do elektra) a upozornění na zimu.
6. **Plyn a lahve**
   - Vstup: spotřebiče na plyn (vařič, topení, bojler, absorpční lednice) a jejich doba provozu, dny, roční období.
   - Výstup: spotřeba plynu za den a za cestu, kolik lahví, upozornění na směs plynu v mrazu, hmotnost lahví (přenese se do nástroje 2) a odkaz na příručku o revizi. Žádná čísla z norem, jen spotřeba.
7. **Půdorys shora (2D, v měřítku)**
   - Vstup: výběr vozu (rozměrová třída a ložná plocha včetně podběhů a posuvných dveří), přetahování modulů (postel, kuchyň, skříň, WC, sedačka, nádrže, baterie, topení).
   - Výstup: náčrt v měřítku, volné průchody, součet hmotnosti s polohou (přenese se do nástroje 2), seznam položek a tisk obrysů pro „páskování“ na podlahu.
   - Proč: jednodušší než 3D, ale s hmotností jako u Plan your Van.
8. **Moje pořadí stavby (osobní checklist)**
   - Vstup: zaškrtnutí, co do vozu chcete (okna, střešní okno, výklopná střecha, naftové topení, tlaková voda, plyn, solár, 230 V).
   - Výstup: personalizovaný sled kroků s checklisty (hlavně „než zavřete stěnu“: chráničky, průchodky, lišty, fotky rozvodů), co objednat s předstihem a kdy co nechat zkontrolovat. Stav se ukládá v prohlížeči a odkazem.
9. **Rozpočet a čas**
   - Vstup: položky (automaticky z modulů a nákupních seznamů), cena, odhad hodin a rezerva, kterou zvolí uživatel.
   - Výstup: součet podle kategorií, hotovo a zbývá a export CSV. Může být součástí nástroje 8.
10. **Kontrola schématu (samokontrola před revizí)**
    - Vstup: schéma z našeho průvodce zapojením (nebo krátký dotazník, pokud ho uživatel nemá).
    - Výstup: seznam automatických kontrol a otázek (pojistka u každé baterie, pojistka proti průřezu, hlavní vypínač, společné mínus, nabíjení LiFePO4 v mrazu, oddělení 230 V) a export PDF nebo PNG „ke kontrole elektrikářem“.
    - Proč: nejtypičtější žádost na fóru a máme na to data.
11. **Izolace: nákupní a nářezový seznam**
    - Vstup: vůz nebo rozměry, okna a otvory, co izolovat (strop, stěny, podlaha, dveře), typ a tloušťka materiálu.
    - Výstup: plochy v m², počet rolí nebo desek, lepidlo, páska, hmotnost (přenese se do nástroje 2) a odhad ceny.

### (c) Co převzít do struktury webu

1. **„Cesta k elektrice“ → „Cesta stavby“.** Dvanáct fází podle kapitoly 3. Elektro zůstane jako jedna větev se svými šesti kroky. Každá fáze bude mít stejnou kostru: otázku, rozhodnutí, **checklist „než půjdete dál“**, kalkulačku, příručky a časté chyby. Stávající `cesta.json` už má model krok, otázka, příručky, stránky, takže stačí rozšířit.
2. **Brána „Než zavřete stěnu“.** Samostatná stránka a krok, na kterém se fyzicky potkává elektro, voda, topení i plyn. Tady se dělá nejvíc nevratných chyb.
3. **Profil vozu uložený jednou.** Model a třída L/H, rozměry, hodnoty z TP, napětí soustavy a zadání se sdílejí mezi kalkulačkami (hmotnost, izolace, voda, topení, elektro) stejně jako dnes funguje odkaz na výsledek.
4. **Řez dodávkou s dalšími vrstvami.** Dnes má elektro, vodu a topení. Doplnit izolaci, plyn, větrání a „hmotnost“ (barevně podle nápravy).
5. **Jeden nákupní seznam napříč moduly.** Elektro seznam rozšířit o izolaci, vodu, topení a plyn, s hmotností a cenou u každé položky.
6. **Vzorové stavby.** Tři až čtyři typové vozy (víkendová dodávka L2H2 na léto, celoroční L3H2, malá dodávka typu Doblo nebo Caddy, rodinný vůz) se zadáním, půdorysem, hmotností, rozpočtem a elektro sestavou. Stávající `priklady.json` je pro spotřebiče, šlo by ho rozšířit.
7. **Rozcestník podle vozu.** Fórum třídí podle modelu. Stránky typu „Ducato, Jumper, Boxer“, „Transit“, „Sprinter, Crafter“, „Trafic, Vivaro“ a „malé dodávky“ by odkazovaly na relevantní příručky a předvyplnily profil vozu.
8. **Hub „Co se kontroluje“.** Na stávající příručku o STK navázat revizi plynu, revizi 230 V, vážení a zkoušku těsnosti vody. Vždy jen podle českého předpisu, s odkazem na zdroj.
9. **Komunita zatím ne.** Fórum je drahé na moderaci. Místo něj „sdílet výsledek a schéma odkazem“ a později případně galerii hotových vozů s parametry, jak to dělá wohnmobil-selbstausbau.com.

**Co nepřebírat:** zastaralé elektro z promobil (AGM a počítání s polovinou kapacity), německé předpisy jako fakta (G 607, Mindestausstattung, daňové a pojistné výhody registrace), produktová doporučení a lead formuláře.

## 6. forum.camper-bauen.de podrobně

### Jak jsem hledal

Prošel jsem 16 stránek: úvod fóra, deset podfór seřazených podle počtu zobrazení (elektro, schémata, izolace, topení, voda, plyn, plech a okna, bydlení a spaní, kuchyň a sanita, deníky stavby), dvě vyhledávání v názvech témat a čtyři vlákna. Omezení:
- Nepřihlášený návštěvník nevidí externí odkazy, fórum je nahrazuje textem „odkaz pro hosty není vidět“. Názvy sdílených nástrojů proto často neznám.
- Zobrazení se sčítají od založení tématu, takže starší témata mají výhodu.
- Čísla níže jsou zaokrouhlená k 29. 11. 2026.

### Podfóra a počty

Celkem asi **9 940 témat a 162 000 příspěvků**.

| Blok | Podfórum | Témat | Příspěvků |
|---|---|---|---|
| Provoz | O nás / Pravidla / Otázky k fóru / Poruchy | 14 / 9 / 115 / 16 | 97 / 10 / 1 141 / 203 |
| Hotové a rozestavěné | **Deníky stavby** / Hotové vozy | 529 / 130 | **32 130** / 1 961 |
| Elektro | **Baterie a elektro** / Solár a energie / **Schémata** | **1 943** / 419 / 322 | **27 418** / 6 201 / 5 373 |
| Vestavba | Topení a klima | 726 | 10 614 |
| | Plyn | 112 | 1 702 |
| | Kuchyň a sanita | 541 | 8 615 |
| | Čistá a odpadní voda | 466 | 6 229 |
| | **Plech a okna** | 886 | 10 538 |
| | Izolace a obložení | 626 | 8 840 |
| | Bydlení a spaní (nábytek, sedadla, postel) | 719 | 8 338 |
| | TV, SAT, audio / Přídavné díly / Příslušenství / Zvířata / Speciální vestavby | 218 / 394 / 165 / 8 / 29 | 3 382 / 4 772 / 2 437 / 118 / 402 |
| Základní vůz | Motor / Podvozek a brzdy / Elektrika vozu / Ostatní | 207 / 231 / 338 / 599 | 3 378 / 3 991 / 4 309 / 7 430 |
| Dílna | Vlastní dílna / Půjčím nářadí | 166 / 12 | 2 315 / 12 |

Souhrnně podle skupin:

| Skupina | Témat | Příspěvků |
|---|---|---|
| Elektro (baterie, solár, schémata) | 2 680 | 39 000 |
| Vestavba mimo elektro (topení, plyn, kuchyň, voda, plech, izolace, nábytek) | 4 080 | 54 900 |
| Deníky a hotové vozy | 660 | 34 100 |
| Základní vůz | 1 380 | 19 100 |

### Připnutá témata, FAQ, wiki, deníky

- **Fórum nemá wiki ani připnuté návody nebo FAQ ke stavbě.** Jediné globálně připnuté téma je pozvánka na sraz CBT, která je v každém podfóru a má asi 230 000 zobrazení. Odkaz „FAQ“ v menu vede na nápovědu k ovládání phpBB a podfórum „Otázky a odpovědi“ se týká provozu fóra. V kuchyni je připnuté upozornění na svolávací akci plynových varných desek.
- Znalosti tedy žijí v **dlouhých vláknech** (100 až 540 odpovědí) a v **denících stavby**. Nováček se k nim dostane jen vyhledáváním, žádné rozcestníky ani shrnutí nejsou.
- **„Bauberichte“ jsou podfóra Deníky stavby a Hotové vozy.** Nejčtenější deníky mají 100 000 až 500 000 zobrazení a 200 až 700 odpovědí. Název má vždy stejnou podobu: vůz, rozměrová třída a účel (s motorkou, závodní transportér, pro 3 osoby, s garáží vzadu, celoroční). Nejčtenější jsou dlouhé Ducato, Jumper a Boxer (L4 a L5), Crafter, Transit, Master a Vario s nástavbou.

### Nejčtenější témata podle podfóra

Názvy jsou parafrázované, v závorce zaokrouhlený počet zobrazení.

**Baterie a elektro**
- zkušenosti s jednou značkou kombinovaných zařízení (120 tis.)
- **ochrana zásuvek 230 V v dodávce** (96 tis.) a **proudový chránič s jističem** (93 tis.)
- vlastní řídicí systém vozu (58 tis.), vlastní článkový modul LiFePO4 (54 tis.)
- **USB-C nabíjení s výkonem 65 W a víc z 12 V** (54 tis.)
- **kombinovaný nabíječ s měničem: který** (47 tis.), značka měniče (43 tis.)
- **páčkové svorky ano, či ne** (41 tis.), lithium z alternátoru (39 tis.), BMS pro velký článek
- schéma s indukční deskou (36 tis.), **„kolik elektřiny potřebuju“** (35 tis.)
- **jak je to zákonně s LiFePO4 ve vozidle** (30 tis.)
- chytré řízení a Raspberry Pi, chyby bočníku (shuntu) a nabíjení
- **proč dát elektro dozadu, a ne pod sedadla** (26 tis.)
- **přechodový odpor na pojistce a odpojovači** (25 tis.)

**Schémata**
- všech dvacet nejčtenějších témat je typu „moje elektroplánování“ nebo „zkontrolujte mi schéma“ (17 až 58 tis. každé)
- k tomu 24V soustava, obytňák bez plynu na 24 V, vaření a ohřev vody bez plynu, schéma nakreslené pomocí AI a jednoduchá 12V soustava bez měniče

**Izolace a obložení**
- čím nahradit sprejové lepidlo (80 tis.), obložení stěn (78 tis.), filcové rouno (78 tis.)
- PVC podlahu lepit, nebo volně (52 tis.), lehké desky na obložení (45 tis.)
- **studené nohy v dodávce** (40 tis.)
- **„izoluje někdo NE celoplošně?“** (40 tis.)
- **podlaha z XPS: parozábrana ano, či ne** (39 tis.)
- skladba podlahy s izolací a topením (39 tis.), obecné otázky k izolaci (36 tis.)
- izolace žeber a vzduchové kapsy s vlhkostí (22 tis.), samolepicí pěna se odlepuje
- vyvýšená podlaha s nádržemi, přechod podlahy na stěnu u otvorů

**Topení a klima**
- **levné čínské naftové topení: dá se mu věřit?** (540 odpovědí, 230 tis., nejčtenější technické téma fóra)
- naftové vodní topení (122 tis.), jak ztišit teplovzdušné topení (72 tis.), levná klimatizace (66 tis.)
- **kam s topením a výdechy** (56 tis.), přívod nafty, pískání, topení pod podlahou
- bojler ohřívaný chladicí kapalinou motoru (35 tis.), teplá voda bez plynu (35 tis.)
- **detektor CO u naftového topení** (34 tis.), střešní klimatizace na 12 V
- **odběr proudu topení, když jen větrá** (23 tis.)

**Čistá a odpadní voda**
- **filtry a úprava vody: má to smysl?** (313 odpovědí, 117 tis.)
- netěsný bojler (86 tis.), odpadní nádrž pro konkrétní vůz (58 tis.), průtokový ohřívač (44 tis.)
- nádrže pod podlahu (37 tis.), jak mít čistou vodu, ohřev vody v nádrži
- **měření hladiny** (kamera, kapacitní, ultrazvuk, tlak), musí mít nádrž vypouštění
- tlakové čerpadlo samo dočerpává, koncept vody, **pořadí montáže vody**
- **jaký průtok čerpadla v l/min** a jaký průměr hadic

**Plyn**
- plynová nádrž pod podlahu (75 tis.), **odvětrání plynové skříňky** (67 tis.), **jakou lahev koupit** (63 tis.)
- **jak najít malou netěsnost** (58 tis.), lahev, nebo nádrž (56 tis.), vnitřek skříňky (43 tis.)
- **„smím vůbec vestavět plynovou desku?“** (33 tis.), první revize (26 tis.)
- zmatek kolem toho, zda se povinná revize zrušila (25 tis.)
- kartušový vařič, plynová zásuvka uvnitř

**Plech a okna**
- jedna značka oken (366 odpovědí, 150 tis.), **přehled bočních oken** (115 tis.)
- **„co znamená vymontovat přepážku“** (115 tis.), **netěsný střešní poklop** (62 tis.), porovnání oken (52 tis.)
- **kontaktní koroze a nýtovací matice** (39 tis.), strukturovaný lak (38 tis.)
- hlučný střešní ventilátor a přívod vzduchu (38 tis.), střešní okno s nuceným větráním ano, či ne (35 tis.)
- plech se po montáži okna zvlnil (31 tis.), **první kroky montáže okna** (26 tis.)
- rez v prahu

**Bydlení a spaní**
- **protokoly zkoušek sedačkových konzolí s pásy** (38 tis.), **požadavky z letáku TÜV** (37 tis.)
- spoje nábytku (lamely, nebo šikmé šrouby) (33 tis.), návod na lehkou překližku (29 tis.)
- skryté zámky dvířek, lavice na konzoli, **nosná konstrukce ze dřeva, nebo z hliníku** (28 tis.)
- lepení lišt na plech, kolejnice pro sedadla, otočné sedadlo, postel napříč, matrace

**Kuchyň a sanita**
- připnuté upozornění na svolávací akci plynových desek
- **kompresorová lednice přestavěná na 12 V** (312 odpovědí, 119 tis.), **indukční desky** (92 tis.)
- **elektrická varná deska kvůli registraci** (89 tis.), náhrada lihového vařiče (74 tis.), 90l lednice (52 tis.)
- separační toaleta bez odvětrání ven (49 tis.), **„který vařič ještě smím používat“** (44 tis.)
- toalety, sprchové dveře, myčka, vodotěsná koupelna
- **indukce, která na měniči nepulzuje** (30 tis.), **spotřeba indukce v pohotovosti** (26 tis.)

### Jaké nástroje a tabulky lidé sdílejí

- **Elektro konfigurátory od uživatelů.** Jeden programátor nabídl zdarma a jako open source interaktivní nástroj: schéma táhnutím myší, průřezy a pojistky, výdrž bez přípojky a kontrolu soláru. Jiný uživatel doporučil web, který generuje schémata. **Reakce komunity jsou pro nás důležité:**
  1. Zkušený člen upozornil, že nástroj počítá průřez **jen z úbytku napětí a ignoruje proudovou zatížitelnost**. U krátkého silného vedení pak vyjde nebezpečně tenký kabel, u dlouhého slabého zbytečně tlustý. Podle dalšího člena to tak dělá většina kalkulaček.
  2. Druhá reakce je nedůvěra: „každé dva týdny nový portál vygenerovaný AI“ a „další lovec kliků na e-shop“.
- **Učebnice:** odkazuje se na Victron Wiring Unlimited jako na základy zapojení.
- **Hmotnost v Excelu:** zkušení stavitelé váží každý díl, sčítají ho v tabulce a výsledek porovnají s vážením celého vozu na veřejné váze. Hmotnost izolace se počítá ručně jako plocha krát hmotnost na m². Opakují se i dotazy na **hmotnost konkrétních dílů**: originální sedadla, dvojsedadlo, sedadlo s kolejnicí, desky a dřeviny, hliník proti dřevu proti oceli, a obecně „jak stavět nábytek lehce“.
- **Plán údržby** v tabulce XLS (dotaz, zda ho někdo má).
- **Komunitní sbírky:** přehled bočních oken, přehled sprchových dveří a seznam aplikací.
- **Vlákna s fotonávodem pro konkrétní vůz** se značkou [Tip], například montáž naftového topení a přívod nafty v Ducatu X290.
- **Schémata a plány vody jako obrázky ke kontrole.** Je to nejčastější forma „sdíleného nástroje“.

### Na co se ptají začátečníci

Z vyhledávání v názvech („začátečník“, „nováček“, „laik“, „pořadí“, „bez znalostí“):
- **Pořadí prací** je nejčastější otázka:
  - pořadí vestaveb,
  - pořadí izolace, nosných lišt a obložení,
  - pořadí obložení a nábytku,
  - skladba podlahy,
  - pořadí montáže vody.

  Zkušení odpovídají v principu stejně (vlastními slovy): nejdřív všechno, co prochází karoserií a později nebude přístupné (odpad, topení, kabely, okna). Pak to, co určuje další vestavbu (úchyty na žebrech, lišty). Teprve potom nábytek. **Raději šroubovat než lepit**, protože se skoro jistě bude něco předělávat nebo opravovat.
- **Základní řemeslo:**
  - jak přišroubovat podlahovou desku,
  - **jak velké rozpětí unese jednoduchá postel**,
  - ošetření rzi pro začátečníky,
  - mínus na karoserii.
- **Rozcestí pro začátečníky:** „elektro pro začátečníky“, „topení pro začátečníky“, „nováček: jaký měnič a booster“, „nováček dělá vodu“, „začátečník potřebuje pomoc s plánem“, „T5 bez předchozích znalostí“.
- **Předpisy:**
  - co požaduje technik,
  - sedačky a pásy,
  - smím plynovou desku,
  - elektrická deska kvůli registraci,
  - LiFePO4 a zákon,
  - revize plynu.

### Co z toho pro Caravanix

**Příručky.** Jde o doplnění a upřesnění oddílu 5a, s prioritou podle zobrazení.

| Název (pracovní) | Jedna věta | Proč |
|---|---|---|
| **Spoje, svorky a lisování** | Kabelová oka, páčkové svorky, šroubové spoje a proč se hřeje spoj u pojistky nebo odpojovače. | Dvě témata se 25 a 41 tis. zobrazení, v našich 27 příručkách chybí. |
| **Kombinovaný nabíječ s měničem: kdy dává smysl** | Rozdíl proti samostatnému měniči a nabíječce, přepínání na přípojku, klidový odběr. | 47 tis. zobrazení, u nás jen okrajově. |
| **Notebook z 12 V přes USB-C** | Jak nabíjet notebook bez měniče a na co si dát pozor u zásuvek s vysokým výkonem. | 54 tis. zobrazení. Jednoduché téma s velkým dopadem na spotřebu. |
| **Kam s elektrikou: pod sedadla, nebo dozadu?** | Umístění baterie a rozvaděče a jeho vliv na délky kabelů, průřez, hmotnost a přístup. | 26 tis. zobrazení a navazuje na kalkulačku průřezu. |
| **LiFePO4 ve voze a předpisy** | Co o lithiových bateriích ve vozidle říká česká legislativa a co je jen mýtus (jen to, co stojí v předpisu). | 30 tis. zobrazení. Rozšíření lekce o STK. |
| **Levné naftové topení: na co si dát pozor** | Montáž, výfuk a sání, přívod nafty, detektor CO, hluk a odběr proudu. | Nejčtenější technické téma fóra (230 tis.). Rozšiřuje návrh 11 z oddílu 5a. |
| **Teplá voda a vaření bez plynu** | Bojler z chladicí kapaliny, elektrický ohřev, naftový vodní okruh, indukce na měniči a spotřeba v pohotovosti. | Spojuje 4 silná témata. Navazuje na lekci o indukci. |
| **Filtr na vodu: ano, či ne?** | Co filtr umí a neumí, dezinfekce nádrže, „sterilní“ omyly. | 117 tis. zobrazení a 313 odpovědí, nejdelší spor ve vodě. |
| **Studené nohy: podlaha a izolace** | Skladba podlahy, parozábrana pod tuhou izolací, topení v podlaze. | 40 tis. zobrazení. Konkrétní a laicky srozumitelný případ izolace. |
| **Přepážka, sedadla a pásy** | Co znamená vymontovat přepážku nebo přidat sedadla a proč na tom záleží při STK (podle českého předpisu). | 115 a 38 tis. zobrazení, laik to nečeká. |

Návrh 1 z oddílu 5a („pořadí stavby“) upřesnit pravidlem z fóra: **nejdřív průchody karoserií a skryté rozvody, potom úchyty, potom nábytek. Šroubovat, ne lepit.**

**Softwarové doplňky.** Upřesňují oddíl 5b.

1. **„Připravit schéma ke kontrole“** (5b, nástroj 10) posunout na začátek priorit.
   - Vstup: schéma z průvodce zapojením.
   - Výstup: obrázek nebo PDF s očíslovanými kabely a pojistkami, tabulka vedení (proud, délka, průřez, pojistka, úbytek, zatížitelnost) a automatický seznam kontrol.
   - Proč: je to přesně to, co lidé na fóru ručně kreslí a posílají.
2. **Dvě kritéria průřezu vedle sebe.** Výsledek kalkulačky průřezu ukáže zvlášť „podle zatížitelnosti“ a „podle úbytku napětí“ a vysvětlí, které rozhodlo. Výpočet se nemění, jde jen o způsob zobrazení. Odpovídá to na hlavní výtku komunity k ostatním kalkulačkám a je to naše odlišení.
3. **Tabulka hmotností dílů** (rozšíření 5b, nástroj 2).
   - Vstup: položky z katalogu ověřených hmotností (desky a izolace na m², sedadla a konzole, nádrže, baterie) nebo vlastní zvážené.
   - Výstup: součet, rozložení na nápravy a **porovnání se skutečným vážením** („kalkulace X, váha Y, rozdíl Z“).
   - Hmotnosti katalogu potřebují karty a zdroje (datasheet nebo vlastní vážení).
4. **Rozpětí desky** (postel, police, stůl).
   - Vstup: materiál a tloušťka desky nebo lamel, rozpětí a zatížení (osoby, matrace).
   - Výstup: průhyb a výsledek OK, varování, nebo blok.
   - Proč: přímý dotaz začátečníků. Mechanika je deterministická, potřebuje ale karty s moduly pružnosti materiálů.
5. **Spotřebiče topení a vody v katalogu.** Doplnit naftové topení (start, provoz, větrání), tlakové čerpadlo, ventilátor, ohřev vody a indukci v pohotovosti s ověřenými datasheety. Kalkulačka spotřebičů pak odpoví na „kolik bere topení v noci“ a „kolik bere indukce v pohotovosti“.
6. **Plánovač vody** (5b, nástroj 5) doplnit o výběr čerpadla (průtok v l/min proti počtu odběrných míst) a průměr hadic a o „pořadí montáže vody“ jako checklist.
7. **Osobní pořadí stavby** (5b, nástroj 8) postavit na pravidle přístupnosti. Každý krok bude označený „po zavření nepřístupné“, nebo „přístupné“. Kroky „nepřístupné“ dostanou kontrolu před zavřením stěny: fotky, zkouška těsnosti, test vedení.
8. **Plán údržby** (nový, nízká priorita).
   - Vstup: co ve voze je (baterie, topení, voda, plyn, těsnění oken a poklopů).
   - Výstup: kalendář kontrol (zazimování, kontrola spojů, revize, přetěsnění) se stavem v URL a exportem do kalendáře.

**Důvěra jako konkurenční výhoda.** Komunita je vůči novým „portálům“ podezíravá: AI generované stránky, lov kliků, kalkulačky s chybou v průřezu. Caravanix by to měl na každé kalkulačce otočit ve svůj prospěch. Pomůže ukázat, jak se počítá, odkud jsou čísla (karty) a že tu nejsou provize. To je v souladu se zásadami projektu.

**Komunita.** Fórum ukazuje, že hodnotu nesou deníky stavby podle vozu a kontrola návrhů. Pro alfu z toho plyne jen sdílení výsledku odkazem a export „ke kontrole“. Galerie vozů a vlastní diskuse patří do zásobníku.

Zdroje oddílu 6: forum.camper-bauen.de – úvod; podfóra f=21, 109, 16, 19, 20, 22, 15, 17, 18 a 12 řazená podle zobrazení; dvě vyhledávání v názvech témat; vlákna t=13211 (elektro konfigurátor), 13788 (web generující schémata), 12718 (hmotnost izolace a obložení) a 9248 (pořadí vestaveb).

## Zdroje (navštívené)

- forum.camper-bauen.de: úvod a podfóra Schémata, Izolace a obložení, Deníky stavby, Topení a klima, Čistá a odpadní voda, Plyn
- promobil.de: /selbstausbau-wohnmobil/, /werkstatt/ratgeber-campingbus-selbstausbau-schritte-grundlagen-camping/, /werkstatt/selbstausbau-campingbus-autarkie-wasser-strom/
- tuev-nord.de: wohnmobil-ratgeber/kastenwagen-ausbau, wohnmobil-ratgeber/zuladung-wohnmobil/, camper-ausbau/checkliste-voraussetzungen-fuer-die-wohnmobil-zulassung/
- bergzeit.de/magazin/camper-ausbau-checkliste/
- pincamp.de/magazin/ratgeber/wohnmobil-camper-van/daemmung-isolierung-materialien
- wohnmobil-selbstausbau.com (úvod, Blick ins Buch)
- plan-your-van.com
- amumot.de (úvod, ratgeber)
- camperstyle.de/camper-ausbau/
- Z vyhledávání jen pro orientaci (nestahováno): přehledy revize plynu G 607 (promobil, TÜV NORD, camperstyle), autozeitung, hornbach a toom (izolace), EnBW (pořadí stavby)
