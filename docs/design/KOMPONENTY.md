# Komponenty design systému (krok 3 zadání designu)

Komponenty jsou React (TSX) v `packages/ui/src/components/`, export z `@caravanix/ui`. Žádná nemá text natvrdo: všechny texty, včetně přístupných názvů, přicházejí jako props ze souborů jazyka (`content/cs/*.json`). Styl je v `packages/ui/src/components.css` (třídy `cx-*`), jen přes tokeny (`docs/design/TOKENY.md`).

| Komponenta | Co umí | Pravidla z kapitoly 2 |
| --- | --- | --- |
| `NumberField` | popisek nad polem, jednotka, nápověda, chyba s ikonou | `inputmode="decimal"`, přijímá čárku i tečku a mezery (`parseDecimal`), vrací text i číslo hned při psaní; `aria-invalid`, `aria-describedby` |
| `SegmentedControl` | skupina přepínačů ve vzhledu tlačítek, druhý řádek vysvětlení | `fieldset` + `legend`, nativní radio (šipky), vybraný stav výplní, ne jen barvou okraje |
| `Slider` | posuvník s hodnotou, tlačítka − a + s krokem, značky skoků, věta pod ním | jemné nastavení bez tahu, `aria-valuetext`; na úzkém okně posuvník přes celou šířku a tlačítka pod ním |
| `Button` | primární (tmavá měď), sekundární, tiché; jako `<a>` s `href` | text povinný, ikona jen s textem; 48 px |
| `ResultCard` | nadpis, tmavý displej s hlavním číslem, další hodnoty, stav, věta „co z toho plyne“, obsah pod displejem | číslo je největší prvek; roztmívání 260 ms jen při změně hodnoty, při omezeném pohybu nic; změna se ohlásí (`aria-live`) |
| `Notice` | OK / varování / blok | barva + ikona + slovo, blok silnější okraj; volitelně `role="status"` / `alert` |
| `DataTable` | titulek, číselné sloupce vpravo, zvýrazněný řádek, poznámka | pod 34 rem se řádky skládají pod sebe s popiskem sloupce, nic se neposouvá do strany; role tabulky výslovně |
| `SiteHeader` + `ThemeToggle` | značka, navigace, přepínač režimu, odkaz „Přeskočit na obsah“ | navigace se na mobilu zalomí, žádné skryté menu; přepínač funguje bez hydratace (`docs/design/TOKENY.md`, kapitola Světlý a tmavý režim) |
| `SiteFooter` | slot `notice` pro upozornění „podklad, ne revize“ (plná velikost písma), odkazy, drobný text | drobný text 14,4 px (jediná výjimka pod 15 px) |
| `cx-linklist` (jen CSS) | seznam odkazů na lekce: název jako odkaz, krátký popis pod ním, oddělovací linky | bez odrážek, šířka nejvýš 36 em |
| `ShareCard` | výsledek jako karta v poměru náhledu odkazu, stav, vstupy, adresa, zkrácené upozornění, tlačítka | z tohoto HTML se později vyrenderuje obrázek Open Graph |
| `ExamplePicker` | typické příklady: nadpis, věta, řada velkých tlačítek (název + popis, volitelně ikona), vybraný příklad zvýrazněný | `aria-pressed`, výplň + silnější okraj (ne jen barva), cíle ≥ 48 px, mřížka se na mobilu skládá pod sebe; bez položek nic nevykreslí |
| `TankGauge` | baterie jako nádrž: úroveň 0–1, dělicí čárky (např. dny), hodnota na nádrži, popisek vedle | `role="img"` s celým výsledkem slovy, popisek vždy viditelný; výška výplně přechodem 200 ms, při omezeném pohybu bez animace |
| `BarList` | seznam pruhů poměru: popis s ikonou, hodnota, pruh, volitelná značka limitu s viditelným popisem | čísla vždy napsaná, pruh jen ukazuje tvar; tóny jen z tokenů; šířka přechodem 200 ms |
| `Badge` | štítek u položky nebo volby: `menic` (přes měnič 230 V, měkká měď), `velky` (běží sám, obrys), `pripojka` (barvy varování + ikona), `zdroj`, `tip`, `prevzato` (přerušovaný okraj), `neutral`; volitelná ikona | text povinný, význam nikdy jen barvou; písmo 15,75 px; dlouhý text se zalomí; ve vybrané dlaždici má `menic` plochu `surface`, ať nesplyne |
| `OptionTiles` | skupina přepínačů jako dlaždice (schémata vybavení): ikona, název, štítek, hodnota (Wh z enginu), pruh poměru 0–1, druhý řádek, věta pod skupinou (`hint`) | `fieldset` + `legend`, nativní rádia (šipky); vybraná = výplň měkkou mědí + 2 px okraj + fajfka (stav nese rádio); 2 sloupce, od 40 rem kontejneru 4, při 200 % jeden |
| `TilePicker` | vložený panel „přidat“: hledací pole, filtr skupin jako čipy (rádia), mřížka dlaždic-tlačítek s počtem přidaných, dlaždice „Vlastní“ s přerušovaným okrajem, ohlášení | panel, ne modální okno; počet výsledků v `aria-live`; fokus po přidání zůstává na dlaždici; nedostupná dlaždice přes `aria-disabled` (zůstává zaostřitelná); čipy se zalamují, nikdy neposouvají; dlaždice ≥ 5,5 rem; 2 / 3 / 4 sloupce podle kontejneru |
| `Stepper` | počítadlo − číslo + pro celé číslo (počet kusů), pole jde přepsat, volitelná jednotka a nápověda | `role="spinbutton"`, `inputmode="numeric"`, šipky ±1, Home/End na kraj; tlačítka 48 px s přístupným názvem z props, na kraji rozsahu `aria-disabled` (fokus nespadne); při 200 % pole přes celou šířku a − / + pod ním |
| `SegmentBar` | jeden celek rozdělený na nejvýš 6 částí (u nás „Přímo z 12 V“ plnou mědí a „Přes měnič 230 V“ šrafou `--cx-hatch`), částky uvnitř, legenda pod pruhem | `role="img"` s celou větou; části odlišené tvarem (plná / šrafa), ne jen barvou; částka na ploše `surface` (kontrast textu ≥ 7 : 1), v části užší než 5 rem se nekreslí (je v legendě); šířka přechodem 200 ms |
| `TextField` | textové nebo hledací pole (`type="search"`) s popiskem nad polem, nápovědou a `describedBy` (např. počet výsledků) | popisek vždy viditelný, placeholder jen doplněk; písmo 18 px; fokus rámečkem jako ostatní pole |
| `FuseBox` | pojistková skříňka jako mřížka slotů: obsazený slot (ikona, hodnota pojistky z enginu, název okruhu), volné sloty „volno“, počítadlo „Okruhů: n z 16“, okruhy nad kapacitu v barvě varování; volitelně klepnutelný slot | seznam obsazených slotů s celým popisem slovy pro čtečku, volné jen obrázek; 4 × 4 v úzkém kontejneru, 8 × 2 od 38 rem; název ≥ 15 px (zalomí se s dělením); nový slot naběhne za 200 ms, při omezeném pohybu bez animace |

Ikony (`icons.tsx`) jsou vždy `aria-hidden` (včetně ikon kalkulaček a skupin spotřebičů, viz `docs/design/INSPIRACE.md`); značka webu `Logo` je řez vodičem (prstenec a měděné jádro). `IconFuse` je od 29. 11. 2026 značka podle IEC 60617 (obdélník s rovným vodičem skrz), stejná jako pojistka na kabelu ve schématu; klikatý drátek byl v 16 px nečitelný (`docs/design/kontroly/vlna1-2026-11-29.md`).

Nových 7 komponent (vlna 1, výběr vybavení, `docs/design/VYBAVENI.md`) zatím chybí na `/cs/styleguide/`; doplnit do `KomponentyDemo.tsx`.

## Ukázková stránka (jen interní)

`apps/web/src/pages/cs/styleguide.astro` → `/cs/styleguide/` (dříve `/cs/komponenty/`). **Je jen interní a před vydáním se odstraní** (spolu s `apps/web/src/components/KomponentyDemo.tsx` a `content/cs/styleguide.json`). Má `noindex`, nevede na ni žádný odkaz. Čísla ve výsledku jsou ukázková data ze style tile, nic se tu nepočítá.

## Napojení do webu

- `apps/web/src/layouts/Zaklad.astro`: importuje `@caravanix/ui/styles.css` (písmo, tokeny, základ, komponenty), vkládá `themeInitScript` do `<head>`, vykresluje `SiteHeader` a `SiteFooter` na serveru (bez hydratace) a `<main id="obsah">`.
- `/cs/` používá layout, obsah je zatím jen nadpis a „Připravujeme.“.
- Interaktivní komponenty se na stránkách vkládají jako React ostrůvky (`client:visible` nebo `client:load`).

## Kontrola

`npm run build` a potom `node tools/design/screenshoty.mjs /cs/styleguide/ styleguide` (celý svislý řez: `node tools/design/screenshoty.mjs --rez`) (v PowerShellu; v Git Bash cestu začínající lomítkem přepíše MSYS, tam `MSYS_NO_PATHCONV=1`). Výsledek v `docs/design/kontroly/styleguide/`.
