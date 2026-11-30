# Stavba vozu: hmotnost, voda, izolace (designér, 30. 11. 2026)

Zadání: Radek 30. 11. 2026, vlna 2A (`docs/ROZHODNUTI.md`, `docs/STAV.md` bod 18), doplněk téhož dne: „zaměř se na mobily a oživ to víc obrázky, ilustracemi a třeba komiksem“ (rozpočet na rastrové obrázky: nejvýš 20 ve vlně 2). Engine hmotnosti: `docs/KALKULACKY_ALFA.md`, kapitola Q. Karty: K-HMOT-0001 až 0007.

Platí beze změny: texty jen přes `content/cs`, čísla jen z enginu, komponenty a tokeny v `packages/ui`, pravidla 20–80 let (`docs/design/ZADANI_DESIGNU.md`, kap. 2), technické kresby jen kódem z dat. Čísla v ukázkových větách jsou jen tvar; na webu je dá engine.

## 1. Informační architektura (rozhodnutí)

**Web má dvě cesty pod jednou střechou: Elektřina (dnešních 6 kroků, beze změny, zůstává na úvodu) a Stavba vozu (nová rozcestníková stránka `/cs/stavba/` s vlastní cestou).** Proč: kdo přišel kvůli elektřině, najde všechno tam, kde včera; kdo staví, má jedno místo s jasným pořadím a ve vlně 2B tam přibude „Moje pořadí stavby“, páteř celé Stavby.

| Místo | Co se mění |
| --- | --- |
| **Hlavička** (`Zaklad.astro`, `web.json`) | Kalkulačky · Zapojení · **Stavba** · Příručka · Otázky. „Spotřebiče“ z hlavičky odchází (katalog vede z kroku 1 Spotřeba a z karty kalkulačky). Pořád 5 položek, zalomení na mobilu stejné, žádné skryté menu. Pod 64 rem je pole hledání za tlačítkem „Hledat“ (ikona a slovo) vedle loga; do 32 rem mají „Hledat“ a přepínač režimu krátké slovo pod ikonou (kontrola 30. 11.). |
| **Úvod** (`index.astro`) | Řez dodávkou, rozcestí a cesta k elektřině zůstávají nahoře. Hned pod cestou pás **„Stavíte vůz?“**: obrázek dílny (oddíl 5), tři kroky Stavby s ikonou a otázkou (vzhled `postup__krok`) a tlačítko „Celá stavba krok za krokem“ → `/cs/stavba/`. Řez dodávkou provazuje: vrstva Voda má odkaz „Spočítat vodu“, vrstva Topení „Spočítat izolaci a ztráty“. |
| **Kalkulačky** (`#kalkulacky`) | Dvě skupiny s nadpisem: „Elektřina“ (dnešní karty) a „Stavba vozu“ (3 nové karty). |
| **Cesta Stavby** (`content/cs/cesta-stavba.json`, tvar jako `cesta.json`) | 1 Izolace a kondenzace → 2 Voda → 3 Hmotnost a nápravy. Hmotnost je poslední, protože sčítá vše ostatní (voda z plánovače, baterie z cesty Elektřina, vestavba). Ve vlně 2B „Pořadí stavby“ jako krok 0 a „Složka pro zkušebnu“ na konec. Nehotový krok se v krokovníku neukazuje (žádný mrtvý odkaz). |
| **Krokovník** (`Cesta.astro`) | Prop `cesta: "elektrina" \| "stavba"` (výchozí elektřina). Stránka ukazuje jen svou cestu. Na mobilu jeden řádek „Stavba vozu · krok 3 ze 3“ s odkazem „Všechny kroky“ (plný krokovník dole na stránce). Přechod mezi cestami jen odkazem s větou („Baterii převezmete z cesty Elektřina“). |
| **Příručka** (`#prirucka`, `content.config.ts`) | Lekce dostanou pole `tema: "elektrina" \| "stavba"`, `komiks?` a `scena?` (oddíl 5). Seznam na úvodu má dvě skupiny. Nové lekce: „Izolace dodávky: co kam a proč“, „Proč mi kape ze stropu?“, „Voda v dodávce: nádrže, čerpadlo, šedá voda“, „Čištění vodního okruhu a co do vody přidávat“, „Rozpočet 3,5 t: hmotnost a nápravy“. |
| **Adresy** (rozhodlo `seo`) | `/cs/stavba/`, `/cs/kalkulacka-izolace/`, `/cs/plan-vody/`, `/cs/hmotnost-a-napravy/`. |

Rozcestník `/cs/stavba/`: scéna dílny, nadpis, jedna věta, kroky Stavby jako velké karty (číslo, ikona, otázka, tlačítko), lekce Stavby (`cx-linklist`), odkaz zpět „Elektřina ve voze“.

## 2. Mobil napřed: společný tvar všech tří stránek

Navrženo pro **360 × 640 px, jedna ruka, palec**; desktop je rozšíření.

1. **Nahoře jen to nutné:** krokovník v jednom řádku, h1, úvod nejvýš 2 řádky. Štítek zkušební verze na nástrojích Stavby v jednom řádku („Zkušební verze: výsledek berte jako podklad“), plná hláška až v patičce.
2. **Příklad je vybraný hned** (nikdy prázdný formulář) a **výsledek je druhý blok stránky**: tmavý displej se stavem a hlavním číslem musí být vidět bez rolování na 360 × 640, podpisový obrázek začíná nad ohybem. Příklady jako čipy v jednom zalomitelném řádku (`ExamplePicker` s novým `compact`: jen název, popis u vybraného).
3. **Zadání pod výsledkem v sbalitelných oddílech** (`FoldSection`, nativní `details`): zavřený oddíl ukazuje souhrn hodnot („Technický průkaz · 3 500 kg · rozvor 4 035 mm“) a celý řádek je cíl ≥ 48 px. Otevřený je jen oddíl, který laik mění nejčastěji (Hmotnost: Co vezete; Voda: Spotřeba; Izolace: Skladba stěny).
4. **Palec:** čísla přes `Stepper` a `Slider` s tlačítky − / + (žádné psaní nutné), hlavní akce oddílu („Přidat věc“, „Přidat vrstvu“) jako tlačítko přes celou šířku na konci oddílu, nikdy nahoře v rohu.
5. **Lišta výsledku** (`ResultDock`): dokud výsledek není na obrazovce (po načtení je ještě pod ohybem, nebo odroloval při úpravě zadání), dole je lišta 56–85 px (+ bezpečná zóna): ikona a slovo stavu nad hlavním číslem, tlačítko „Ukázat“ (posune na výsledek a dá fokus jeho nadpisu). Tím je na 360 × 640 stav a hlavní číslo vidět bez rolování i tehdy, když displej sám začíná kolem 800–890 px (kontrola 30. 11.). Stránka má dole stejně velký okraj, nic nezakryje. Při výšce okna pod 34 rem (200 %, telefon na šířku) se lišta nekreslí; nic se nezavírá samo; při omezeném pohybu bez vyjetí.
6. **Pod zadáním:** kontroly, „Předat dál“, komiks „Proč to tak je“ (oddíl 5), lekce kroku, krokovník celý.

**Desktop (od 64 rem):** dva sloupce 1,1 fr / 1 fr, zadání vlevo, výsledek vpravo lepivý (jen při výšce okna od 50 rem), lišta výsledku se nekreslí. Komiks pod oběma sloupci na celou šířku.

## 3. Hmotnost a nápravy

### 3.1 Rozložení na 360 px (pořadí shora)

Krokovník v řádku → h1 „Hmotnost a nápravy“ → úvod → čipy příkladů (Dodávka s vestavbou · Elektrokola na nosiči · Jen papíry z TP) → **displej** („Celkem 3 346 kg“, pod ním „z 3 500 kg · rezerva 154 kg“, stav) → **boční pohled** → oddíly Technický průkaz (sbalený) · Kolik vůz váží (sbalený) · **Co vezete** (otevřený: řádky + „Přidat věc“) → kontroly → sdílení → komiks → lekce. Lišta výsledku: „Zadní náprava přetížená · 1 702 / 1 650 kg · Ukázat“.

**1280 px:** vlevo oddíly zadání (všechny otevřené), vpravo displej, boční pohled, kontroly, sdílení.

### 3.2 Údaje z technického průkazu

Podle K-HMOT-0007 (vyhláška 343/2014 Sb., příloha 8). Popisek nad polem, kód položky v nápovědě, `inputmode="decimal"`.

| Pole | Nápověda (pracovní text) |
| --- | --- |
| Největší povolená hmotnost [kg] | „V osvědčení o registraci řádek hmotností F.1 / F.2 / G / F.3. Opište F.2 (povolená); když chybí, F.1.“ |
| Rozvor [mm] | „Položka M. Vůz se třemi nápravami tahle kalkulačka nespočítá.“ |
| Dovolené zatížení přední / zadní nápravy [kg] | „Položka N, čísla pro nápravy za sebou. Když jsou dvě (přípustná / povolená), opište povolenou.“ Volitelné; bez nich „Nápravy porovnáme, až je doplníte.“ |
| Provozní hmotnost [kg] (jen bez vážení) | „Položka G. Už obsahuje řidiče 75 kg a nádrž z 90 % (K-HMOT-0001, 0002).“ |
| Nejmenší podíl přední nápravy [%] | Pod „Podrobnosti“, prázdné: „Najdete v příručce výrobce podvozku pro přestavbaře.“ Výchozí číslo z K-HMOT-0004 jen po schválení karty třídy A. |

Rozložení polí na tištěném dokladu karta nepotvrdila; nápovědy zkontroluje `reserser` před vydáním. Doklad nekreslíme (napodobení úředního dokladu).

### 3.3 Kolik vůz váží teď

`SegmentedControl` „Jak víte, kolik vůz váží?“: **Zvážil(a) jsem po nápravách** (výchozí; „Nejpřesnější. Na veřejné váze nejdřív jen přední kola, pak celý vůz.“) / **Jen z technického průkazu** („Nápravy nespočítáme, jen celek.“). Bez vážení stálá výzva „Zvažte vůz po nápravách“ (info `NAPRAVY_NEZNAME`).

### 3.4 Co vezete: položky

Řádek (`ItemRow`, zavřený): ikona, název, `2×`, „75 kg · 0,4 m za přední nápravou“, rozložení z enginu „přední +62 · zadní +13 kg“, Upravit / Odebrat (`UndoNotice` „Vrátit“). Zaškrtávátko **„Bylo ve voze při vážení“**: řádek zůstane (celá stavba na jednom místě), do enginu nejde, je zašedlý se slovem „už zváženo“. Nic se nepočítá dvakrát.

Řádek (otevřený): Hmotnost jednoho kusu [kg] (`NumberField`), Počet kusů (`Stepper`), **posuvník Poloha** (`Slider` −1,5 m až rozvor + 3,5 m, krok 5 cm, značky „přední náprava“ a „zadní náprava“, hodnota slovy „2,3 m za přední nápravou“) s nápovědou „Změřte metrem podél boku vozu od středu předního kola.“ Na mobilu je posuvník se značkami náprav „pravítkem vozu“; upravovaný řádek se v bočním pohledu zvýrazní (`activeId`).

Přidávání: `TilePicker` „Přidat věc“ se skupinami. **Žádné vymyšlené hmotnosti:** předvolba přidá řádek otevřený s prázdnou hmotností a polohou na geometrické kotvě zóny (přední náprava 0, střed = polovina rozvoru, zadní náprava = rozvor). Řádek bez hmotnosti se nepočítá a výsledek to řekne: „2 položky se nepočítají, chybí hmotnost.“

| Skupina | Předvolby | Odkud číslo |
| --- | --- | --- |
| Posádka | Spolujezdec, Cestující vzadu (počet) | uživatel; řidič ne (je v G nebo ve vážení) |
| Voda | **Voda z plánovače** (čistá, šedá zvlášť), Voda (nádrž) | kg z enginu vody přes `caravanix.cesta`; jinak uživatel |
| Elektřina | **Baterie z cesty** („Baterie 200 Ah“, název z `ahMam`) | štítek nebo datasheet |
| Palivo a plyn | Nafta do plné nádrže, Plynová lahev | nafta v litrech přes engine (K-HMOT-0005); lahev ze štítku |
| Vestavba | Postel a rošt, Kuchyňská linka, Skříně, Izolace a obklad, Okna, Topení, Lednice, Solární panely, Markýza, Tažné zařízení | uživatel zváží nebo opíše z datasheetu |
| Náklad | Zavazadla, Garáž, Kempingový nábytek, Kola na nosiči, Nosič kol, Střešní box | uživatel |
| Vlastní | Vlastní věc (název) | uživatel |

### 3.5 Kontroly (texty ke kontrole)

| Kód | Druh | Slovo | Věta |
| --- | --- | --- | --- |
| CELKEM_NAD | blok | Přetíženo | „Vůz je o {nad} kg těžší, než dovoluje technický průkaz ({max} kg). Takhle nesmí na silnici.“ |
| PREDNI_NAD / ZADNI_NAD | blok | Náprava přetížená | „{Náprava} nese {naprava} kg, dovoleno {max} kg. Přesuňte těžké věci blíž k druhé nápravě, nebo je vynechte.“ |
| PREDNI_MALO | varování | Pozor na řízení | „Přední náprava nese jen {podil} % hmotnosti, výrobce chce aspoň {min} %. Hůř se řídí a brzdí.“ |
| ZA_NAPRAVOU | info | Za zadní nápravou | „{pocet} věci za zadní nápravou odlehčují přední o {odlehceni} kg.“ |
| NAD_3500 | info | Řidičák | „Nad 3 500 kg nestačí skupina B (K-HMOT-0006).“ |
| ODHAD, NAPRAVY_NEZNAME | info | Odhad | „Počítáme z provozní hmotnosti, která už obsahuje řidiče {ridic} kg. Nápravy zjistíte jen vážením.“ |

### 3.6 Podpisový prvek: boční pohled `AxleLoadView` (postaveno)

`packages/ui/src/components/AxleLoadView.tsx`, styl `cx-axv` v `components.css`, ukázka `/cs/styleguide/#hmotnost` (tři zadání spočítaná enginem).

| Prop | Co |
| --- | --- |
| `wheelbaseMm` | rozvor (vstup enginu); kola stojí v 0 a v rozvoru |
| `front`, `rear: AxleReadout` | `label`, `loadKg` (null = nezjištěno), `addedKg` (podíl položek z enginu), `limitKg` (null = TP neuvádí), `state` (`ok` / `warn` / `block` / `info`), `stateWord`, `valueText`, `detailText` |
| `items: AxleItem[]` | `id`, `positionMm` (stejné číslo jako pro engine), `label`, `valueText`, `description` (celá věta pro čtečku), `icon` nebo `mark` (číslo) |
| `activeId` | zvýrazněná (upravovaná) položka |
| `label`, `summary`, `itemsLabel`, `keys`, `caption` | přístupný název, výsledek slovy, název seznamu, vysvětlivky sloupce, popisek |
| `frontOverhangMm`, `rearOverhangMm` | jen tvar obrysu; bez nich čtvrtina a třetina rozvoru |

- **Kresba:** viewBox 1000 × 560, vodorovně v měřítku, svisle se obrys stlačí, kola a podběhy zůstanou kruhy; kresba se roztáhne, když je věc před vozem nebo za ním (nosič). Nad nápravami sloupce ve společném měřítku: mez z TP v 80 % výšky (silná čára), čárkovaný rámeček „místo do meze“, vážení šedě, položky mědí (oddělené mezerou), nad mezí šrafa barvy bloku; přes +25 % zalomení. Bez vážení jen rámeček.
- **Text nikdy v SVG.** Hodnoty náprav jsou HTML nad kresbou, vycentrované nad nápravou a nikdy přes sebe (šířka 46 → 30 %, jinak pod sebe). Pod kresbou značky položek (ikona nebo číslo, 2,2 rem) v místě polohy, blízké v další řadě (nejvýš 4); pak legenda sloupce a seznam položek.
- **Stav** barvou + ikonou + slovem v odznaku nad nápravou; blok má 2 px okraj a šrafu (tvar, ne jen barva).
- **Přístupnost:** SVG `role="img"` s `title` a `desc`; hodnoty náprav jsou text; značky `aria-hidden`, seznam čte celou větu `description`. Ohlášení změny dělá stránka (`aria-live="polite"`, 500 ms).
- **360 px a 200 %:** hodnoty vedle sebe od 15 rem kontejneru, číslo menší pod 24 rem; pod 15 rem (200 %) pod sebou a řada značek se skryje. Ověřeno snímky 360, 1280 a 360 při 200 %, světlý i tmavý: nic nepřetéká, písmo ≥ 15 px.
- **Tmavý režim** jen tokeny (pneumatiky `display-bg` v obou režimech). **Pohyb** 200 ms (sloupce, špendlíky, značky), při omezeném pohybu 0 ms. **Tisk:** `break-inside: avoid`, `print-color-adjust: exact`.

## 4. Plánovač vody a Izolace a kondenzace (kostra)

**Jedna rodina s Hmotností:** stejný tvar z oddílu 2; displej s jedním číslem; jeden podpisový obrázek ve světlé kartě (hodnoty v HTML nad kresbou, geometrie v SVG bez textu, legenda pod ní); stav barvou + ikonou + slovem; měď = co přidáváte, `--cx-water` = voda, šrafa bloku = problém; pod výsledkem „Předat dál“ a komiks.

### 4.1 Plánovač vody (`/cs/plan-vody/`, engine kapitola R)

- **360 px:** čipy příkladů (Víkend ve dvou · Týden u moře 2 + 2 · Zima na horách) → displej „Čistá voda vydrží 3,5 dne“ („šedá se naplní za 4 dny · doléváte 2×“) → `WaterDays` → oddíly **Kdo a jak dlouho** (Osoby a Dny jako dva `Stepper` vedle sebe) · **Spotřeba** (otevřený: Pití a vaření, Nádobí, Mytí, Sprcha = minut × průtok × kolikrát za týden, WC = spláchnutí × litry, separační bez vody; každý řádek `Slider` s − / +) · Nádrže (čistá, šedá) · Čerpadlo (průtok, příkon z katalogu). Lišta: „Čistá na 3,5 dne · Ukázat“.
- **Podpisový prvek `WaterDays`:** dvě nádrže vedle sebe (čistá plná `--cx-water`, šedá šrafou) s hladinou na konci pobytu; pod nimi pás dnů jako „palivoměr“ (podpisový prvek 5): v každém dni sloupec čisté klesá a šedé stoupá, značka „dolít“ a „vylít“ v den z enginu. Na 360 px se pás láme po týdnech (7 dní v řádku). Šedá přeteče dřív, než dojde čistá = varování. Pod tím `SegmentBar` „Kam voda jde“.
- **Předat dál:** „Do hmotnosti“ (kg čisté a šedé jako dva řádky), „Do soběstačnosti“ (čerpadlo jako řádek vybavení s hodinami z enginu).

### 4.2 Izolace a kondenzace (`/cs/kalkulacka-izolace/`, engine kapitola S, karty K-IZOL)

- **360 px:** čipy (Zima −10 °C · Podzim 5 °C · Vlastní) → displej stav „Ve stěně se sráží voda“ / „Stěna zůstane suchá“, hlavní číslo rosný bod, pod ním U, ztráta [W], vlhkost [g/h], větrání [m³/h] → `WallSection` → oddíly **Skladba stěny** (otevřený: vrstvy zevnitř ven jako `ItemRow` s materiálem z dlaždic, tloušťkou `Stepper` [mm] a tlačítky „Výš“ / „Níž“, žádné tažení; „Přidat vrstvu“ dole) · Teplota a vlhkost (uvnitř, venku) · Plocha · Posádka a vaření.
- **Podpisový prvek `WallSection`:** řez stěnou zleva (uvnitř) doprava (plech), vrstvy jako pásy v měřítku tloušťky (tenká fólie nejméně 6 px se značkou přerušení), každá vrstva vlastní vzor (plech plný, izolace vlnky, parozábrana měděná čára, obklad léta, mezera prázdná). Přes řez křivka teploty z rozhraní enginu a čárkovaná čára rosného bodu. Pásmo pod rosným bodem (`zonaPodRosnymBodemMm`) má šrafu bloku a popisek „Tady se sráží voda“ jen tehdy, když engine hlásí kondenzát (`kondenzace`), a na rozhraní s kondenzátem je kapka; když pára do pásma nedojde (parozábrana na teplé straně), je pásmo jen čárkovaně orámované („Chladnější než rosný bod“). Teploty uvnitř, na povrchu a na plechu jsou HTML štítky nad kresbou. Na 360 px výška 220 px.
- **Předat dál:** „Do topení“ (W ztráty; do kalkulačky topení jen hodnota), „Do soběstačnosti“ (ventilátor s hodinami větrání z enginu).

## 5. Obrázky, scény a komiksy

**Rozhodnutí:** každá stránka a příručka Stavby má jeden obrázek: nástroje komiks „Proč to tak je“ pod výsledkem, lekce scénu nebo komiks nad textem, rozcestník scénu dílny. Rastr jen pro scény a políčka komiksu (Mistral, `tools/obrazek.mjs`); technické kresby (boční pohled, nádrže, řez stěnou, ikony) jen kódem z dat. **V obrázku nikdy text:** bubliny a popisky jsou HTML z `content/cs/komiksy.json` (čitelné ≥ 18 px, přeložitelné, hledatelné).

### 5.1 Komponenta `Comic` (`packages/ui`)

Props: `title`, `panels: { id, src, srcSmall, alt, bubbles: { text, who?, kind: "speech" \| "caption" }[] }[]`, `label`. Políčko = obrázek 3 : 2 a **bublina pod ním** s ocáskem nahoru (ne přes obrázek: při 360 px a 200 % by bublina zakryla kresbu nebo měla malé písmo). 360 px: políčka pod sebou; od 40 rem 2 × 2; od 64 rem 4 v řadě. `figure` + `ol`, obrázek `alt` z `content/cs`, bublina je běžný text. Žádný pohyb, žádné listování gestem. Tmavý režim: rámeček `line`, bublina `surface`, obrázek beze změny (má vlastní světlé pozadí, oddělený rámečkem).

### 5.2 Komiksy (texty pracovní, věcně zkontroluje `reserser` podle karet K-IZOL, K-VODA, K-HMOT)

| Komiks (kde) | Políčko a bublina |
| --- | --- |
| **„Proč se přetížila zadní náprava?“** (Hmotnost, lekce Rozpočet 3,5 t) | 1 Maskot nakládá kola na nosič a bednu do garáže: „Ještě kola a nářadí. Vejde se!“ · 2 Zadní kola na váze, maskot vzadu prohnutý, ručička v červeném poli: „Celkem v pořádku, ale zadní náprava je přes.“ · 3 Maskot jako houpačka na zadním kole, kola na nosiči ho tlačí dolů, předek se zvedá: „Co je daleko za nápravou, tlačí na zadní kola nejvíc a přední odlehčuje.“ · 4 Těžké věci mezi nápravami u podlahy, ručička v zeleném: „Těžké věci mezi nápravy a k zemi. A pak zvážit.“ |
| **„Proč mi kape ze stropu?“** (Izolace, lekce Kondenzace) | 1 Zimní noc, maskot ve sněhu, z okna pára, uvnitř hrnek čaje: „Venku mráz, uvnitř čaj. Paráda.“ · 2 Detail stropu: teplá pára stoupá k plechu, plech s jinovatkou: „Plech je ledový…“ · 3 Kapky na plechu za obkladem, maskot zamračený: „…a pod rosným bodem se pára srazí na vodu.“ · 4 Maskot spokojený, střešní větrák běží, obklad suchý: „Souvislá parozábrana uvnitř a větrání. Strop zůstane suchý.“ |
| **„Kam s vodou?“** (Voda, lekce Voda v dodávce) | 1 Ráno: sprcha, nádobí, maskot se usmívá, ukazatel šedé nádrže stoupá: „Sprcha, nádobí, čaj. Kam to všechno teče?“ · 2 Maskot u lesa, pod ním přeškrtnutá louže: „Šedá voda do přírody nepatří.“ · 3 Maskot u výlevky kempu (obecný piktogram, bez loga): „Vylít se dá na servisní stanici nebo v kempu.“ |

### 5.3 Rozpočet obrázků (strop vlny 2: 20 vygenerovaných, každá varianta se počítá)

| Co | Kde | Obrázků |
| --- | --- | --- |
| Komiks Hmotnost, 4 políčka × 1 varianta | `/cs/hmotnost-a-napravy/`, lekce Rozpočet 3,5 t | 4 |
| Komiks Kondenzace, 4 × 1 | `/cs/kalkulacka-izolace/`, lekce Proč mi kape ze stropu | 4 |
| Komiks Voda, 3 × 1 | `/cs/plan-vody/`, lekce Voda v dodávce | 3 |
| Scéna „Dílna“, 2 varianty | `/cs/stavba/`, pás „Stavíte vůz?“ na úvodu | 2 |
| Scéna „Zima na horách, uvnitř teplo“ | lekce Izolace dodávky | 1 |
| Scéna „Plnění vody u studánky“ | lekce Čištění vodního okruhu | 1 |
| Rezerva na opakování políčka, kde maskot nevyjde stejně | – | 5 |
| **Celkem** | | **20** |

Pořadí: komiks Hmotnost (engine je hotový), dílna, kondenzace, voda, scény lekcí. Rezervu ilustrátor čerpá jen po jedné a zapíše důvod do `meta.json`.

### 5.4 Zadání pro ilustrátora

- **Styl** (stejný předpis jako maskot, `apps/web/public/obrazky/maskot/meta.json`): plochá teplá ilustrace dílny, tlumené zemité barvy (písek, olivová, tmavá břidlice) s měděným akcentem, jemné zrno, jednoduché tvary, světlé teplé pozadí, hodně volného místa. Maskot vždy stejný: malá kulatá dodávka s obličejem (světla jako oči, úsměv), měděný box na střeše. Prompt každého políčka začíná stejnou větou o stylu a maskotovi, liší se jen děj.
- **Rozměr:** políčka a scény na šířku, export výřezem **3 : 2** (1 200 × 800 a 600 × 400 webp); maskot a hlavní děj ve střední třetině, horní pětina klidná (na mobilu se nic neořízne). Komiks: v každém políčku stejná velikost maskota a stejná linie země.
- **Kde:** `apps/web/public/obrazky/<nazev>/` (`komiks-hmotnost-1` až `-4`, `komiks-kondenzace-1` až `-4`, `komiks-voda-1` až `-3`, `scena-dilna`, `scena-izolace`, `scena-voda`), `meta.json` s promptem, záznam v `docs/licence/EVIDENCE.md`.
- **Nesmí tam být:** text, písmena, čísla, ciferníky s hodnotami, loga a značky, poznatelný model vozu, skutečné výrobky, technické zapojení a přesné konstrukce (řez stěnou, vodní okruh, zapojení kreslí kód), lidé podobní skutečným osobám, nebezpečné nebo zakázané jednání ukázané jako správné (vylévání do přírody jen s přeškrtnutím), parozábrana nebo izolace v pořadí, které odporuje kartám.
- **SVG kódem** (stejná čára 2,25 na mřížce 24, `aria-hidden`), ikony priority 1: `vaha` (nápravová váha, ikona Hmotnosti), `stena-vrstvy` (ikona Izolace), `postel`, `kuchyn-linka`, `skrin`, `okno`, `stresni-okno`, `nosic-kol`, `zavazadlo`, `kanystr-voda`, `seda-voda`, `teplomer`, `vlhkost`, `rosny-bod`; priorita 2: `markyza`, `tazne`, `stresni-box`, `nadobi`, `izolace-role`, `stavba` (ikona cesty Stavba).

## 6. Co je potřeba nového

### Komponenty `packages/ui` (pořadí stavby)

| # | Komponenta | Props (jádro) | Stav |
| --- | --- | --- | --- |
| 1 | `AxleLoadView` | oddíl 3.6 | **hotovo** |
| 2 | `ResultDock` | `targetId`, `scopeId` (lišta jen v oblasti zadání), `label`, `kind`, `word`, `value`, `actionLabel`, `actionAria` | **hotovo**; lišta výsledku na mobilu (oddíl 2) |
| 3 | `FoldSection` | `title`, `summary`, `defaultOpen`, `openWide` (od 64 rem otevřený), `level`, `onToggle`, `children` | **hotovo**; nativní `details` |
| 4 | `ItemRow` | `icon`, `title`, `meta`, `value`, `badges`, `leading`, `muted` + `mutedText`, `expanded`, akce `toggle` / `remove` / `moveUp` / `moveDown` (`label`, `aria`, `onClick`, `disabled`), `children` | **hotovo** |
| 5 | `UndoNotice` | `text`, `actionLabel`, `actionAria`, `onAction`, `autoFocus` | **hotovo** |
| 6 | `Comic` | `title`, `label`, `panels: { id, src, srcSmall, width, height, art, alt, bubbles: { text, who, kind } }[]` | **hotovo** (zatím se zástupnými obrázky) |
| 7 | `ExamplePicker` | nový prop `compact` | **hotovo** |
| 8 | `WaterDays` | `tanks: { label, kind, level, valueText, detailText, state, stateWord }[]`, `days: { label, clean, grey, refill, empty, description }[]` (engine `dnyPrubeh`), `keys`, `eventsText`, `daysTitle`, `label`, `caption` | **hotovo** |
| 9 | `WallSection` | `layers: { id, label, detailText, thicknessMm, kind }[]` (plech jako poslední), `boundaryTempsC` (engine `rozhrani`), `insideC`, `outsideC`, `dewPointC`, `zoneMm`, `zoneKind` (`condensation` / `risk`), `wetBoundaries`, `readouts`, `state`, `stateWord`, `insideLabel`, `outsideLabel`, `dewText`, `zoneText`, `keys`, `layersLabel`, `caption` | **hotovo** |

Web: `apps/web/src/components/kalk/KalkHmotnost.tsx`, `Cesta.astro` s propem `cesta`, `content/cs/cesta-stavba.json`, `content/cs/hmotnost.json`, `content/cs/komiksy.json`, `pages/cs/stavba.astro`, pole `tema`, `komiks`, `scena` v lekcích.

### Engine (hlavní vlákno; testy tester)

1. Hmotnost: vážení také jako „přední + celkem“ (zadní dopočte engine; laik váží dvakrát, ne po nápravách zvlášť).
2. Hmotnost: položka v litrech s látkou (`nafta` K-HMOT-0005, `voda` karta K-VODA), ať UI nenásobí hustotou.
3. Voda: litry čisté a šedé za den, dny do prázdné / plné, události po dnech (pro `WaterDays`), kg, minuty čerpadla a Wh.
4. Izolace: body teplotní křivky (x mm, °C), rosný bod, pásma kondenzace, U, W, g/h vlhkosti, m³/h větrání.

## 7. Hotovo, když

- Z úvodu se laik jedním klepnutím dostane do Stavby i do Elektřiny; hlavička má 5 položek a na 360 px se nic neskrývá.
- Na 360 × 640 px je u každého nástroje bez rolování vidět stav a hlavní číslo; při úpravě zadání níž je výsledek v liště.
- Hmotnost: příklad „Elektrokola na nosiči“ jedním klepnutím ukáže blok na zadní nápravě v odznaku, sloupci, liště i hlášce; posun kol posuvníkem o 1 m dopředu změní sloupce bez obnovení stránky. Bez vážení výzva k vážení a žádné číslo nápravy; řádek bez hmotnosti se nepočítá a výsledek to řekne.
- Komiks Hmotnost je na stránce i v lekci, bubliny jsou text z `content/cs`, obrázky v evidenci licencí, nejvýš 20 vygenerovaných obrázků.
- Kontrola designéra (360 / 768 / 1280, světlý i tmavý, 360 při 200 %) bez nálezů; tisk výsledku na A4 bez tmavých ploch.

## Parkoviště

- Tiskové tokeny (světlé barvy v `@media print`) pro celý web, aby tisk v tmavém režimu nebyl tmavý.
- Snímky vizuálních testů styleguidu obnovit (`npm run vizual:obnovit`, přibyla sekce Hmotnost).
- Boční pohled jako obrázek karty ke sdílení (OG) u hmotnosti.
- Těžiště na výšku (převrácení, střešní náklad); engine počítá jen podélně.
