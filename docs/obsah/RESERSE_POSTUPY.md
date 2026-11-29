# Rešerše: osvědčené postupy pro příručky a kalkulačky (LiFePO4, izolace, voda, topení, hmotnost)

Autor: rešeršér (subagent), 29. 11. 2026. Stav: podklad pro hlavní vlákno a budoucí karty. Do webu se nic nepíše. Postupy jsou popsané vlastními slovy. Čísla jsou jen z jednoho dobrého zdroje: z návodu nebo datasheetu výrobce, z normy (s uvedeným článkem), z laboratorního testu nebo z oficiální stránky. Fóra zdrojem nejsou. Značky uvádím jen jako zdroj nebo příklad parametrů, ne jako doporučení.

## Jak jsem hledal a co se nepovedlo

- Rozpočet: 30 vyhledávání a asi 28 stažených stránek nebo PDF (PDF převedená přes `pdftotext`).
- **Nedostupné pro automat:** EUR-Lex (prázdná odpověď u PDF i HTML), Umweltbundesamt (PDF s doporučením k hadicím), Gesundheitsamt Frankfurt (Cloudflare), stránky Armacell (403 a 404) a Truma Support (stránka se načítá jen přes JavaScript). Kde to šlo, použil jsem kopii dokumentu výrobce u jiného hostitele (je to uvedeno).
- **Legenda stavu zdroje** (sloupec „Stav“):
  - **O** = dokument jsem otevřel a místo přečetl.
  - **S** = znám jen souhrn vyhledávače nebo úryvek. Před založením karty je nutné dokument otevřít.
  - **N** = norma nebo předpis jen odkazem, text jsem neotevřel. Číslo z něj nepoužívat, dokud ho někdo neověří v textu.
- **Kopie dokumentů výrobce:** datasheet článku EVE LF280K (akkudoktor.net, EVE ho veřejně nehostuje), návod Fiamma Aqua 8 (vancore.fr), návod Truma Combi (manualslib.com), manuál REC Q BMS (archiv Victron Community), návod Webasto Air Top 2000 STC (severoamerické vydání, prodejce) a návod Autoterm AIR (prodejce). Před kartou je potřeba získat stejný dokument přímo od výrobce, nebo uvést, odkud je kopie.

## Co už web má (abych to neopakoval)

- **Lekce (27):** elektřina od základů po elektroblok, solár, měnič, booster, Euro 6, 230 V, požár, hledání závady a lekce `nabijeni-lifepo4-v-zime`, `z-olova-na-lithium`, `olovo-agm-nebo-lithium`, `dve-baterie-paralelne` a `prestavba-dodavky-stk`.
- **Karty k LiFePO4, které tato rešerše jen doplňuje:**
  - K-LEKCE-0002 a 0003: nabíjení v mrazu, mez a blokování v BMS.
  - K-LEKCE-0017 a 0018: využitelnost kapacity, článek 3,2 V.
  - K-LEKCE-0019: profil nabíječe 14,2 / 13,5 V, teplotní kompenzace vypnutá.
  - K-LEKCE-0026: napětí neurčí stav nabití.
  - K-LEKCE-0028: klidový odběr, odstavení.
  - K-LEKCE-0030: odpojení BMS.
  - K-LEKCE-0034 a 0035: paralelní baterie.
- **Další použitelné karty:** K-LEKCE-0047 (plyn u absorpční lednice: regulátor EN 12864, těsnost se nezkouší plamenem), K-LEKCE-0029 (přestavba podle § 73 a 74 zákona 56/2001 Sb.) a K-VYROBCE-0106 až 0108 (napájení topení Webasto, Autoterm a Truma VarioHeat).
- **Izolace, voda, topení (kromě napájení) a hmotnost** zatím nemají žádnou kartu ani lekci.

---

## 1. LiFePO4: první nabití, vyvážení, nabíječe, skladování, zima, umístění, DIY

### Osvědčené postupy

| # | Postup (vlastními slovy) | Zdroj (URL + místo) | Stav |
| --- | --- | --- | --- |
| LFP-1 | **Hotovou baterii před prvním použitím plně nabijte a nechte ji vyvážit.** Z výroby jede asi na 50 % (kvůli přepravě). Nabíjení se ukončí, až nabíječ přejde do udržování a aplikace ukáže stav článků „vyvážené“. Jinak se nabíjení opakuje. | Victron Lithium NG 12,8 V, kap. 4.3.1 a 4.3.2 (krok 5): https://www.victronenergy.com/media/pg/Lithium_NG_battery_12,8_V/en/installation.html | O |
| LFP-2 | **Vyvažování běží v absorpci, takže absorpci nezkracujte.** Hodnoty pro 12,8 V: 14,2 V po dobu 2 h, udržovací napětí 13,5 V. Lehce cyklovaný systém potřebuje aspoň 2 h absorpce měsíčně, silně cyklovaný 4–8 h měsíčně. Nabíjení nepřerušovat, dokud není stav „vyvážené“. | Victron Lithium NG, kap. 4.7 (napětí) a 5.2.1 (absorpce měsíčně): …/installation.html a https://www.victronenergy.com/media/pg/Lithium_NG_battery_12%2C8_V/en/operation.html | O |
| LFP-3 | **Ukončovací proud a mez článku podle datasheetu článku.** EVE LF280K: standardní nabíjení 0,5C konstantním proudem do 3,65 V, pak konstantním napětím, ukončení při 0,05C (u 280 Ah to je 14 A). 3,65 V je strop článku, ne doporučené denní napětí: hotová baterie Victron 14,2 V odpovídá 3,55 V na článek, výchozí konec nabíjení REC Q je 3,50 V na článek. | EVE LF280K Product Specification, File No LF280K-72174, Version A (2021), kap. 4 a 5.3: https://akkudoktor.net/uploads/short-url/maYfKTLNOcRNqlYZNRluaz43RTL.pdf | O (kopie) |
| LFP-4 | **Nabíjecí proud a teplota: platí přísnější mez z baterie a článku.** Victron NG doporučuje 0,5C. Nabíjet se smí jen od +5 do +50 °C, pod +15 °C nejvýš 0,3C, nad 35 °C méně. Vybíjení od −20 do +50 °C, při 0 °C a méně nejvýš 0,5C. Samotný článek EVE dovoluje nabíjení 0–55 °C a nejvýš 1C. Mez hotové baterie je přísnější. | Victron Lithium NG, kap. 5.2.1 a 5.3 (…/operation.html); EVE LF280K kap. 4 a 9.1.3 | O |
| LFP-5 | **V zimě počítejte s menší kapacitou.** Při 0 °C je k dispozici asi o 20 % méně, při −20 °C asi o 50 % méně než při 25 °C. Baterie sama stav nabití nepočítá, při vybíjení v mrazu sledujte napětí článků. | Victron Lithium NG, kap. 5.2.2 (…/operation.html) | O |
| LFP-6 | **Skladování článků (DIY):** delší než měsíc v suchu a čistotě při 0–35 °C, na 30–50 % (3,0–3,3 V na článek), každých 6 měsíců nabít a vybít. Článek nikdy nenechat klesnout pod 2,9 V, samovybíjení ho tam časem dostane. Po 30 dnech článek drží aspoň 95 % náboje. | EVE LF280K, kap. 8.1, 9.2.3, 9.3.6, 6.1 bod 4 | O (kopie) |
| LFP-7 | **Odstavení hotové baterie ve voze:** buď ji udržujte nabitou, nebo ji nabijte (téměř) do plna a odpojte. Po vypnutí podpětím zbývá jen asi 1 Ah na 100 Ah, dobijte ji hned. Výrobce uvádí příklad: 10 mA poškodí 200Ah baterii za víc než 8 dní. Pozor na rozdíl oproti LFP-6: výrobce článku chce skladovat na 30–50 %, výrobce hotové baterie ve vozidle s klidovými odběry chce plnou nebo udržovanou. | Victron Lithium NG, kap. 5.2.2 a 5.4 (…/operation.html); souvisí s K-LEKCE-0028 | O |
| LFP-8 | **Umístění:** jen uvnitř a v suchu. Nastojato nebo na boku, nikdy póly dolů. Kolem 20 mm volného místa ze čtyř stran. Pevně uchytit, protože při nehodě se z baterie stane projektil. Při vybíjení nad 1C víc místa na větrání, případně odvod tepla. Datasheet článku dodává: nenechávat na přímém slunci, třeba za oknem. Box pevný, bez ostrých hran, s prouděním vzduchu, chráněný před vodou a prachem. | Victron Lithium NG, kap. 4.4 (…/installation.html) a 5.2.2; EVE LF280K kap. 9.3.8 a „Caution a)“ | O |
| LFP-9 | **DIY baterie z článků: mechanika.** Cyklickou životnost EVE měří u článku sevřeného silou 300 kgf. Článek tedy potřebuje pevný rám, volné uložení nestačí. Pól M6 se utahuje méně než 8 Nm, účinná hloubka závitu je 6 mm. Póly před spojením přebrousit brusným papírem. BMS je povinný (ochrana proti podvybití). | EVE LF280K, kap. 3 (Remark), 6.1 bod 5, 9.2.3, 9.3.9 | O (kopie) |
| LFP-10 | **DIY: první vyvážení (top balancing) a nastavení BMS.** BMS jen udržuje už zhruba vyrovnaný blok. Vyvažuje malým proudem (Orion asi 200 mA, zhruba 3 Ah za den) a jen blízko plného nabití. Hrubé vyrovnání je proto nejlepší udělat předem. Způsoby: nabít každý článek zvlášť, nebo nabít články zapojené paralelně. Při paralelním nabíjení nesmí napětí nabíječe překročit maximum výrobce článku. Články s velkým rozdílem napětí mezi sebou při spojení prohánějí velké proudy. Příklad výchozího nastavení BMS (REC Q, LiFePO4): vyvažování od 3,38 V, konec nabíjení 3,50 V, vypnutí přepětím 3,70 V, vypnutí podpětím 2,90 V, nabíjení zakázáno pod 0 °C, vypnutí při teplotě článku 45 °C. | Orion BMS, Application Note AN2462 „Pre-Balancing Cells“: https://www.orionbms.com/?p=2462 ; REC Q BMS manual, tab. 2 „Default BMS parameter settings“: https://communityarchive.victronenergy.com/storage/attachments/manual-for-rec-q-bms-victron-compatible.pdf | O |

### Rizika levných a hotových baterií (laboratorní test)

Test promobil: devět LiFePO4 baterií v DIN pouzdře, aktualizováno 5. 10. 2026, https://www.promobil.de/zubehoer/lithium-batterie-test-neun-akkus-im-din-gehaeuse/ (O).

- **Jak testovali:** plné nabití a hodina vyvažování. Kapacita při 0,5C měřená přes bočník. 10 minut na trvalém proudu, který deklaruje výrobce. Vypínání BMS do 480 A. Mráz: baterie na 80 %, aspoň 12 h při −12 °C (jádro pod −5 °C), pak sledovali nabíjení a vyhřívání. Kontrolovali i zabezpečení aplikace.
- **Co našli:**
  - kapacita pod štítkem (174,8 Ah místo 180 Ah),
  - BMS ukončil vybíjení předčasně na 170,8 Ah při 11,74 V (pravděpodobně podpětí jednoho článku),
  - silné zahřívání a nouzové vypnutí kvůli teplotě při plném trvalém proudu,
  - vypnutí bez zjevné příčiny asi na 5 minut,
  - v mrazu BMS střídavě zapínal a vypínal nabíjení místo vyhřívání, jedna baterie pustila proud až po zhruba 40 minutách, jedna po zmrznutí úplně „spadla“ a pomohl jen reset DIP přepínačem,
  - aplikace často bez ochrany přístupu,
  - hmotnost o 4 kg nižší, než uvádí výrobce (16,6 a 16,7 kg místo 21 kg).
- **Výhrada ke zdroji:** podle článku měření prováděli specialisté výrobce Ten Haaft, který sám baterie vyrábí. Promobil je časopis, ne akreditovaná laboratoř. Pro web uvádět jako „test časopisu“.
- **Vyhřívání:** ve vyhřívaných bateriích topí výrobcem udaná podložka napájená z nabíjecího proudu. Příklad jednoho výrobce: topení se zapne při 5 °C a vypne při 10 °C a potřebuje aspoň 4 A ze zdroje. Renogy, https://www.renogy.com/blogs/buyers-guide/self-heating-vs-low-temperature-protection-lithium-battery (S). Test promobil ukazuje, že vyhřívání na štítku ještě neznamená, že v mrazu spolehlivě funguje.

### Typické chyby

- BMS vypíná přepětím níž, než nabíjí nabíječ, nebo hned nad ním. Pak se nabíjení cyklicky odpojuje. U REC Q je pro LiFePO4 konec nabíjení 3,50 V a vypnutí až 3,70 V na článek.
- Nabíjení nastavené na strop článku (4 × 3,65 V = 14,6 V) jako denní napětí. Strop nenechává rezervu na nevyvážený článek (viz LFP-3).
- Zkrácená nebo chybějící absorpce: baterie se nikdy nevyváží (LFP-2).
- DIY články bez rámu a stlačení, póly utažené nad 8 Nm, nepřebroušené póly (LFP-9).
- Paralelní spojení článků s velkým rozdílem napětí (LFP-10).
- Baterie odstavená na podpětí s klidovým odběrem (LFP-7).
- Baterie venku, pod podlahou nebo na slunci (LFP-8).
- Spoléhání na vyhřívání bez ověření (test promobil).

### Návrh nástrojů

1. **Nastavení nabíječe a BMS pro LiFePO4** (rozšíření K-LEKCE-0019).
   - Vstupy: hotová baterie, nebo DIY z článků; počet článků v sérii (4/8/16); kapacita Ah; hodnoty z datasheetu (strop článku, ukončovací proud v C, nabíjecí teploty); nastavení BMS (konec nabíjení, vypnutí přepětím).
   - Výstupy: absorpce, doba absorpce, udržovací napětí, ukončovací proud v A (0,05C × Ah), nejvyšší nabíjecí proud (0,5C, pod 15 °C 0,3C, když to datasheet uvádí), kontrola „vypnutí BMS > nabíjecí napětí ÷ počet článků + rezerva“, varování „nabíjecí napětí = strop článku“.
   - Data a karty: K-LEKCE-0019, nové karty LFP-2 až LFP-4 a LFP-10 (REC jako příklad). Velikost rezervy musí rozhodnout odborník (otázka 2).
2. **Odstávka a zimování baterie.**
   - Vstupy: kapacita Ah, stav nabití na začátku, klidový odběr v mA, počet dní, odpojeno ano/ne.
   - Výstupy: stav nabití na konci, zda baterie spadne pod mez podpětí. Doporučení podle LFP-6 (DIY) nebo LFP-7 (hotová).
   - Výpočet: Ah = mA × h ÷ 1000, k tomu samovybíjení z datasheetu (EVE: po 30 dnech aspoň 95 %).
   - Karty: K-LEKCE-0028, LFP-6, LFP-7.
3. **Plánovač DIY bloku.**
   - Vstupy: článek (z karty datasheetu), počet článků v sérii a paralelně, BMS.
   - Výstupy: jmenovité napětí (K-LEKCE-0018), strop nabíjecího napětí, kontrolní seznam (rám a stlačení, moment, broušení pólů, BMS, pojistka K-LEKCE-0005) a odhad doby vyvážení (rozdíl v Ah ÷ vyvažovací proud BMS, Orion 0,2 A).
   - Karty: LFP-3, LFP-9, LFP-10, datasheety konkrétních článků (jedna karta na článek a verzi).

### Nedoloženo

- Oficiální návod výrobce BMS JK nebo Daly k prvnímu vyvážení (našel jsem jen kopie manuálů u prodejců bez výchozích hodnot pro LiFePO4).
- Návod přímo od EVE: datasheet je jen v kopii, verze C (PBRI-LF280K-D06-01) neotevřena.
- Nezávislý laboratorní test levných „no-name“ baterií (Stiftung Warentest ani ADAC nenalezeny).
- Zdroj pro tvrzení „LiFePO4 neplynuje, větrání netřeba“. Nepoužívat, Victron uvádí jen teplo.

---

## 2. Izolace a kondenzace

### Materiálové údaje z technických listů (pro budoucí tabulku materiálů)

| Materiál | λ (W/(m·K)) | Difuzní odpor μ | Oheň | Zdroj | Stav |
| --- | --- | --- | --- | --- | --- |
| Kaučuková pěna s uzavřenými buňkami (AF/ArmaFlex Evo, desky a pásky 3–32 mm) | 0,036 při 0 °C, 0,041 při 40 °C (desky > 32–50 mm: 0,037 / 0,042) | ≥ 7 000 (desky a pásky), ≥ 10 000 (trubice 6–25 mm) | B-s2,d0 (desky, EN 13501-1) | Armacell en-GB, technické údaje: https://www.armacell.com/en-GB/product/technical-specs/afarmaflex-evo | S (stránka vrací 403) |
| Kamenná vlna (Isover Woodsil) | λD 0,035, návrhová λu 0,038 (konstrukce s rizikem kondenzace) | 1 (MU1) | A1 | Technický list Isover, 1. 8. 2025: https://www.isover.cz/dokumenty/technicke-listy/tl-isover-woodsil-en.pdf | O |
| XPS (Styrodur 3035 CS) | λD(90d) 0,034 (50–60 mm), 0,035 (60–140 mm), 0,038 (140–200 mm), při 10 °C | v ETA jednoznačně neuveden; BASF TDS 150–50 podle tloušťky | E | ETA-19/0120 z 5. 3. 2026 (DIBt), odd. 3.3: https://www.dibt.de/pdf_storage/2026/ETA-19!0120(8.12.01-21!25)e.pdf | O (λ, oheň), S (μ) |
| PIR s hliníkovou fólií (Kingspan Thermawall TW55) | 0,022 | jádro > 50 MN·s/g, fólie > 100 MN·s/g (EN 12086) | neověřeno | brožura Kingspan TW55: https://kingspan.com/content/dam/kingspan/kil/products/thermawall-tw55-gb-and-ireland/kingspan-thermawall-tw55-brochure-en-ie.pdf | S |
| Ovčí vlna (Thermafleece CosyWool) | 0,039 (ISO 8302, EN 12667) | neuvedeno | neověřeno | DoP (kopie u prodejce): https://www.roofgiant.com/resources/files/thermafleece-cosywool-dop.pdf | S |
| PET vlna | nedohledáno | nedohledáno | nedohledáno | – | – |

**Poznámka:** XPS v ETA má tloušťky 50–200 mm. Tenké desky 20–40 mm, běžné v dodávce, potřebují technický list výrobce. Kaučuková pěna je výrobek pro vzduchotechniku a chlazení, výrobce v dokumentu neuvádí použití ve vozidlech.

### Osvědčené postupy

| # | Postup (vlastními slovy) | Zdroj (URL + místo) | Stav |
| --- | --- | --- | --- |
| IZ-1 | **Vlhkost kondenzuje tam, kde má teplý vlhký vzduch kontakt s plochou chladnější, než je rosný bod.** Rosný bod se počítá z teploty a relativní vlhkosti vzorcem typu Magnus. Konstanty Vaisala pro −20 až +50 °C nad vodou: A = 6,116441 hPa, m = 7,591386, Tn = 240,7263 °C. Výpočet dělá kód, ne text. | Vaisala, Humidity Conversion Formulas (B210973), tab. 1: https://www.vaisala.com/sites/default/files/documents/Humidity_Conversion_Formulas_B210973JA-F.pdf | S (konstanty z japonského vydání, ověřit v anglickém B210973EN-F) |
| IZ-2 | **Paropropustná izolace (minerální vlna, μ = 1) potřebuje na teplé (vnitřní) straně souvislou parozábranu.** Plech dodávky na vnější straně páru nepropustí, takže vlhkost, která se dostane do vlny, nemá kudy ven. Výrobce sám uvádí vyšší návrhovou λ (0,038 místo 0,035) pro konstrukce s rizikem kondenzace. Mokrá vlna izoluje hůř. | Isover Woodsil TL, řádky „Design thermal conductivity λu“ a „MU1“ (viz tabulka). Princip kondenzace ve skladbě: EN ISO 13788 (Glaserova metoda) | O (list), N (norma) |
| IZ-3 | **Materiál s uzavřenými buňkami a vysokým μ (kaučuková pěna, μ ≥ 7 000) je zároveň parozábranou, ale jen když na plechu leží celoplošně bez vzduchových kapes.** Lepí se lepidly, která uvádí výrobce (ArmaFlex ECO 550 / 525). Při celoplošném lepení je horní mez použití +85 °C místo +110 °C. Proti UV je nutné ho chránit. | Armacell en-GB, technické údaje (teplotní rozsah, μ, lepidla, UV, Technical Bulletin 142) | S |
| IZ-4 | **Tuhé desky (XPS, PIR) nekopírují zakřivený plech.** Mezery za deskou jsou místa, kde se tvoří kondenzace. Desky je potřeba utěsnit, nebo mezeru vyplnit. XPS má třídu reakce na oheň E (snadno hořlavý), proto ho nedávat k topení a výfuku. | ETA-19/0120, odd. 3.2 a 3.3 (třída E, λ). Princip vzduchových mezer: EN ISO 13788 | O (ETA), N |
| IZ-5 | **Tepelné mosty (žebra, nosníky, rámy oken) izolujte a počítejte s nimi.** U-hodnota skladby: U = 1 ÷ (Rsi + Σ d/λ + Rse). Povrchové odpory Rsi a Rse jsou v EN ISO 6946. Na neizolovaném žebru má vnitřní povrch skoro venkovní teplotu a rosí se. | EN ISO 6946 (výpočet U, tabulka povrchových odporů) | N |
| IZ-6 | **Pro výpočet použijte návrhové hodnoty λ, ne „nejlepší“ deklarované.** Rozdíl ukazuje Isover (0,035 deklarovaná, 0,038 návrhová) a XPS podle tloušťky (0,034–0,038). | Isover TL; ETA-19/0120 odd. 3.3; obecně EN ISO 10456 | O, N |
| IZ-7 | **Bezpečnostní větrací otvory (pro spaliny, plyn a dýchání) se nikdy nezakrývají ani neucpávají izolací.** Požadavky na bezpečnostní větrání obytných vozidel jsou v EN 721. U absorpční lednice platí mřížky z K-LEKCE-0047. | EN 721; K-LEKCE-0047 (Dometic RML 10.4) | N, karta |
| IZ-8 | **Obytné automobily mají normované zkoušky vytápění a izolace pro zimní provoz** (EN 1646-1, u přívěsů EN 1645-1). Pro laika slouží jen jako měřítko, ne jako povinnost pro vlastní vestavbu. Třídy a teploty ověřit v textu normy. | EN 1646-1, EN 1645-1 | N |

### Typické chyby

- Minerální vlna bez souvislé parozábrany, nebo s neslepenými spoji parozábrany (IZ-2).
- Kaučuková pěna lepená jen bodově, se vzduchovými kapsami (IZ-3).
- Tuhé desky s mezerou za deskou na zakřiveném plechu (IZ-4).
- Neizolovaná žebra a rámy (IZ-5).
- Výpočet s deklarovanou λ místo návrhové (IZ-6).
- Zakryté větrací otvory (IZ-7).
- XPS nebo jiný hořlavý materiál u topení a výfuku (IZ-4, třída E).

### Návrh nástrojů

1. **Rosný bod a kondenzace na povrchu** (jednoduchý).
   - Vstupy: teplota a relativní vlhkost uvnitř, teplota povrchu (nebo venkovní teplota a U).
   - Výstupy: rosný bod, „povrch se rosí ano/ne“, kolik stupňů chybí.
   - Data: konstanty Magnus (IZ-1, po ověření), Rsi z EN ISO 6946.
   - Karty: K-IZOL rosný bod, K-IZOL Rsi/Rse.
2. **Skladba stěny: U, tepelná ztráta, riziko kondenzace.**
   - Vstupy: vrstvy (materiál z tabulky karet, tloušťka), plochy stěn, střechy, podlahy a oken, vnitřní a venkovní teplota, vnitřní vlhkost.
   - Výstupy: U každé skladby, ztráta prostupem ve W, průběh teploty skladbou, místo, kde teplota klesne pod rosný bod (zjednodušený Glaser). Pro mezivrstvy s μ: varování „chybí parozábrana na teplé straně“.
   - Navazuje na topení (potřebný výkon, kap. 4).
   - Data: tabulka materiálů (jedna karta na technický list a tloušťku), postup podle EN ISO 13788 (zjednodušení musí schválit odborník).
3. **Srovnání materiálů** (vlastně tabulka): stejná tloušťka → U, hořlavost, μ, poznámky výrobce. Vše z karet, bez textového doporučení značky.

### Nedoloženo

- **Produkce vlhkosti na osobu (g/h) při spánku, vaření a sušení.** Jednoznačný zdroj jsem v rozpočtu nenašel. Kandidáti: ASHRAE Handbook Fundamentals, BS 5250, ČSN 73 0540-3. Bez něj nelze počítat potřebné větrání proti kondenzaci.
- PET vlna: technický list nedohledán.
- Výslovný návod výrobce izolace pro obytné vozidlo (lepení na plech, spoje).
- Text EN ISO 6946, 13788 a 10456, EN 721 a EN 1646-1 (placené, neotevřené).

---

## 3. Voda: čerpadla, nádrže, zimování, bojler, pitná voda, toaleta a šedá voda

### Parametry čerpadel (neutrálně, jen co je doložené)

| Model (příklad) | Typ | Průtok při 0 bar | Spínač / tlak | Proud | Hluk | Zdroj | Stav |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Fiamma Aqua 8, 01216C01 (12 V) | tlakové membránové, vestavěný tlakový spínač | 7 l/min | 1,5 bar | 1,4–2,7 A | 55/60 dB | návod Fiamma Aqua 8 (tabulka Characteristics, s. 2–3): https://vancore.fr/wp-content/uploads/notice-fiamma-aqua-8-7L-10L.pdf | O (kopie) |
| Fiamma Aqua 8, 01216B01 (12 V) | totéž | 10 l/min | 1,5 bar | 3,8–4,7 A | 65/70 dB | totéž | O (kopie) |
| Shurflo Trail King 7 | tlakové třímembránové, vestavěný spínač | asi 6,8–7 l/min | 20 psi ≈ 1,4 bar, nebo 30 psi ≈ 2 bar | údaje prodejců se rozcházejí (1–4,5 A) | – | jen prodejci, např. https://www.jacksonsleisure.com/caravan-and-camping/water-plumbing/water-pumps/shurflo-trail-king-caravan-motorhome-pressurised-water-pump/ | S, datasheet výrobce nedohledán |
| Reich, ponorná čerpadla (Easy až Power Jet Plus) | ponorné | 10–25 l/min | 0,5–2,1 bar (maximum, ne spínač) | Power Jet Plus 75 W (≈ 6 A výpočtem) | – | jen prodejce: https://www.fritz-berger.de/artikel/reich-power-jet-plus-tauchpumpe-fuer-wohnwagen-und-wohnmobil-12-v-2,1-bar-25-l-min-7110 | S |
| Seaflo, Lilie | – | – | – | – | – | nehledáno (rozpočet) | – |

**Pro kartu:** průtok výrobci udávají při 0 bar. Při otevřeném kohoutku je tedy skutečný průtok nižší. Hluk uvádí jen Fiamma.

### Osvědčené postupy

| # | Postup (vlastními slovy) | Zdroj (URL + místo) | Stav |
| --- | --- | --- | --- |
| VO-1 | **Tlakové čerpadlo umístěte blízko nádrže, na pevný podklad a tak, aby šel snadno vyčistit filtr.** Při svislé montáži má být motor nad hydraulickou částí. Vstup a výstup připojte ohebnou hadicí aspoň 0,5 m dlouhou o průměru 13 mm (½"). Ta tlumí vibrace, které jinak hučí v celém rozvodu. | Návod Fiamma Aqua 8, odd. EN „Installation“ | O (kopie) |
| VO-2 | **Expanzní (vyrovnávací) nádobu dejte do prvního metru za čerpadlem.** Výrobce uvádí, že stabilizuje výkon. Prakticky čerpadlo méně často spíná. | Návod Fiamma Aqua 8, odd. EN | O (kopie) |
| VO-3 | **Elektrika čerpadla:** samostatný okruh, vodič aspoň 1,5 mm², na plusu pojistka 7,5 A a vypínač dimenzovaný na 15 A. Připojit do pojistkové skříně nebo na svorkovnici, ne přímo na baterii. Předimenzovaná pojistka může způsobit přehřátí. Svorky jen na správný průměr vodiče (úbytek a ohřev). Výrobce tím potvrzuje K-VODIC-0012. | Návod Fiamma Aqua 8, odd. EN a schéma (15 A / 7,5 A); viz `DOPORUCENI_VYROBCU.md` | O (kopie) |
| VO-4 | **Čerpadlo je určené pro přerušovaný provoz a pitnou vodu (+4 až +40 °C).** Vstupní filtr čistit na začátku a na konci sezóny a vždy, když klesne průtok. Šroubení po čase kontrolovat, vibrace je povolují. | Návod Fiamma Aqua 8, tabulka a odd. EN | O (kopie) |
| VO-5 | **Zimování rozvodu:** když hrozí mráz pod 0 °C, vypusťte celý rozvod včetně čerpadla. Odpojte sací hadici a nechte čerpadlo pár minut běžet, dokud z kohoutků nepřestane téct. | Návod Fiamma Aqua 8, odd. EN (odstavec o zimním odstavení) | O (kopie) |
| VO-6 | **Bojler s pojistným a vypouštěcím ventilem (Truma FrostControl):** ventil se sám otevře, když teplota u něj klesne pod zhruba 3 °C. Zavřít ho jde až nad zhruba 7 °C. Ruční vypuštění: vypnout čerpadlo, otevřít teplé kohoutky, pod výpust dát nádobu na 10 l, otevřít ventil a zkontrolovat, že vytekla celá náplň (asi 10 l). Výpust musí být vždy volný (bez sněhu, ledu a listí). Na škody mrazem na nevypuštěném bojleru se záruka nevztahuje. Při napojení na centrální přívod vody je nutný redukční ventil, aby tlak nepřesáhl 2,8 bar. | Návod Truma Combi, s. 8 „Safety/drain valve, Draining the boiler“: https://www.manualslib.com/manual/1743740/Truma-Combi.html?page=8 | O (kopie) |
| VO-7 | **Sanitace pitné vody:** při prvním uvedení do provozu systém propláchnout a vydezinfikovat (výrobní zbytky), pak aspoň jednou ročně a po dlouhé odstávce. Dávkování podle výrobce konkrétního přípravku (promobil, srovnání čisticích přípravků). | Návod Fiamma Aqua 8, odd. EN (sanitace); dávkování: https://www.promobil.de/tipp/wohnmobil-wassertank-reinigen-produkte-vergleich/ | O (Fiamma), S (promobil) |
| VO-8 | **Kazetová toaleta:** kazeta má 20 l. Ukazatel začne červenat až při ¾ obsahu, vyprázdněte ji dřív. Vylévat jen do běžné toalety nebo na legální výlevku. Nepoužívat domácí čistidla (bělidlo, rozpouštědla), poškodí těsnění. Těsnění ošetřovat olivovým olejem, ne vazelínou ani jiným olejem. Mimo vytápěný prostor hrozí v mrazu zamrznutí, proto toaletu vypustit. Nemrznoucí kapalinu do chladičů nepoužívat. | Thetford, Instructions for use C2/C3/C4, odd. Emptying, Cleaning, Winter use: https://www.thetford.com/app/uploads/2024/09/UM_Cassettes_C2-C3-C4.pdf | O |
| VO-9 | **Kvalita pitné vody a materiály v kontaktu s ní:** požadavky na pitnou vodu stanoví směrnice (EU) 2020/2184 a v ČR vyhláška 252/2004 Sb. Hadice a nádrže jen s označením pro pitnou vodu. | směrnice (EU) 2020/2184; vyhláška 252/2004 Sb.; doporučení UBA k hadicím (2002, PDF nedostupné) | N |

### Typické chyby

- Čerpadlo napevno na tvrdé trubce: hluk v celém voze (VO-1).
- Bez expanzní nádoby čerpadlo „cvaká“ (VO-2).
- Čerpadlo přímo na baterii s velkou pojistkou (VO-3).
- Nevypuštěné čerpadlo nebo bojler v mrazu, ucpaný výpust FrostControl (VO-5, VO-6).
- Bojler napojený na kempovou vodu bez redukčního ventilu (VO-6).
- Toaleta čištěná domácí chemií, plná kazeta (VO-8).
- Zahradní hadice místo hadice pro pitnou vodu (VO-9, zdroj zatím jen normou).

### Návrh nástrojů

1. **Voda na cestu.**
   - Vstupy: počet osob, počet dní, spotřeba l na osobu a den (zadá uživatel, výchozí hodnota bez zdroje není), objem nádrže, objem bojleru.
   - Výstupy: na kolik dní voda vystačí, kdy doplnit, hmotnost vody (1 l ≈ 1 kg) jako vstup do kalkulačky hmotnosti (kap. 5).
   - Data: žádná tvrzení, jen aritmetika. Karta jen pro převod hmotnosti.
2. **Čerpadlo: výběr a jištění.**
   - Vstupy: počet odběrných míst a kohoutků otevřených najednou, požadovaný tlak, model čerpadla (karta s parametry).
   - Výstupy: průtok a tlak podle karty, proud → průřez vodiče a pojistka přes stávající kalkulačku průřezu (s minimem 1,5 mm² a pojistkou výrobce), poznámka o expanzní nádobě.
   - Data: karta pro každý model (datasheet). Zatím jen Fiamma (O), ostatní S.
3. **Zimování: kontrolní seznam podle výbavy.**
   - Vstupy: zaškrtnutí výbavy (tlakové nebo ponorné čerpadlo, bojler s FrostControl, kazetová toaleta, šedá nádrž venku).
   - Výstupy: kroky z návodů (VO-5, VO-6, VO-8) se zdrojem u každého kroku.
   - Bez výpočtu.

### Nedoloženo

- Oficiální datasheety Shurflo, Seaflo, Reich a Lilie (máme jen údaje prodejců).
- Princip „ponorné čerpadlo potřebuje mikrospínač v kohoutku nebo externí tlakový spínač“ zatím bez zdroje výrobce.
- České pravidlo pro vypouštění šedé vody mimo výlevku (zákon 254/2001 Sb. o vodách, konkrétní ustanovení nenalezeno).
- Úřední doporučení k dezinfekci nádrží (UBA, DVGW, SZÚ). Máme jen časopis a výrobce přípravků.
- Vyhřívání šedé nádrže a potrubí (výrobce topných kabelů nehledán).

---

## 4. Topení a větrání: nafta, plyn, CO

### Osvědčené postupy

| # | Postup (vlastními slovy) | Zdroj (URL + místo) | Stav |
| --- | --- | --- | --- |
| TO-1 | **Spalovací vzduch nikdy z obytného prostoru, kabiny, motorového ani zavazadlového prostoru.** Sání nesmí mířit po směru jízdy, nesmí se ucpat nečistotou a nesmí být pod brodivou hloubkou vozu. Má být co nejchladnější a chráněné před stříkající vodou. Autoterm: sací trubka nejvýš 2 m a provoz bez ní je zakázaný. | Webasto Air Top 2000 STC, Installation Manual, kap. 2.5 a 9: https://www.vanlifeoutfitters.com/wp-content/uploads/2021/12/webasto-airtop-2000-stc-installation-manual.pdf ; Autoterm AIR, kap. 3.2: https://nakatanenga.de/media/11/e1/cb/1693557221/air-en-installation-manual-v06-2021.pdf | O (kopie) |
| TO-2 | **Výfuk vyveďte tak, aby se spaliny nedostaly dovnitř** větráním, nasáváním topení ani otevřeným oknem, a aby je nenasálo sání topení. Výfuk nesmí ohřát nebo zapálit náklad. Díly výfuku přímo pod palivovou nádrží mají mít odstup aspoň 100 mm, nebo tepelný štít. | Webasto, kap. 2.4.1–2.4.3 (pravidla pro instalaci ve vozidle; vycházejí z předpisu EHK OSN č. 122); Autoterm, odd. o výfuku | O (kopie), N (R122) |
| TO-3 | **Výfukové potrubí:** ocelová trubka s tloušťkou stěny aspoň 1,0 mm, nebo ohebná trubka z legované oceli. Celková délka sání a výfuku nejvýš 2 m s tlumičem a 5 m bez něj. Nad 2 m potrubí izolovat, aby spaliny nezchladly pod rosný bod. Oba vývody vést ve spádu od topení, jinak v nejnižším místě odvodňovací otvor 4 mm. Konec výfuku téměř svisle (90 ± 10°), jinak hrozí požár. | Webasto, kap. 10 a 11 (obr. 22–25) | O (kopie) |
| TO-4 | **Konec výfuku míří dolů a nesmí se ucpat sněhem ani blátem.** Voda z něj musí volně odtéct. Tlumič montovaný venku vodorovně potřebuje odvodňovací otvor 5 mm. Na konec trubky patří štít, bez něj se hoření při nízkém výkonu zhorší. | Autoterm AIR, odd. o výfuku (obr. 5, 9, 10a, 10b) | O (kopie) |
| TO-5 | **Údržba naftového topení:** jednou za měsíc pustit na 20 minut na plný výkon, i v létě (jinak se zalepí palivové čerpadlo). Palivo v samostatné nádrži měnit aspoň jednou za sezónu, starou nádrž před sezónou vypustit a vypláchnout. | Autoterm AIR, kap. Údržba | O (kopie) |
| TO-6 | **U plnicího hrdla nádrže má být nápis, že topení se před tankováním vypíná.** Při nakládání hořlavin topení vypnout. | Webasto, kap. 2.3.3 a úvodní varování | O (kopie) |
| TO-7 | **Výrobce výslovně píše, že neodborná instalace nebo oprava může způsobit požár nebo únik smrtelného oxidu uhelnatého.** Montáž jen podle návodu výrobce a s originálními díly. Pro web: odkázat na návod, nedávat vlastní zkratky. | Webasto, úvodní varování (s. 1) | O (kopie) |
| TO-8 | **Hlásič CO pro obytné vozidlo:** norma pro pevně instalované hlásiče CO v rekreačních vozidlech a plavidlech je EN 50291-2 (doplňuje EN 50291-1). Výběr, umístění a údržbu popisuje EN 50292. Umístění podle návodu výrobce hlásiče. | Rozsah EN 50291-2:2019 (BSI): https://knowledge.bsigroup.com/products/electrical-apparatus-for-the-detection-of-carbon-monoxide-in-domestic-premises-electrical-apparatus-for-continuous-operation-in-a-fixed-installation-in-recreational-vehicles-and-similar-premises-including-recreational-craft-additional-test-1 ; EN 50292 (BSI) | N (rozsah S) |
| TO-9 | **Plyn (LPG):** instalaci v obytných vozidlech upravuje EN 1949 (aktuálně EN 1949:2021, ČSN EN 1949+A1 je zrušená). Regulátor podle EN 12864, těsnost se nezkouší plamenem (K-LEKCE-0047). Web jen odkazuje na odborníka, nepopisuje postup. | ČSN EN 1949+A1 (stav „zrušena“): https://www.tzb-info.cz/normy/csn-en-1949-a1-2013-09 ; STN EN 1949:2022: https://normy.normoff.gov.sk/norma/134407 ; K-LEKCE-0047 | N, S |
| TO-10 | **Revize plynu v ČR: povinnost pro soukromé obytné vozidlo jsem nedoložil.** Nařízení vlády 191/2022 Sb. o vyhrazených plynových zařízeních vyjímá „palivové nádrže a plynové motory dopravních prostředků“ (§ 5 odst. 2 písm. n) a samostatné hořáky do 10 kW včetně kempinkového vybavení (písm. k). Obecné lhůty v § 19 (kontrola jednou ročně, provozní revize jednou za 3 roky) platí pro vyhrazená zařízení. Zda pod ně spadá rozvod LPG v obytném voze, z textu nevyplývá. Pro srovnání: v Německu TÜV NORD uvádí výměnu regulátorů a hadic nejpozději 10 let od výroby (německá praxe, v ČR neplatí). | NV 191/2022 Sb. (tzb-info): https://www.tzb-info.cz/pravni-predpisy/narizeni-c-191-2022-sb-o-vyhrazenych-technickych-plynovych-zarizenich-a-pozadavcich-na-zajisteni-jejich-bezpecnosti ; TÜV NORD: https://www.tuev-nord.de/en/services/audit-and-expertise/gas-testing-for-caravans-and-mobile-homes/ | O (NV), S (TÜV) |

### Levné čínské klony naftových topení

- **Laboratorní test (ADAC, TÜV, DEKRA) jsem nenašel.** Nalezený test ICCT se týká užitkových vozidel a emisí, ne bezpečnosti, takže pro web nestačí.
- Rizika lze zatím popsat jen nepřímo, jako odchylku od požadavků výrobců a předpisu: neznámý původ a shoda s předpisem EHK OSN č. 122 (homologace topení), návod bez pravidel pro sání a výfuk (TO-1 až TO-4), dodaná výfuková trubka nebo nádrž, které nesplňují TO-3, a chybějící servisní dokumentace (TO-5, TO-7).
- **Pro web:** bez zdroje neříkat „nebezpečné“. Lze říct „ověřte homologaci a postupujte podle pravidel výše“. Zda STK při přestavbě vyžaduje homologaci topení, je otázka pro Radka a ministerstvo dopravy.

### Typické chyby

- Sání z interiéru nebo z prostoru pod podlahou s výfukem (TO-1).
- Výfuk pod oknem, dveřmi nebo větrací mřížkou, nebo vedle sání (TO-2).
- Prodloužený výfuk bez izolace a spádu, vodorovně zakončený výfuk (TO-3, TO-4).
- Topení celé léto bez spuštění, staré palivo v samostatné nádrži (TO-5).
- Bez hlásiče CO, nebo s hlásičem do bytu místo hlásiče pro obytná vozidla (TO-8).
- Plyn svépomocí bez odborníka (TO-9).

### Návrh nástrojů

1. **Potřebný topný výkon** (navazuje na kap. 2).
   - Vstupy: ztráta prostupem z kalkulačky skladby (W), objem interiéru, intenzita větrání (zadá uživatel nebo odborník), nejnižší venkovní teplota.
   - Výstupy: potřebný výkon ve W a porovnání s rozsahem výkonu topení z karty (např. Autoterm AIR-2D 0,8–2 kW).
   - Data: karta pro každý model topení (výkon, spotřeba paliva a elektřiny z návodu). Měrná tepelná kapacita vzduchu jako fyzikální konstanta (karta).
2. **Spotřeba topení za noc.**
   - Vstupy: model (karta), počet hodin, průměrný stupeň výkonu.
   - Výstupy: litry nafty nebo kg plynu a Ah z baterie. Ah se předávají kalkulačce soběstačnosti a baterie.
   - Data: Autoterm AIR-2D má v technických údajích palivo 0,10–0,24 l/h a příkon 10–29 W (tabulka je v PDF rozházená, při zakládání karty ověřit přiřazení řádků). K tomu K-VYROBCE-0106 až 0108.
3. **Kontrolní seznam montáže naftového topení** (bez výpočtu): TO-1 až TO-7 se zdrojem u každého bodu a s odkazem na návod konkrétního výrobce.

### Nedoloženo

- Nezávislý test levných klonů (bezpečnost, CO).
- Text předpisu EHK OSN č. 122 (příloha s pravidly instalace).
- Povinnost revize LPG v soukromém obytném voze v ČR a podle čeho se dělá (TPG). Banky.cz cituje vyhlášku 85/1978 Sb., to není zdroj.
- Návod výrobce hlásiče CO pro obytná vozidla (umístění, životnost).
- Evropské vydání návodu Webasto (máme severoamerické).

---

## 5. Hmotnost a nápravy

### Osvědčené postupy

| # | Postup (vlastními slovy) | Zdroj (URL + místo) | Stav |
| --- | --- | --- | --- |
| HM-1 | **Pojmy podle předpisu EU:**<br>– *Provozní hmotnost* je vozidlo s nádrží plnou aspoň na 90 %, s řidičem 75 kg, s kapalinami a standardní výbavou.<br>– *Skutečná hmotnost* je provozní hmotnost plus volitelná výbava namontovaná na konkrétním voze.<br>– *Užitečná hmotnost* (pay-mass) je největší technicky přípustná hmotnost minus provozní hmotnost, minus cestující a minus volitelná výbava.<br>– *Největší technicky přípustná hmotnost na nápravu* je největší dovolené statické svislé zatížení nápravy. | nařízení (EU) č. 1230/2012, čl. 2 body 4a, 5, 6, 7, 13, 19, 20 a 21 (kopie legislation.gov.uk): https://www.legislation.gov.uk/eur/2012/1230/article/2 . Od 6. 7. 2022 zrušeno a převzato do prováděcího nařízení (EU) 2021/535, příl. XIII: https://eur-lex.europa.eu/eli/reg_impl/2021/535/oj | O (1230), S (2021/535; EUR-Lex automatu nevrací text) |
| HM-2 | **Údaje z technického průkazu a osvědčení o registraci.** Kódy jsou harmonizované: F.1 je největší technicky přípustná hmotnost, F.2 největší povolená hmotnost v provozu v členském státě, G provozní hmotnost. Dovolené zatížení náprav uvádí technický průkaz. Kódy ověřit v textu směrnice. | směrnice Rady 1999/37/ES, příl. I: https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:31999L0037 | N |
| HM-3 | **Po přestavbě vůz zvažte: celkově i po nápravách, s plnými nádržemi.** Provozní hmotnost v průkazu platí pro vůz bez vestavby. Skutečná hmotnost je hmotnost konkrétního vozu (HM-1). | definice „skutečná hmotnost“ (HM-1). Postup vážení: nedoloženo (podklady výrobce vozu pro nástavbáře) | O (definice) |
| HM-4 | **Zatížení náprav z polohy nákladu (momentová rovnováha):** zadní náprava nese Σ(m × x) ÷ rozvor, přední nese zbytek. x je vzdálenost těžiště položky od přední nápravy směrem dozadu. Položka za zadní nápravou má x větší než rozvor a přední nápravu odlehčuje. Každá náprava musí zůstat pod svou mezí z průkazu a celek pod F.2. Počítá kód. | fyzika (statika). Jako příklad uvedené vzorce je Engineers Edge: https://www.engineersedge.com/power_transmission/truck_and_car_axle_load_equations_14731.htm | S (pro web nahradit podkladem výrobce vozu) |
| HM-5 | **Přestavba na obytný automobil se schvaluje,** změna hmotnosti je součástí dokumentace přestavby. | K-LEKCE-0029 (§ 73 a 74 zákona 56/2001 Sb.) | karta |
| HM-6 | **Minimální užitečná hmotnost obytného automobilu pro uživatele** je normovaná v EN 1646-2 (osoby, osobní věci, voda, plyn). Vzorec ověřit v textu normy, pro vlastní vestavbu je to jen měřítko. | EN 1646-2 | N |
| HM-7 | **Kapaliny a plyn přepočítávat na kg:** voda 1 l ≈ 1 kg. Hustota nafty podle EN 590. Hmotnost plné a prázdné lahve na propan-butan od dodavatele lahve. | EN 590 (hustota), údaje dodavatele lahví | N |

### Typické chyby

- Počítat s provozní hmotností z průkazu místo se skutečnou po vestavbě (HM-1, HM-3).
- Hlídat jen celkovou hmotnost a ne nápravy. Těžké věci za zadní nápravou (nádrž, kola, garáž) přetíží zadní nápravu a odlehčí přední (HM-4).
- Zapomenout na plné nádrže (vody, nafty, plynu), na posádku a na příslušenství na střeše.
- Zaměnit F.1 a F.2 (HM-2).

### Návrh nástrojů

1. **Hmotnost a nápravy.**
   - Vstupy z průkazu: F.1, F.2, dovolené zatížení přední a zadní nápravy, rozvor.
   - Vstupy z vážení: přední a zadní náprava zvlášť. Kdo nevážil, zadá provozní hmotnost z průkazu a nástroj upozorní, že je to odhad.
   - Seznam položek: hmotnost a vzdálenost od přední nápravy. Osoby s výchozími 75 kg podle definice řidiče, které uživatel může přepsat. Voda z kalkulačky vody, nafta, plyn, baterie, výbava, střecha.
   - Výstupy: celková hmotnost a rezerva vůči F.2, zatížení každé nápravy a rezerva, podíl přední nápravy, varování při překročení. Režim „co když“ (přesun položky, plná a prázdná nádrž).
   - Data a karty: K-HMOT definice (HM-1), kódy průkazu (HM-2), vzorec náprav (HM-4) s ručním příkladem v kartě, hustoty kapalin (HM-7).
2. **Rozpočet hmotnosti vestavby** (před stavbou): kategorie materiálu (izolace z kap. 2 jako m² × plošná hmotnost z technického listu, nábytek, baterie z karty, nádrže) → odhad, kolik zbude na posádku a zavazadla.

### Nedoloženo

- Text 2021/535 příl. XIII, včetně tolerance deklarované hmotnosti a případných zvláštních pravidel pro obytné automobily (EUR-Lex automatu nevrací text).
- Podklady výrobců dodávek pro nástavbáře (Ducato, Sprinter, Transit, Crafter): nejmenší zatížení přední nápravy, těžiště, výpočet náprav.
- Postup a místa vážení v ČR (certifikované váhy), pravidla STK pro vážení při přestavbě.

---

## Souhrn pro hlavní vlákno

**Nejsilnější zdroje (otevřené, výrobce nebo úřad):**

- LiFePO4: Victron Lithium NG (instalace a provoz), EVE LF280K (kopie), Orion AN2462, REC Q, test promobil.
- Izolace: Isover Woodsil, ETA Styrodur.
- Voda: Fiamma Aqua 8 (kopie), Truma Combi (kopie), Thetford C2–C4.
- Topení: Webasto a Autoterm (kopie).
- Hmotnost: nařízení 1230/2012 čl. 2, NV 191/2022 Sb. (k plynu).

**Návrh nových rodin karet** (názvy jen návrh, ID přidělí hlavní vlákno):

- K-LFP: LFP-1 až LFP-10 a test promobil.
- K-IZOL: tabulka materiálů, IZ-1 až IZ-6.
- K-VODA: VO-1 až VO-8.
- K-TOP: TO-1 až TO-8 a TO-10.
- K-HMOT: HM-1, HM-2, HM-4, HM-7.

Nejdřív u všech řádků se stavem S otevřít zdroj (Armacell, Kingspan, Thermafleece, Vaisala EN, Shurflo, Reich).

**Pořadí nástrojů podle užitku a připravenosti dat:**

1. Hmotnost a nápravy: data jsou z průkazu uživatele, zdroj potřebujeme jen pro definice a vzorec.
2. Nastavení nabíječe a BMS pro LiFePO4: navazuje na existující karty.
3. Rosný bod: jeden vzorec, čeká na ověření konstant.
4. Odstávka baterie.
5. Voda na cestu a čerpadlo: jištění už pokrývá kalkulačka průřezu.
6. Skladba stěny s topným výkonem: nejvíc dat, potřebuje rozhodnutí odborníka ke zjednodušení Glaserovy metody.

## Otázky pro Radka

1. **DIY baterie z článků:** má web dávat postup sestavení (rám, moment, top balancing), nebo jen „co hlídat a kdy to nechat odborníkovi“?
2. **Výchozí nabíjecí napětí pro DIY 4S:** 14,0 V (REC 3,50 V na článek), 14,2 V (Victron) a 14,6 V (strop článku EVE). Kterou hodnotu použít jako výchozí a jakou rezervu nechat k vypnutí BMS přepětím?
3. **Skladování:** jak laikovi podat rozpor mezi „článek na 30–50 %“ (EVE) a „hotová baterie plná, nebo udržovaná“ (Victron)?
4. **Plyn:** bude web dávat kromě „instalace a kontrola jen odborník“ i něco dalšího? Kdo v ČR ověří, zda a jak se revize LPG v soukromém obytném voze vyžaduje?
5. **Levná naftová topení:** jak to podat bez laboratorního testu? Potřebujeme stanovisko STK nebo ministerstva dopravy k homologaci topení (EHK OSN č. 122) při přestavbě.
6. **Produkce vlhkosti na osobu:** který zdroj je pro nás přijatelný (ASHRAE, BS 5250, ČSN 73 0540-3), aby šlo spočítat větrání?

## Zdroje (otevřené nebo nalezené 29. 11. 2026)

- Victron Energy, Lithium NG 12,8 V – Installation: https://www.victronenergy.com/media/pg/Lithium_NG_battery_12,8_V/en/installation.html (O)
- Victron Energy, Lithium NG 12,8 V – Operation: https://www.victronenergy.com/media/pg/Lithium_NG_battery_12%2C8_V/en/operation.html (O)
- EVE Energy, LF280K Product Specification LF280K-72174 Ver. A (kopie): https://akkudoktor.net/uploads/short-url/maYfKTLNOcRNqlYZNRluaz43RTL.pdf (O)
- EVE Energy, LF280N Product Specification (kopie, jen pro srovnání skladování a samovybíjení): https://akkudoktor.net/uploads/short-url/2vo4dBRggjXOlkkd4vD5pnKzR5w.pdf (O)
- Orion BMS (Ewert Energy Systems), AN2462 Pre-Balancing Cells: https://www.orionbms.com/?p=2462 (O)
- REC d.o.o., REC Q BMS manual (kopie v archivu Victron Community): https://communityarchive.victronenergy.com/storage/attachments/manual-for-rec-q-bms-victron-compatible.pdf (O)
- promobil, test 9 LiFePO4 v DIN pouzdře: https://www.promobil.de/zubehoer/lithium-batterie-test-neun-akkus-im-din-gehaeuse/ (O)
- Renogy, self-heating vs low temperature protection: https://www.renogy.com/blogs/buyers-guide/self-heating-vs-low-temperature-protection-lithium-battery (S)
- Armacell, AF/ArmaFlex Evo technical specs (en-GB): https://www.armacell.com/en-GB/product/technical-specs/afarmaflex-evo (S, 403)
- Isover, technický list Woodsil: https://www.isover.cz/dokumenty/technicke-listy/tl-isover-woodsil-en.pdf (O)
- DIBt, ETA-19/0120 Styrodur (5. 3. 2026): https://www.dibt.de/pdf_storage/2026/ETA-19!0120(8.12.01-21!25)e.pdf (O)
- Kingspan, Thermawall TW55 brochure: https://kingspan.com/content/dam/kingspan/kil/products/thermawall-tw55-gb-and-ireland/kingspan-thermawall-tw55-brochure-en-ie.pdf (S)
- Thermafleece CosyWool DoP (kopie): https://www.roofgiant.com/resources/files/thermafleece-cosywool-dop.pdf (S)
- Vaisala, Humidity Conversion Formulas: https://www.vaisala.com/sites/default/files/documents/Humidity_Conversion_Formulas_B210973JA-F.pdf (S)
- Fiamma, Aqua 8 návod (kopie): https://vancore.fr/wp-content/uploads/notice-fiamma-aqua-8-7L-10L.pdf (O)
- Truma, Combi – operating instructions s. 8 (kopie): https://www.manualslib.com/manual/1743740/Truma-Combi.html?page=8 (O)
- Thetford, Cassettes C2/C3/C4 – Instructions for use: https://www.thetford.com/app/uploads/2024/09/UM_Cassettes_C2-C3-C4.pdf (O)
- Webasto, Air Top 2000 STC Installation Manual (kopie, N.A.): https://www.vanlifeoutfitters.com/wp-content/uploads/2021/12/webasto-airtop-2000-stc-installation-manual.pdf (O)
- Autoterm, AIR-2D/4D/8D/9D User's manual v06-2021 (kopie): https://nakatanenga.de/media/11/e1/cb/1693557221/air-en-installation-manual-v06-2021.pdf (O)
- NV 191/2022 Sb. (tzb-info): https://www.tzb-info.cz/pravni-predpisy/narizeni-c-191-2022-sb-o-vyhrazenych-technickych-plynovych-zarizenich-a-pozadavcich-na-zajisteni-jejich-bezpecnosti (O)
- ČSN EN 1949+A1 (tzb-info): https://www.tzb-info.cz/normy/csn-en-1949-a1-2013-09 (S); STN EN 1949:2022: https://normy.normoff.gov.sk/norma/134407 (S)
- TÜV NORD, Gasprüfung: https://www.tuev-nord.de/en/services/audit-and-expertise/gas-testing-for-caravans-and-mobile-homes/ (S)
- BSI, EN 50291-2 a EN 50292 (rozsah): https://knowledge.bsigroup.com/products/electrical-apparatus-for-the-detection-of-carbon-monoxide-in-domestic-premises-electrical-apparatus-for-continuous-operation-in-a-fixed-installation-in-recreational-vehicles-and-similar-premises-including-recreational-craft-additional-test-1 (S)
- Nařízení (EU) č. 1230/2012, čl. 2 (legislation.gov.uk): https://www.legislation.gov.uk/eur/2012/1230/article/2 (O)
- Prováděcí nařízení (EU) 2021/535: https://eur-lex.europa.eu/eli/reg_impl/2021/535/oj (S)
- Směrnice 1999/37/ES: https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:31999L0037 (N)
