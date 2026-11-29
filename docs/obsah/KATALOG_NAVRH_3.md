# Návrh rozšíření katalogu spotřebičů, dávka 3 (zásuvky, světla, nabíjení)

Rešeršér, 29. 11. 2026. Karty K-SPOTR-0053 až K-SPOTR-0059 (stav `navrh`) pro výběr vybavení. Tento soubor ani karty nemění `packages/data/src/spotrebice.json`, `index.ts` ani `docs/karty/PREHLED.md`; sloučení dělá hlavní vlákno.

## Co je potřeba rozhodnout v datech (pro hlavní vlákno)

1. **Zásuvky** (`vybava.kategorie: zasuvky`, `pripojeni: zasuvka`): `prikonW` = jmenovitý výkon pro návrh okruhu. U USB je to výstup zásuvky; vstup ze 12 V je o ztráty převodníku vyšší a **účinnost žádný výrobce v našich zdrojích neuvádí**. Proud ze 12 V v tabulce je proto dolní mez (výstup / 12 V). Návrh `navrhOkruhu`: `zasuvky12` pro 12 V, `usb` pro USB.
2. **Klidový odběr USB zásuvky:** buď `pohotovostW` u zásuvky (engine by ho násobil 24 h, i když zásuvka sama má 0 Wh), nebo samostatná položka `usb-zasuvka-klid` ve skupině `staly-odber`. Jen jedno z toho, jinak se započítá dvakrát.
3. **LED pásek** má hodnotu na metr. Buď `ks` = metry, nebo položka „1 m pásku“.
4. **Pojistka nejvýš na jmenovitý proud zásuvky** (K-SPOTR-0053) je bezpečnostní pravidlo. Pokud z něj bude kontrola (varování nebo blok), patří na kartu třídy A.
5. **Tip, ne číslo:** USB-C zásuvka bez zvyšujícího měniče dá z 12 V nejvýš 36 W (12 V × 3 A, Scanstrut, Philippi). Notebook chce 20 V; pro něj je potřeba zásuvka se „step-up“ nebo „buck-boost“ (K-SPOTR-0054).
6. **Doporučení výrobce pro průřez:** tigerexped convertiger 100 (USB-C 100 W) uvádí pro 12 V: 4 m → 2,5 mm², 7 m → 4 mm², 10 m → 6 mm² (délka tam i zpět). Kandidát na `doporuceni-vyrobcu.json` (karta K-VYROBCE), zde nezaloženo.

## Zásuvky

Napájení: `12V`, `12/24V`, `230V`. Rozsah je `[min, max]`. Jmenovitý W = co zásuvka dá; proud ze 12 V = jmenovitý W / 12 V (u USB bez ztrát převodníku).

| id | skupina | nazev | napajeni | prikonW | rozsahW | spickaW | pohotovostW | jmenovitýW | proud ze 12 V | poznamka | karta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| zasuvka-12v | elektronika | Zásuvka 12 V (zapalovač) | 12V | 192 | [192, 240] | null | null | 192 | 16 A | Jen pro návrh okruhu. Zásuvky snesou 16–20 A; okruh jistěte nejvýš na proud zásuvky. Zástrčky spotřebičů bývají 8–16 A. | K-SPOTR-0053 |
| zasuvka-usb-c-60 | elektronika | Zásuvka USB-C 60 W | 12V | 60 | [60, 60] | null | 0,06 | 60 | 5,0 A | 20 V × 3 A. Z 12 V jen se zvyšujícím měničem; bez něj nejvýš 36 W. Vstup je o ztráty vyšší. | K-SPOTR-0054 |
| zasuvka-usb-c-100 | elektronika | Zásuvka USB-C 100 W | 12V | 100 | [100, 100] | null | 0,13 | 100 | 8,3 A | 20 V × 5 A, jen s kabelem 5 A (e-marker); jinak 60 W. Plný výkon od 11,8 V (8,5 A). Doložen jeden model. | K-SPOTR-0054 |
| zasuvka-usb-a-dvojita | elektronika | Dvojitá zásuvka USB-A | 12V | 25 | [15, 25] | null | 0,036 | 25 | 2,1 A | 2 × 2,5 A při 5 V, trvale 2 × 2,2 A (22 W). Slabší typy 2 × 1,5 A (15 W). | K-SPOTR-0055 |

## Ostatní položky

| id | skupina | nazev | napajeni | prikonW | rozsahW | spickaW | pohotovostW | poznamka | karta |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| usb-zasuvka-klid | staly-odber | USB zásuvka bez zátěže (klidový odběr) | 12V | 0,06 | [0,01, 0,24] | null | 0,06 | Na jednu trvale zapojenou zásuvku, asi 1,4 Wh denně (nejvýš 5,8 Wh). Zásuvka za vypínačem nebere nic. | K-SPOTR-0055 |
| lampicka-cteci | elektronika | LED lampička na čtení 12 V | 12V | 2,2 | [1, 2,2] | null | null | Na jednu lampičku. | K-SPOTR-0056 |
| led-pasek | elektronika | LED pásek 12 V (1 m) | 12V | 4,8 | [4,8, 9,6] | null | null | Na metr: 60 LED/m 4,8 W, 120 LED/m 9,6 W; násobte délkou. Plný jas. | K-SPOTR-0057 |
| nabijeni-tabletu | elektronika | Nabíjení tabletu (USB-C) | 12V | 20 | [20, 20] | null | null | Výkon adaptéru, ke konci nabíjení méně. Baterie asi 29 Wh, plné nabití aspoň 1,5 h. Doložen jeden výrobce. | K-SPOTR-0058 |
| notebook-usb-c-65 | elektronika | Notebook s nabíjením USB-C 65 W | 12V | 65 | [65, 65] | null | null | Ze zásuvky USB-C 100 W (20 V, víc než 3 A); zásuvka 60 W dá nejvýš 60 W. Přes měnič a adaptér 230 V navíc ztráty měniče. Doložen jeden výrobce. | K-SPOTR-0058 |
| televize-230v | elektronika | Televize 230 V (32″) | 230V | 27 | [26, 27] | null | 0,5 | Podle energetického štítku EU (EPREL). Se síťovou pohotovostí 1,5–2 W. Přes měnič. | K-SPOTR-0059 |

Návrh `vybava`: lampička a pásek `svetla` / `pevne` / `navrhOkruhu: svetla`; tablet a notebook `nabijeni` / `usb`; televize `prace` / `230`; klidový odběr `stale`.

## Kontrola stávajících položek

- **`led-bodovka` 1,7 W (K-SPOTR-0006): sedí.** Stránka Reimo, nerezový LED spot s 24 LED (https://www.reimo.com/camping-shop/elektrik-fuer-wohnmobile-batterien/led-leuchten-12v/17093/edelstahl-led-spot-mit-24-leds), ověřena 29. 11. 2026: 12 V, 1,7 W. Beze změny.
- **`nabijeni-telefonu` 20 W (K-SPOTR-0006):** karta má zdroj výrobce (adaptér Apple 20 W). Nehledal jsem nic nového. Poznámka: horní mez 30 W stojí jen na výpisu obchodu; rozdíl je nepodstatný.

## Co nejde doložit

- **Účinnost a vstupní proud USB zásuvek při plném výkonu.** Žádný otevřený list (Pro Car, Philippi, tigerexped, Scanstrut, Offgridtec, Narva) je neuvádí. Scanstrut uvádí jen max. vstup 6 A pro celou zásuvku. Listy Blue Sea Systems a CoolGear jsou za ochranou proti robotům (Cloudflare).
- **Zásuvka 2 × 2,4 A přesně:** nenalezena v otevřeném listu; doloženo 2 × 2,5 A a 2,4 A na port.
- **Druhý výrobce** u lampičky (jen Reimo a Carbest), LED pásku (jen ISOLED), tabletu (jen Apple) a notebooku 65 W (jen HP; stránka Lenovo vrací Access Denied). Pásek 12 V 14,4 W/m (5050) nenalezen; listy LEDVANCE s 14,4 W/m jsou pro 24 V.
- **Televize 24″:** nehledáno (rozpočet). 32″ 4K Samsung S32D800UAU (33 W) je v EPREL monitor, ne televize; nezapsán.
- **Nehledáno (volitelné, rozpočet):** elektrická deka 12 V, malý odvlhčovač (Peltier) a elektrické zapalování plynového vařiče. V dávce 2 se pro ně datasheet nenašel (viz `KATALOG_NAVRH_2.md`). Nehledán ani klidový odběr nabíječek 230 V podle ekodesignu.

## Rozpočet

18 vyhledávání a asi 37 stažení stránek a PDF, z toho asi 8 neúspěšných: ochrana proti robotům a stránky, které produkty načítají skriptem. Rozpočet stránek (~25) jsem překročil hlavně kvůli zablokovaným stránkám a hledání listu s účinností USB zásuvky.
