# Čtenář laik: vybavení, zapojení, tisk, LiFePO4 (29. 11. 2026)

**Persona:** přestavuji si dodávku, o elektřině vím málo. Pracuji z vozu (notebook, monitor, Starlink, kávovar, lednice), topím naftou.
**Web:** http://127.0.0.1:4321, šířka 1024 px (běžný notebook), kontrolně 1440 px a mobil 375 px.
**Celkem:** S POTÍŽEMI (asi 30 kroků). Všech 5 úkolů jsem dokončil, ale výsledku soběstačnosti a kontrolnímu seznamu nevěřím úplně.

## Co jsem zjistil (odpovědi na úkoly)

1. **Soběstačnost** (Praha, 200 Ah, 300 Wp, sestava „Práce z vozu“): v **červenci 4 dny** (přesněji asi 4,1 dne), v **lednu 1 den** (asi 1,8 dne). Nejvíc spotřebuje **kompresorová lednice** (540 Wh v létě, 270 Wh v zimě), po ní notebook (260 Wh), satelitní internet (210 Wh) a „Měnič naprázdno (malý)“ (192 Wh). V zimě má naftové topení 200 Wh.
2. **Úprava vybavení:** lampičky 2× → 4×, LED bodovky 8× → 7×. Tři USB-C zásuvky už v sestavě byly („Zásuvka USB-C 100 W – přidáno 3×“). Spotřeba je potom 1 627 Wh v létě a 1 461 Wh v zimě.
3. **Zapojení:** 9 okruhů z 16, po sloučení světel 8. Měnič má 1 272 W (kabel 50 mm², pojistka 150 A), hlavní pojistka u baterie 225 A („typicky Class T“), kabel od baterie 95 mm². U okruhů: topení 15 A / 1,5 mm², lednice 15 A / 4 mm², internet 5 A / 1 mm², router 1 A / 0,5 mm², světla po sloučení 3 A / 0,5 mm², ventilátor 2 A / 0,5 mm², čerpadlo 5 A / 1,5 mm², zásuvky 12 V a USB 35 A / 6 mm². Nákupní seznam uvádí kabely v metrech a pojistky v kusech.
4. **Tisk:** tlačítko otevře systémové okno tisku. Kontrolní seznam čtu, ale z velké části mu nerozumím (podrobnosti níž).
5. **LiFePO4:** absorpce 14,2 V po dobu 2 h, float 13,5 V, teplotní kompenzaci vypnout (0 mV/°C), nabíjení blokovat pod 5 °C, všechny nabíječe dohromady nejvýš 50 A. Příručka vysvětluje proč.

## Kde jsem se zasekl nebo čemu nevěřím (od nejzávažnějšího)

### 1. Soběstačnost si ve výsledku odporuje (VYSOKÁ, nevěřím)
- **Kde:** výsledek → blok „Za průměrný den“.
- **Co vidím:** „Ze slunce 1 071 Wh“ a „Spotřeba 800 Wh“. Slunce tedy vypadá na víc než spotřeba. Hned pod tím ale stojí: „Pozor. V průměru tohoto měsíce chybí za den asi 556 Wh: spotřeba je vyšší, než dodá solár a jízda.“ Moje vybavení přitom podle souhrnu spotřebuje 1 625 Wh za den. V lednu je to stejné: „Ze slunce 168 Wh“, „Spotřeba 800 Wh“.
- 800 Wh je číslo z režimu „Jedním číslem“, který jsem opustil. Zůstalo vidět, i když počítám podle spotřebičů. Stejné je to na šířce 1024 i 375 px.
- **Dopad:** dvě různá čísla spotřeby a proužky, které ukazují opak textu. Nevím, kterému číslu věřit.

### 2. Zapojení na počítači: seznam spotřebičů je nečitelný (VYSOKÁ)
- **Kde:** `/cs/zapojeni/`, sloupec „3 Co napájíte“ → „Vaše vybavení“. Jde o šířku 1024 px a také 1440 px.
- **Co vidím:** sloupec je široký asi 180 px a názvy se lámou uprostřed slov: „7× L / ED / bod / ovka“, „4× L / amp / ička / na / čten / í“, „Stře / šní / vent / ilát / or“, „Měnič naprázdno (malý)“ rozlámaný skoro po písmenech, „okru / h: Zásu / vky 12 V a USB“. Text „3× Zásuvka USB-C 100 W · jmenovitý výkon pro okruh (spotřebu počítají spotřebiče)“ přetéká z karty přes odkaz „Upravit“.
- Při šířce 1024 px je stránka širší než okno (1 274 px), takže se dá posouvat do stran a levý okraj obsahu mizí.
- Na mobilu 375 px je seznam v pořádku.

### 3. Mám měnič, nebo ne? (VYSOKÁ, nerozumím)
- **Kde:** zapojení, pod seznamem vybavení.
- **Co vidím:** text „Měnič pro spotřebiče 230 V. Podle vašich spotřebičů 230 V: trvale aspoň 1 272 W, krátce 1 272 W. Průvodce měnič do schématu přidal sám.“ Pod ním je **nezaškrtnuté** políčko „Měnič na 230 V (kávovar, notebook, indukce)“, ale ve schématu měnič 1 272 W je.
- Proč je v popisku „notebook“, když můj notebook jede přes USB-C z 12 V?
- „Trvale 1 272 W, krátce 1 272 W“: stejné číslo dvakrát. Měnič s výkonem 1 272 W v obchodě nekoupím. Nevím, jestli mám vzít 1 500 W, nebo 2 000 W.

### 4. Tisk pro elektrikáře (STŘEDNÍ až VYSOKÁ)
- Po kliknutí na „Vytisknout schéma ke kontrole“ se otevřelo systémové okno tisku. Karta potom přestala reagovat a nešla zavřít ani klávesou Escape. Možná to způsobilo moje testovací prostředí, kde byl panel prohlížeče skrytý. Berte to jako nepotvrzené.
- Na stránce jsou **dvě tlačítka tisku s různým popisem**:
  - hlavní „Vytisknout schéma ke kontrole“ slibuje: „Vytiskne blokové schéma, tabulku vedení a tento kontrolní seznam na A4“;
  - v blokovém schématu „Vytisknout schéma“ slibuje: „Tiskne se na A4 na šířku, jen schéma a tabulka kabelů.“
- Nevím, které z nich dát elektrikáři.

### 5. Kontrolnímu seznamu nerozumím a částečně mu nevěřím (STŘEDNÍ)
- U věcí, které nemám a které **průvodce do schématu přidal sám**, píše „V POŘÁDKU“: „Hlavní vypínač u baterie odpojí celou instalaci“, „Bočník monitoru baterie je na mínusu baterie“, „Panely jdou do regulátoru přes odpojovač“. Čtu to tak, že je to u mě v pořádku, ale nic z toho nemám koupené.
- „V POŘÁDKU: Podle tabulky výrobce spotřebiče (rozběh a špičky): Pojistková skříňka → Kompresorová lednice (45 W), Pojistková skříňka → Vodní čerpadlo (41 W).“ Nepoznám, co přesně je v pořádku.
- „Všech 14 kabelů má pojistku…“, ale v tištěné tabulce je 16 kabelů (W1–W16). Až později jsem pochopil, že dva kabely jsou bez pojistky.
- „Zadejte v kroku 1 trvalý proud BMS z datasheetu baterie“: nevím, co to je ani kde to najdu.
- „Přípojku 230 V, chránič s jističem a zásuvky zapojí… elektrikář“: nevím, co je chránič s jističem.
- Lednice 45 W má pojistku 15 A a kabel 4 mm², topení 100 W má 15 A a jen 1,5 mm². Vysvětlení „podle výrobce (Secop, Lilie)“ jsem našel až pod tabulkou kabelů.

### 6. Pod 0 °C, nebo pod 5 °C? (STŘEDNÍ, nevěřím)
- Soběstačnost (leden) a kontrolní seznam zapojení píšou: „LiFePO4 se pod 0 °C nesmí nabíjet.“
- Nastavení LiFePO4 píše: „Nabíjení blokovat pod 5 °C (teplota článků).“
- Rozdíl vysvětluje až příručka („U jednoho výrobce je to +5 °C, u článků často 0 °C“). V kalkulačkách to nevidím, takže nevím, co nastavit.

### 7. Po návratu je moje práce pryč (STŘEDNÍ)
- Na soběstačnost jsem se vrátil přes menu „Kalkulačky“. Seznam spotřebičů zmizel, zůstalo jen číslo 1 627 Wh v režimu „Jedním číslem“. Po přepnutí na „Podle spotřebičů“ se objeví „Prázdná dodávka spotřebuje 0 Wh. Vydrží věčně, jen kafe nebude.“
- Zapojení otevřené přes menu začíná zase s výchozím vybavením. Moje sloučená světla jsou pryč.
- Nastavení LiFePO4 nepřevzalo moje nabíječe: v zapojení mám MPPT 30 A, tady je předvyplněno 20 A.

### 8. Soběstačnost na šířce 1024 px: přes sebe psaný text v kartách (STŘEDNÍ)
- **Kde:** „Vaše vybavení“, sloupec karet vlevo vedle souhrnu „Spotřeba vybavení“.
- **Co vidím:** „2× Nabíjení telefo**80 Wh**“, „8× LED bodovk**54 Wh**“, „na čten**18 Wh**“, „Střešní ventilátor **0 Wh Upravit**“ přes sebe. Popis USB-C zásuvky vytéká z karty.
- Na 1440 px a 375 px je to v pořádku.

### 9. Mobil: k výsledku je to daleko (STŘEDNÍ)
- Na 375 px začíná výsledek asi 11 000 px pod horním okrajem stránky, to je asi 13 obrazovek. Po každé změně spotřebiče musím daleko dolů, abych viděl, kolik dní vydržím.
- Na první obrazovce je jen menu, upozornění „Zkušební verze“ a 6 kroků cesty. Nadpis „Soběstačnost“ je až úplně dole.

### 10. Nevím, kde v „Cestě k elektrice“ jsem (STŘEDNÍ)
- Soběstačnost ukazuje „Krok 3 z 6, Nabíjení“, i když jsem začal počítat spotřebu.
- Nastavení LiFePO4 i příručka ukazují „Krok 1 z 6, Spotřeba“ a dole „Další krok: Baterie“.
- U LiFePO4 nabízí „K tomuto kroku si přečtěte“ indukci, klimatizaci a lednici. S nastavením nabíječky to nesouvisí.

### 11. Spotřebiče, které nepoznám (NÍZKÁ až STŘEDNÍ)
- Hledání „starlink“ najde „Satelitní internet malý (35 W · 12 V)“ a „Satelitní internet velký (88 W · 230 V přes měnič)“. Nevím, který je můj Starlink.
- Sestava „Práce z vozu“ přidala „Mobilní router LTE“, který nemám. V sestavě jsem ho nechal.
- „Měnič naprázdno (malý) 8 W · 24 h denně, 192 Wh“ je čtvrtý největší žrout. Nechápu, proč měnič bere proud, když nic nezapínám.
- U kávovaru „velký, běží sám“: nevím, co to znamená.

### 12. Drobnosti (NÍZKÁ)
- V tmavém výsledkovém boxu stojí samotné „⚠ Pozor“ bez textu.
- „Sloučit světla do jednoho okruhu“ po kliknutí jen zmizí, bez potvrzení. Že se to povedlo, jsem ověřil až v pojistkové skříňce: „7× LED bodovka, 4× Lampička na čtení: 20,7 W, pojistka 3 A“.
- V úpravě světla je u pole „Hodin denně“ věta „Na jedno světlo; v kalkulačce násobit počtem světel.“ Mám to násobit já?
- „Schéma je širší než obrazovka: posuňte ho prstem do strany.“ Tohle se ukazuje i na počítači.
- Spotřeba „3× Zásuvka USB-C 100 W“ je jen „–“ a popis „jmenovitý výkon pro okruh (spotřebu počítají spotřebiče)“. Nevím, jestli se zásuvky započítávají.
- V příručce LiFePO4 je na konci řádek „Označení podkladů: K-LFP-0001, … K-LEKCE-0003“. Ty kódy mi nic neříkají.

## Slova, kterým jsem nerozuměl
Wp (vysvětlené až ve slovníčku na zapojení), booster, přípojnice, bočník, Ω ve schématu, Class T, MIDI/MEGA pojistka, nožová pojistka, lisovací oka, D+, BMS, trvalý proud BMS, datasheet, chránič s jističem, úbytek, jmenovitý výkon pro okruh, absorpce/bulk, float/storage, teplotní kompenzace 0 mV/°C, 0,25 C / 0,3 C / 0,5 C, Victron NG, promobil, článek EVE, kgf, prizmatické články, B-grade.

## Co šlo hladce
- Sestava „Práce z vozu“ jedním klepnutím sedla na můj případ: naftové topení, lednice, notebook, monitor, internet i kávovar už v ní byly.
- Úprava počtu kusů tlačítky + / − a odkazy „Upravit“ / „Hotovo“ jsou jednoduché. Ve vyhledávání „přidáno 3×“ jsem hned viděl, že USB-C zásuvky už mám.
- Hledání „starlink“ satelitní internet našlo.
- Počet dní velkým číslem, seznam „Kdo nejvíc spotřebuje“ a věta „Bez spotřebiče ‚Kompresorová lednice‘ byste vydrželi celý měsíc.“ jsou srozumitelné. Pomohla i bilance po měsících a varování před mrazem v lednu.
- „Do zapojení“ převzalo vybavení („Převzato ze soběstačnosti: 15 položek vybavení.“).
- Nabídka „Světla jsou v 2 okruzích. Stačí jeden okruh…“ přišla sama, přesně jak jsem chtěl.
- Pojistková skříňka (okruh, pojistka a kabel na jednom řádku) a nákupní seznam (metry kabelu, kusy pojistek) jsou konkrétní. S tím se dá jít do obchodu.
- Slovníček dole na stránce zapojení.
- Nastavení LiFePO4 dává velká čísla 14,2 V / 13,5 V / 2 h a tabulku po jednotlivých nabíječích. Na mobilu se tabulka přeskládá do karet. Příručka je čtivá a vysvětluje proč.
- Na mobilu 375 px žádná ze čtyř stránek nejde posouvat do stran.

## Co bych čekal jinak
- Aby výsledek ukazoval stejnou spotřebu, jakou mám v seznamu vybavení.
- Aby měnič měl jednu jasnou odpověď: mám ho, nebo ne, a jaký mám koupit.
- Aby bylo poznat, které položky kontrolního seznamu jsou věci, co si musím ještě koupit, a které už opravdu splňuji.
- Jedno tlačítko „pro elektrikáře“ s jedním popisem toho, co se vytiskne.
- Aby moje sestava zůstala uložená, když přejdu jinam a vrátím se.
- Aby se mezní teplota nabíjení na všech stránkách shodovala, nebo aby u každé bylo vidět proč se liší.
