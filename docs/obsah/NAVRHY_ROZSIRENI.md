# Návrhy: co doplnit ke stavbě (články a softwarové doplňky)

Souhrn tří rešerší z 29. 11. 2026 (Radek: „projdi kamperbauen.de, stavbakaravanu.cz, důvěryhodné stavitele, LiFePO4 postupy, izolace, nejlepší čerpadla… o čem by šly články a doplnit web, zatím dej návrhy a SW doplňky“). Podklady: `RESERSE_KAMPERBAUEN.md` (camper-bauen.de a 8 německých zdrojů), `RESERSE_CZ_STAVBA.md` (stavbakaravanu.cz, česká scéna, dílny), `RESERSE_POSTUPY.md` (LiFePO4, izolace, voda, topení, hmotnost se zdroji). Nic z toho zatím není postavené.

## Co jsme zjistili (v kostce)

- **kamperbauen.de = camper-bauen.de**, největší německé fórum samostavitelů (asi 9 900 témat). Elektro je jeho největší podfórum, ale stavba mimo elektro (karoserie a okna, topení, nábytek, izolace) má dohromady víc. Wiki ani návody nemá – znalosti jsou ve vláknech a denících stavby.
- **Nejčastější prosba na fóru je „zkontrolujte mi schéma“** (všech 20 nejčtenějších témat v podfóru Schémata). Komunita nedůvěřuje „AI portálům“ a kalkulačkám, které počítají průřez jen z úbytku napětí.
- **stavbakaravanu.cz je e-shop** pro vestavbáře (dobrý sortiment, malý blog, bez fóra, bez legislativy a výpočtů). Caravanix může být nezávislý doplněk, který nic neprodává.
- **V češtině chybí**: celý postup přestavby N1 → SA, revize plynu po roce 2022 (zákon 250/2021 Sb., NV 191/2022 Sb.; u soukromého obytňáku nejasné), hmotnost a limit 3,5 t, izolace s rosným bodem, výkon topení, zápis sedadel do TP, pojištění vestavby.
- **Nástroje, které nikde nejsou** (ani v němčině): kalkulačka kondenzace pro dodávku, topný výkon, plánovač vody a plynu, zatížení náprav podle polohy nákladu, checklist „než zavřete stěnu“.

## Softwarové doplňky – návrh pořadí

Vlna 1 = rychlé, navazují na to, co máme, data jsou. Vlna 2 = nové kalkulačky se zdroji. Vlna 3 = velké nebo datově náročné. Každý koeficient ve výpočtu potřebuje kartu se zdrojem (zásada „AI mluví, kód počítá“).

| Vlna | Doplněk | Vstup → výstup | Proč / stav dat |
| --- | --- | --- | --- |
| 1 | **Připravit schéma ke kontrole** | Průvodce zapojením → PDF s blokovým schématem (W1…), tabulkou vedení (proud, délka, průřez, pojistka, úbytek, zatížitelnost) a automatickým kontrolním seznamem (pojistka u každé baterie, pojistka vs. průřez, hlavní vypínač, společný mínus, mráz, oddělení 230 V) | Nejčastější prosba na fórech. Schéma i tabulku už máme, chybí kontroly a export. |
| 1 | **Dvě kritéria průřezu vedle sebe** | Výsledek kalkulačky průřezu ukáže zvlášť „podle oteplení (pojistka)“ a „podle úbytku“ a které rozhodlo | Hlavní výtka komunity k jiným kalkulačkám; výpočet v1.1 se nemění, jen zobrazení. |
| 1 | **Katalog: topení, čerpadla, ventilátor, ohřev vody, standby** | Doplnit položky s datasheety (start a provoz naftového topení, tlakové čerpadlo, střešní ventilátor, indukce v pohotovosti) | Kalkulačka spotřebičů pak odpoví „kolik bere topení v noci“. |
| 1 | **Nastavení nabíječe a BMS pro LiFePO4** | Typ baterie (hotová / z článků), nabíječe → doporučené napětí absorpce/float, ukončovací proud, mráz, odstávka | Navazuje na existující karty; rešerše má zdroje (Victron, EVE, REC). Čeká na rozhodnutí o výchozím napětí. |
| 2 | **Hmotnost a nápravy („rozpočet 3,5 t“)** | Hodnoty z TP, položky s hmotností a polohou, voda, plyn, posádka → rezerva, zatížení přední a zadní nápravy, OK / varování / blok, výzva zvážit vůz | V češtině nic takového není; fyzika jednoduchá, zdroje jen pro definice (nařízení 1230/2012). Hmotnosti baterií a nádrží převezme z ostatních kalkulaček. |
| 2 | **Moje pořadí stavby + „Než zavřete stěnu“** | Zaškrtnu, co chci (okna, topení, voda, plyn, solár, 230 V) → osobní sled kroků s checklisty, co objednat dřív, co je po zavření nepřístupné (fotky, zkouška těsnosti, test vedení) | Začátečníci se nejvíc ptají na pořadí; páteř pro všechny příručky. |
| 2 | **Složka pro zkušebnu (CZ)** | Průběžný seznam dokladů a fotek před zakrytím, schéma a kusovník z průvodce, homologace oken a spotřebičů, revizní zprávy → PDF | České specifikum (N1 → SA), nikdo to nemá. |
| 2 | **Plánovač vody a čerpadla** | Osoby, dny, sprcha, WC → objem čisté a šedé vody, hmotnost (do kalkulačky hmotnosti), průtok čerpadla podle odběrných míst, odběr v Ah (do spotřebičů), zima | Data: návody Fiamma, Truma, Thetford; čerpadla jen podle parametrů. |
| 2 | **Výdrž plynu** | Vařič, topení, lednice v hodinách, lahve → dny na náplň, hmotnost lahví, odkaz na příručku o revizi | Jen spotřeba, žádná čísla z norem. |
| 3 | **Kondenzace a rosný bod** | Teplota, vlhkost nebo počet osob a vaření, skladba stěny → rosný bod, kde v stěně hrozí kondenzace, doporučení (větrat, parozábrana, lepit celoplošně) | Mezera i v němčině. Potřebuje ověřit konstanty a zdroj pro produkci vlhkosti. |
| 3 | **Izolace → tepelná ztráta → výkon topení** | Plochy, izolace, okna, teploty → W, výkonová třída topení, spotřeba nafty/plynu, odběr ze 12 V | Nejvíc karet a zjednodušení metody, rozhodne odborník. |
| 3 | **Zadání stavby / profil vozu** | Jednou vyplněné (vůz, TP, osoby, sezóna, styl) → předvyplní všechny kalkulačky | Infrastruktura pro vlnu 2 a 3; vyplatí se, až bude víc kalkulaček mimo elektro. |
| 3 | **Půdorys 2D, rozpětí desky, kusovník s rozpočtem, plán údržby** | viz rešerše | Později; rozpětí desky potřebuje moduly pružnosti materiálů. |

## Články a příručky – návrh

**Stavba (nové téma webu)**
1. Od prázdné dodávky po STK: v jakém pořadí stavět (pravidlo z fóra: nejdřív průchody karoserií a skryté rozvody, potom úchyty, nakonec nábytek; šroubovat, ne lepit).
2. Izolace dodávky: co kam a proč (strop, stěny, žebra, podlaha, dveře).
3. Proč mi kape ze stropu? Kondenzace a rosný bod bez vzorců.
4. Okna, střešní okna a větrák: výběr, řez mezi žebry, antikoroze, těsnění, E-značka.
5. Podlaha a obložení: lišty, nýtovací matice, chráničky na kabely; studené nohy.
6. Přepážka, sedadla a pásy: co to znamená pro STK a zápis do TP.

**Voda, topení, plyn**
7. Voda v dodávce: kanystr, nebo tlaková nádrž; čerpadla podle parametrů (průtok, tlak, hlučnost, proud), filtr, bojler, šedá voda.
8. Filtr na vodu: ano, či ne? Dezinfekce nádrže.
9. Zazimování: vypuštění, bojler, čerpadlo, celoroční provoz.
10. Topení: nafta, plyn, nebo elektřina – výkon, spotřeba, výfuk a sání, odběr ze 12 V.
11. Levné naftové topení: na co si dát pozor (nejčtenější technické téma fóra; bez laboratorního testu jen montáž a bezpečnost).
12. Větrání a hlásiče CO a LPG.
13. Plyn v obytňáku: co smíte sami a co ne (montáž a revize oprávněná osoba, EN 1949 jen odkazem).
14. Revize plynu v ČR po roce 2022 – **jen s ověřením odborníkem**, dnes nejasné.
15. Propan-butan na cestách (lahve, plnitelné nádrže, adaptéry).

**Česká legislativa a praxe**
16. Z dodávky N1 obytný automobil SA: celý postup schválení.
17. Složka pro zkušebnu: jaké doklady a fotky sbírat během stavby.
18. Hmotnost a limit 3,5 t: proč přestavby tiše přetěžují.
19. Elektro revize 230 V: kdo ji udělá a co připravit (navazuje na lekci o přípojce).
20. Pojištění přestavěné dodávky (jen postup, bez čísel).
21. Jak si vybrat dílnu nebo řemeslníka (kontrolní seznam, oprávnění, záruka, předávací dokumentace).

**Elektro – doplnění ke stávajícím 27 příručkám**
22. Spoje, svorky a lisování (proč se hřeje spoj).
23. Kombinovaný nabíječ s měničem: kdy dává smysl.
24. Notebook z 12 V přes USB-C (bez měniče).
25. Kam s elektrikou: pod sedadla, nebo dozadu (délky kabelů, hmotnost, přístup).
26. Kabely dřív než obložení (trasy, průchodky, rezerva, fotky).
27. LiFePO4: první nabití, vyvážení, nastavení nabíječů, odstávka a zimování (nové karty z rešerše).
28. LiFePO4 ve voze a předpisy (jen co stojí v předpisu).

## Struktura webu

- **Cesta k elektrice → Cesta stavby** (12 fází, elektro jako jedna větev se svými 6 kroky); každá fáze: otázka, rozhodnutí, checklist „než půjdete dál“, kalkulačka, příručky, časté chyby. `cesta.json` to unese.
- **Brána „Než zavřete stěnu“** – místo, kde se potká elektro, voda, topení a plyn a dělá se nejvíc nevratných chyb.
- **Řez dodávkou s dalšími vrstvami** (izolace, plyn, větrání, hmotnost na nápravy).
- **Jeden nákupní seznam napříč moduly**, vzorové stavby (víkendová L2H2, celoroční L3H2, malá dodávka, rodinná), rozcestník podle vozu (Ducato/Jumper/Boxer, Transit, Sprinter/Crafter, Trafic/Vivaro, malé dodávky).
- **Důvěra jako odlišení**: u každé kalkulačky „jak se počítá“, odkud jsou čísla (karty), bez provizí a bez lovu kliků.
- **Komunita zatím ne** (drahá moderace); místo ní sdílení výsledku a „schéma ke kontrole“ odkazem.

## Dílny a stavitelé

Rešerše má podklad 13 českých dílen na zakázku, 9 menších vestaveb a servisů a 4 slovenské firmy (jen veřejné údaje, abecedně, bez hodnocení). Doporučení: **teď jen článek „Jak si vybrat dílnu“** s kontrolním seznamem a odkazy na veřejné registry (ARES, ORSR); **katalog s faktickými údaji až po rozhodnutí** (kritéria: IČO, doba působení, reference má/nemá, oprávnění pro elektro a plyn, záruka; abecedně, bez žebříčku a bez provize, firma může požádat o opravu).

## Co rozhoduje Radek

1. Rozšířit Caravanix z elektra na celou stavbu (dnes je alfa jen elektro a voda – změna rozsahu v `docs/ZADANI.md`)?
2. Pořadí: začít vlnou 1 (schéma ke kontrole, dvě kritéria průřezu, katalog topení a čerpadel, nastavení LiFePO4)?
3. Katalog dílen: teď jen článek, katalog později?
4. LiFePO4: dávat postup DIY baterie z článků, nebo jen „co hlídat a kdy k odborníkovi“? A výchozí nabíjecí napětí 4S (14,0 / 14,2 / 14,6 V)?
5. Plyn: kdo v ČR ověří, zda a jak se revize LPG v soukromém obytňáku vyžaduje (odborník / ministerstvo)?
