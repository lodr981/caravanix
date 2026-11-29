# Vybavení vozu: jeden společný výběr spotřebičů (designér, 29. 11. 2026)

Zadání: Radek 29. 11. 2026 (schémata vybavení v soběstačnosti, snadné přidávání a odebírání, typické příkony měnitelné) a rozšíření téhož dne (zapojení s víc spotřebiči, víc kusů, okruhy, promítnutí do soběstačnosti, „vše chytře provázat“). Inspirace: `docs/design/INSPIRACE.md`, oddíl „Výběr spotřebičů (29. 11.)“. Drátěný náčrt: `docs/design/vybaveni/nacrt.html` (ukázková data, nic nepočítá).

Platí beze změny: texty jen přes `content/cs`, čísla jen z enginu, komponenty a tokeny v `packages/ui`, pravidla 20–80 let (`docs/design/ZADANI_DESIGNU.md`, kap. 2). Všechna čísla v ukázkových větách tohoto souboru (Wh, W, dny) jsou jen ilustrace tvaru; na webu je dá engine.

## 1. Hlavní rozhodnutí

1. **Jeden model a jedna komponenta „Vybavení vozu“ na třech místech:** soběstačnost, kalkulačka spotřebičů a průvodce zapojením (krok 3). Liší se jen pohled (prop `kontext`), data jsou stejná a přenášejí se tlačítkem. Proč: laik zadává vybavení jednou a vidí ho ze tří stran (energie za den, průřezy a pojistky, dny bez přípojky).
2. **Nejdřív způsob, potom spotřebiče.** Nahoře čtyři „schémata vybavení“ (Vaření, Topení, Teplá voda, Chlazení). Laik volí, *čím* vaří a topí, ne konkrétní přístroj. Volba sama přidá správné položky s typickým příkonem.
3. **Sestavy na start jedním klepnutím** (existující `ExamplePicker`), potom úpravy. Prázdný formulář se nikdy neukazuje jako první.
4. **Přidávání přes mřížku dlaždic s ikonou** (vložený panel, ne modální okno), s hledáním, filtrem skupin a dlaždicí „Vlastní spotřebič“. Rozbalovací seznam (`<select>`) mizí.
5. **Řádek položky je kompaktní** (na 360 px dva řádky místo dnešních asi 250 px): ikona, název, počet, „45 W · 12 h denně“, štítky, Wh za den. Úpravy se otevírají až tlačítkem „Upravit“.
6. **Oživení jen tvary z enginu:** u každé volby schématu její Wh za den, souhrnný pruh „přímo z 12 V / přes měnič 230 V“, největší žrouti, výsledek dní na displeji. Přepnutí plyn ↔ indukce změní všechno najednou do 200 ms.
7. **Okruhy v zapojení se skládají výběrem, ne tažením.** Výchozí: každá pevně zapojená 12V položka má vlastní okruh. Chytrý návrh nabídne sloučení („Světla dohromady“) jedním tlačítkem. Přetahování ne (pravidlo „žádná akce jen gestem“, Miroslav, čtečka).
8. **Barva jen pro to, co nese význam.** Souhrnný pruh má dvě části (12 V plnou mědí, 230 V přes měnič šrafovanou mědí), skupiny jsou jednobarevné pruhy s ikonou a číslem. Kategoriální paletu šesti barev jsem zkusil validátorem a v tmavém režimu neprošla odstupy pro barvoslepé; navíc by porušila „střídmá paleta, jeden akcent“.

## 2. Model dat (sdílený)

Stav celé sestavy (`Vybava`), krátké klíče kvůli adrese:

```ts
interface Vybava {
  sch: { va: "plyn" | "nafta" | "indukce" | "bez"; to: "nafta" | "plyn" | "elektrina" | "bez";
         vo: "plyn" | "bojler230" | "bojler12" | "motor" | "bez"; ch: "kompresor" | "absorpce" | "box" | "bez" } | null;
  p: PolozkaVybavy[];          // nejvýš 50 (limit spotrebaVybranych)
  ok: Okruh[];                 // jen zapojení; v ostatních pohledech se zachová beze změny
}
interface PolozkaVybavy {
  id: string;                  // krátké jedinečné id řádku
  k: string;                   // id z katalogu, nebo "vlastni"
  n?: string;                  // jen vlastní název (u katalogu se bere text z content/cs)
  z?: "va" | "to" | "vo" | "ch"; // položka vznikla z volby schématu
  ks: string;                  // počet kusů, výchozí "1"
  w: string;                   // příkon jednoho kusu [W], předvyplněný z katalogu
  ac: boolean;                 // 230 V přes měnič
  vel?: boolean;               // 230 V: velký spotřebič, běží vždy jen jeden (konvice, indukce, fén)
  f: "h" | "p" | "s" | "t";    // čas: hodin denně / použití × minuty / po sezónách / běží pořád
  h?: string; hl?: string; hj?: string; hz?: string; po?: string; mi?: string; st?: string;
  on: boolean;                 // počítat do spotřeby (soběstačnost)
  okr?: string;                // id okruhu (jen 12V pevně zapojené položky)
  wl?: number; wj?: number; wz?: number; // převzato bez příkonu: Wh/den po sezónách (stará kalkulačka spotřebičů)
}
interface Okruh { id: string; n?: string; d?: string /* délka kabelu m */ }
```

- **Uložení:** v adrese každé stránky (jako dnes `?s=`) a v relaci v `caravanix.cesta` pod klíčem `vybava` (vedle stávajícího `seznam`, který se dál plní kvůli starým odkazům).
- **Převod starých odkazů:** soběstačnost `sp`, kalkulačka spotřebičů `r` + `tr` a zapojení `sp` (id z `NABIDKA`) se při načtení převedou na `Vybava`. Staré odkazy fungují.
- **Engine dostává jen čísla z řádků:** `bilanceSpotrebicu` (příkon, hodiny, sezóny, použití × minuty, střída, `trvale`, `na230V`), `spotrebaVybranych` (součty a pořadí), `navrhMenice` s modelem `porad-jeden`, `navrhZapojeni` a `navrhSchematu`.

## 3. Schémata vybavení

Čtyři oblasti, každá je skupina přepínačů ve tvaru dlaždic (`fieldset` + `legend`, nativní rádia, šipky). Dlaždice: ikona, název, štítek zdroje, Wh za den ve zvoleném měsíci (engine), malý pruh poměru k nejnáročnější volbě v oblasti a u topení i zimní hodnota.

| Oblast | Volba | Co přidá (id katalogu) | Štítek | Poznámka |
| --- | --- | --- | --- | --- |
| **Vaření** | Plyn | nic | bez elektřiny | „Z baterie nic, plamen dává plyn.“ |
| | Nafta | `varic-nafta` (nové, karta) | malý odběr 12 V | ventilátor a žhavení při startu |
| | Indukce | `indukce`, 2 použití × 15 min | přes měnič 230 V, velký | odkaz na kalkulačku měniče |
| | Bez | nic | – | „Vaříte venku nebo studenou kuchyni.“ |
| **Topení** | Nafta | `topeni-nafta-beh` po sezónách, `topeni-nafta-start` (až bude délka startu z karty) | malý odběr 12 V | teplo dává nafta, z baterie jen ventilátor a čerpadlo |
| | Plyn | `truma-combi-12v` po sezónách (název neutrálně „Plynové topení, 12 V část“) | malý odběr 12 V | |
| | Elektřina | `primotop-230v`, `on: false` | jen na přípojce | Wh se ukáže (engine), do baterie se nepočítá; věta „Z baterie topit nejde“ |
| | Bez | nic | – | |
| **Teplá voda** | Plyn | nic, když je topení „Plyn“ (kombi ohřívá i vodu); jinak `bojler-plyn` (nové, karta) | malý odběr 12 V | věta „Vodu ohřívá stejné plynové topení, jeho 12 V už počítáte.“ |
| | Bojler 230 V | `bojler-230v`, 1 ohřev denně | přes měnič 230 V, velký | |
| | Bojler 12 V | `bojler-12v` | velký odběr 12 V | „hlavně za jízdy“ (poznámka katalogu) |
| | Z motoru | nic | bez elektřiny | výměník, jen za jízdy (nová volba navíc) |
| | Bez | nic | – | |
| **Chlazení** | Kompresorová lednice | `lednice-kompresor` po sezónách | malý odběr 12 V | |
| | Absorpční na plyn | `lednice-absorpcni-plyn` (nové, karta: 12V řízení) | bez elektřiny / malý | volba „na 230 V“ jen jako varování `sp.NEVYPLATI` |
| | Chladicí box | `box-kompresor` | malý odběr 12 V | |
| | Bez | nic | – | |

Chování:
- **Přepnutí volby** nahradí řádky dané oblasti (`z`) výchozími řádky nové volby. Úpravy předchozí volby si komponenta pamatuje do konce relace (ne v adrese), takže plyn → indukce → plyn vrátí upravené hodiny.
- **Wh na dlaždici:** pro každou volbu jedno volání `spotrebaVybranych` s maskou jejích položek (žádné sčítání v UI). Volby bez položek ukazují „0 Wh“ a štítek „bez elektřiny“.
- **Řádek z volby** je v seznamu normální řádek (lze upravit příkon a hodiny) se štítkem oblasti „z volby Topení“. „Odebrat“ u něj přepne oblast na „Bez“ a řekne to větou pod dlaždicemi.
- **Převzatý seznam** (z kalkulačky spotřebičů ve starém tvaru bez příkonu): schémata jsou „nevybráno“ (`sch: null`) a mají větu „Způsob vaření a topení je zatím v převzatém seznamu. Když ho zvolíte tady, pohlídejte, ať ho nemáte dvakrát.“ Když zvolená oblast a převzatý řádek mají stejnou skupinu (`skupina` z katalogu), ukáže se varování s názvem řádku.
- **Na 360 px** dlaždice dvě vedle sebe, od 40 rem (kontejner) čtyři v řadě.

## 4. Sestavy na start

`ExamplePicker` nad schématy, data v `content/cs/priklady.json` pod klíčem `vybava` (stejný formát `stav` jako jinde, `stav` = `Vybava` + volitelně `u`, `ah`, `wp`). Hodiny a počty v sestavách jsou příklady k úpravě, stejně jako dnešní příklady.

| Sestava | Ikona | Schémata | Položky navíc |
| --- | --- | --- | --- |
| Víkend v létě | slunce | plyn · bez · bez · kompresor | 6× bodovka, lampička, 2× telefon, čerpadlo, střešní ventilátor, 2× USB-C zásuvka, zásuvka 12 V |
| Práce z vozu | notebook | plyn · nafta · plyn · kompresor | notebook (USB-C), monitor, satelitní internet, router, kávovar, 2× telefon, 8× bodovka, lampička, ventilátor, čerpadlo, 3× USB-C zásuvka, měnič naprázdno |
| Zima na horách | vločka | plyn · nafta · plyn · kompresor | vyhřívání nádrže a potrubí (jen zima), odvlhčovač, 6× bodovka, telefon, čerpadlo, hlásič CO a plynu |
| Rodina (2 + 2) | lidé | plyn · plyn · plyn · kompresor | 10× bodovka, 4× lampička, 4× telefon, 2× tablet, televize, fén (230 V, velký), čerpadlo, ventilátor, 4× USB-C zásuvka |
| Bez plynu | blesk | indukce · nafta · bojler 230 V · kompresor | kávovar, konvice (velký), 6× bodovka, notebook, 2× telefon, čerpadlo, měnič naprázdno |

## 5. Seznam „Vaše vybavení“

Seznam je seskupený podle **souhrnných skupin** (stejné pořadí všude): Kuchyně · Chlazení a klima · Topení a teplá voda · Práce, zábava a nabíjení · Světla, voda a hygiena · Zásuvky (jen zapojení) · Běží pořád. Nadpis skupiny: ikona, název, Wh za den skupiny (engine: `spotrebaVybranych` s maskou skupiny).

**Řádek (zavřený):**
- zaškrtávátko „Počítat“ s přístupným názvem „Počítat: Kávovar“ (jen soběstačnost a spotřebiče),
- ikona položky, krátký název, `2×` u počtu nad 1,
- druhý řádek: „1 260 W · 2× za den po 3 min“ nebo „45 W · léto 12 h, zima 6 h“,
- štítky: `přes měnič 230 V`, `velký, běží sám`, `jen na přípojce`, `z volby Topení`, `převzato`,
- vpravo Wh za den ve zvolené sezóně (engine, tabulkové číslice, „–“ při chybě),
- tlačítka „Upravit“ (`aria-expanded`) a „Odebrat“ (tiché, text vždy viditelný).

**Řádek (otevřený, „Upravit“):**
- `Stepper` Počet kusů (− 1 +, 1–50),
- `NumberField` Příkon jednoho kusu [W] s nápovědou z katalogu „Typicky 40–52 W. Přesné číslo najdete na štítku.“ (`rozsahW`),
- přepínač Napájení: „12 V přímo“ / „230 V přes měnič“ (u 230 V zaškrtávátko „Velký spotřebič, běží vždy jen jeden“ s vysvětlením pro měnič),
- `SegmentedControl` Jak zadat čas: „Hodin denně“ / „Použití × minuty“ / „Podle sezóny“ / „Běží pořád“; pole podle volby (stejně jako dnes v kalkulačce spotřebičů, včetně střídy pod „Podrobnosti“),
- jen v zapojení: výběr okruhu (oddíl 8),
- pod poli věta z katalogu (`poznamka`) a u tipů vysvětlení, proč se na to zapomíná.

Nová položka se otevře rovnou v režimu úprav jen u „Vlastní spotřebič“; z katalogu se přidá zavřená (výchozí hodnoty jsou rozumné) a krátce se zvýrazní (200 ms, při omezeném pohybu ne).

**Odebrání:** řádek zmizí, na jeho místě zůstane věta „Odebráno: Kávovar.“ s tlačítkem „Vrátit“. Nezmizí sama (žádné automatické zavírání), nahradí ji až další odebrání. Fokus přejde na „Vrátit“.

## 6. Přidávání: panel s dlaždicemi

Tlačítko „Přidat spotřebič“ (sekundární, ikona plus + text) otevře **vložený panel** pod seznamem (`aria-expanded`, ne modální okno, žádné uzamčení fokusu).

- `TextField` typu search „Hledat spotřebič“ (hledá v názvu a synonymech z `content/cs`: „kafe“ → kávovar, „Starlink“ → satelitní internet, „wifi“ → router). Počet výsledků se ohlásí (`aria-live="polite"`).
- Filtr skupin jako skupina přepínačů ve tvaru čipů (zalomí se, nikdy se neposouvá do strany): Vše · Kuchyně · Chlazení a klima · Topení a voda · Práce a zábava · Nabíjení · Světla a větrání · Hygiena a zdraví · Zásuvky · Běží pořád · **Často zapomenuté**.
- Mřížka dlaždic: 2 sloupce na 360 px, 3 od 48 rem, 4 od 64 rem. Dlaždice je jedno tlačítko (min. 48 px výšky, ve skutečnosti asi 96 px): ikona 32 px, krátký název (nejvýš 2 řádky), „1 260 W · přes měnič“ nebo „20 W · 12 V“. Přístupný název: „Přidat: Kávovar na kapsle, 1 260 W, 230 V přes měnič“.
- Přidaná položka: dlaždice ukáže „Přidáno 2×“ (počet řádků z katalogového id); další klepnutí přidá další kus (zvýší `ks` u existujícího řádku, nepřidává řádek). Fokus zůstává na dlaždici, ohlásí se „Přidáno: Kávovar. Teď 280 Wh za den.“ (číslo z enginu).
- Poslední dlaždice vždy „Vlastní spotřebič“: přidá prázdný řádek s polem Název a otevře ho.
- Pod seznamem (mimo panel) řádek **„Nezapomněli jste?“**: nejvýš 4 čipy z kategorie „Často zapomenuté“, které v sestavě ještě nejsou (jedním klepnutím přidat).

## 7. Souhrn, který to oživí

Blok „Spotřeba vybavení“ pod schématy, na desktopu (od 64 rem) v pravém sloupci jako lepivá karta (`position: sticky`), na mobilu pod seznamem (na mobilu nic lepivého, při zvětšení 200 % by zakrývalo obsah).

1. **Číslo dne:** „1 840 Wh za den v červenci“ (engine) a pod ním tři sezóny v řadě (léto / jaro a podzim / zima, zvolená orámovaná, jako `kalk-sezony`).
2. **Pruh „Kudy energie teče“** (`SegmentBar`, výška 28 px, dvě části): „Přímo z 12 V“ plná měď, „Přes měnič 230 V“ šrafovaná měď (45°), mezi nimi 2 px mezera barvou plochy, částky napsané uvnitř části, legenda pod pruhem ve stejném pořadí. Hodnoty: dvě volání `spotrebaVybranych` (maska `ac`/`!ac`). Přepnutí plyn → indukce: šrafovaná část naroste přechodem 200 ms.
3. **Největší žrouti** (stávající `BarList`, nejvýš 5, ikony položek, štítek „přes měnič“ v popisku) a věta „Bez spotřebiče Indukční deska byste vydrželi 9 dní.“ (stávající `bezZrouta`).
4. **Ohlášení změny:** po přepnutí volby nebo počtu jedna věta v `aria-live="polite"` (zpožděná 500 ms, ať čtečka nečte každé písmeno): „Vaření: indukce. Spotřeba v červenci 1 840 Wh za den.“

Hlavní výsledek (dny bez přípojky na tmavém displeji `ResultCard`) zůstává největší prvek stránky. Souhrn vybavení je světlá karta, ne druhý displej.

## 8. Zapojení: vybavení, okruhy a schéma

Krok 3 průvodce („Co napájíte“, dnes 9 pevných zaškrtávátek) nahradí `VybavaVozu kontext="zapojeni"`. Pohled zapojení skrývá hodiny a Wh (zůstávají v datech) a ukazuje počet, příkon, 12 V / 230 V a okruh.

### 8.1 Jak položky vstupují do zapojení

Katalog dostane pole `pripojeni`:
- `pevne` (lednice, čerpadlo, světla, topení, ventilátor, vyhřívání): položka patří do okruhu v pojistkové skříňce;
- `zasuvka12`, `usb` (telefon, notebook přes USB-C, dron, box na zapalovač): okruh netvoří, napájí se ze zásuvky; v zapojení řádek místo okruhu ukáže čip „ze zásuvky USB“;
- `zasuvka` (sama zásuvka 12 V, USB-C, USB-A, 230 V): v zapojení tvoří okruh podle jmenovitého výkonu zásuvky (karta), v soběstačnosti má 0 Wh a je ve skupině „Zásuvky (jen zapojení)“, sbalená do jednoho řádku;
- `230` přes měnič a `pripojka` (jen přípojka, přímotop, střešní klimatizace): mimo skříňku.

Když je v sestavě zařízení „ze zásuvky USB“ a žádná USB zásuvka, zapojení ukáže informaci „Telefony a notebook nabíjíte z USB. Přidat USB-C zásuvku“ (tlačítko).

### 8.2 Okruhy

- **Výchozí:** každá `pevne` a `zasuvka` položka má vlastní okruh (`okr` = nové id). Počet kusů okruh nemění: „6× bodovka“ je jeden okruh s příkonem všech kusů.
- **Chytrý návrh** (karta nad okruhy, jen když platí): položky se stejným `navrhOkruhu` (např. `svetla`: bodovky, lampičky, LED pásek; `usb`: USB zásuvky) a každá v jiném okruhu → „Světla jsou ve 3 okruzích. Stačí jeden: Sloučit do okruhu Světla“. Jedno tlačítko, jde vrátit („Rozdělit“).
- **Ručně:** v otevřeném řádku výběr „Okruh v pojistkové skříňce“: seznam existujících okruhů podle názvu + „Vlastní okruh“. U karty okruhu tlačítka „Přejmenovat“ a „Rozdělit“ (každá položka zpět do vlastního).
- **Nejvýš 16 okruhů** (úplné zapojení). Počítadlo „Okruhů: 11 z 16“. Nad 16: hláška varování (barva + ikona + slovo) „Do skříňky se vejde 16 okruhů. Slučte drobné spotřebiče“ s tlačítkem chytrého návrhu; volba „Vlastní okruh“ je pak nedostupná s vysvětlením.
- **Sloučení zvyšuje proud:** průřez a pojistka okruhu se přepočítají hned (engine). Hlášku „okruh je moc silný, rozdělte ho“ dává engine podle pravidla z karty, UI ji jen zobrazí.

### 8.3 Pojistková skříňka (nový obraz)

Nad kartami okruhů mřížka 16 slotů „skříňky“ (4 × 4 na 360 px, 8 × 2 od 48 rem): obsazený slot = ikona skupiny + hodnota pojistky („15 A“) + krátký název, prázdný slot přerušovaný okraj a „volno“. Klepnutí na slot posune na kartu okruhu a dá jí fokus. `role="list"`, každý slot má celý popis slovy. Skříňka se plní a vyprazdňuje při přidávání (přechod 200 ms).

**Karta okruhu:** název (výchozí podle obsahu: „Světla“, „Lednice“, „USB zásuvky“), členové jako čipy („6× bodovka 1,7 W“, „2× lampička“), „Celkem 16 W najednou“ (engine: `okruhyZVybavy`), pole Délka kabelu [m] (dnešní délky z oddílu „Délky kabelů“ se přesunou sem), výsledek **„1,5 mm² · pojistka 5 A“** (engine `navrhSchematu`) a odkaz „Proč?“ do kalkulačky průřezu se zadáním.

### 8.4 Strana 230 V

Samostatná karta „Měnič a zásuvky 230 V“: seznam 230V položek s přepínačem „Velký, běží vždy jen jeden“ (výchozí z katalogu `velky230`: konvice, indukce, fén, mikrovlnka, kávovar, bojler). Pod ním **návrh měniče z enginu** (`navrhMenice`, model `porad-jeden`): „Trvale aspoň 2 060 W, krátce 2 400 W“ a tlačítko „Použít 2 000 W měnič“ (zaplní dnešní pole výkonu měniče; ruční změna zůstává). Měnič se v zapojení zapne sám, když přibude první 230V položka, a řekne to větou. Položky „jen na přípojce“ mají vlastní seznam „Jen z přípojky v kempu (ne z měniče)“.

### 8.5 Co se stane ve schématu

- Každý okruh je jeden kabel ze skříňky k jednomu boxu spotřebiče. Box: ikona skupiny, název okruhu, členové a celkový příkon („Světla · 6× bodovka, 2× lampička · 16 W“).
- Až 16 řádků vpravo; schéma se dál posouvá do strany jen v rámu (jako dnes), stránka ne.
- Měnič a zásuvky 230 V z úplného zapojení beze změny, jen výkon měniče z návrhu.
- Změna počtu, příkonu nebo sloučení se projeví ve schématu i v tloušťce čar hned (stejný engine jako dnes).

### 8.6 Přenos mezi stránkami

- V zapojení pod výsledkem: **„Promítnout do soběstačnosti“** (primární). Otevře soběstačnost v režimu „Podle spotřebičů“ s celým vybavením a systémem (napětí, baterie, panely, booster). Nahoře hláška „Převzato ze zapojení: 14 položek, baterie 200 Ah, panely 400 Wp.“ s tlačítkem „Vrátit předchozí“.
- V soběstačnosti a v kalkulačce spotřebičů pod vybavením: **„Do zapojení“** (sekundární): stejné vybavení, okruhy zachované (když je sestava ze zapojení), jinak výchozí.
- Kalkulačka spotřebičů: stávající tlačítka „Použít v soběstačnosti / v baterii“ zůstávají, jen předávají `vybava` místo `seznam`.
- Explicitní tlačítko vždy vyhrává nad uloženým stavem cílové stránky; předchozí stav jde vrátit jedním tlačítkem (hláška nezmizí sama).

### 8.7 Kalkulačka spotřebičů

Stejný výběr (`kontext="spotrebice"`). Oddíl „Vaření z baterie“ (`kolikUvarim`) zůstává: volba Vaření = Indukce v něm zaplní příkon, minuty a jídla denně a do seznamu řádek nepřidá (jinak by se vaření počítalo dvakrát). V soběstačnosti je indukce běžný řádek.

## 9. Stavy

| Stav | Co uvidíte |
| --- | --- |
| Prázdno | Krátká věta s lehkým humorem: „Prázdná dodávka spotřebuje 0 Wh. Vydrží věčně, jen kafe nebude.“ Pod ní sestavy a tlačítko „Přidat spotřebič“. Schémata jsou vidět vždy. |
| Převzato (kalkulačka spotřebičů, zapojení) | Hláška `Prevzato` s počtem položek a „Vrátit předchozí“; převzaté řádky bez příkonu mají štítek „převzato“ a místo polí větu „Upravíte v kalkulačce spotřebičů“ s odkazem. |
| Chyba vstupu | Pole s chybou ukáže `NumberField` (ikona, text, `aria-invalid`), zavřený řádek s chybou se sám otevře a Wh ukáže „–“. Místo výsledku `ChybaVstupu` s odkazem „Opravit: Kávovar, minut na použití“, který otevře řádek a dá fokus poli. |
| Nic zapnuté | Stávající věta `sb.spNicZapnuto`. |
| Nad 50 položek | Dlaždice se zablokují s větou „Víc než 50 položek kalkulačka nepočítá. Slučte stejné kusy přes Počet.“ |
| Nad 16 okruhů | Oddíl 8.2. |

## 10. Přístupnost, mobil, tmavý režim

- **Klávesnice:** schémata a filtr skupin jsou nativní rádia (šipky), dlaždice a tlačítka Tab, `Stepper` šipky nahoru/dolů. Žádné tažení, žádné akce jen najetím. Fokus po odebrání na „Vrátit“, po přidání zůstává na dlaždici.
- **Čtečka:** ikony `aria-hidden`; souhrnný pruh `role="img"` s větou „Přímo z 12 V 450 Wh, přes měnič 1 390 Wh za den“; skříňka jako seznam; změny jednou větou v `aria-live="polite"`.
- **360 px a 200 %:** řádek se zalomí na dva řádky (název a štítky nahoře, čas a Wh dole, tlačítka pod nimi), nic se neposouvá do strany. Dlaždice 2 sloupce, při 200 % jeden. Čipy filtru se zalamují.
- **Tmavý režim:** dlaždice `surface`, vybraná `copperSoft` + 2 px `accent` okraj + fajfka vpravo nahoře (`aria-hidden`, stav nese nativní rádio; slovo „Vybráno“ se na 360 px do dlaždice nevešlo), šrafa v pruhu `copper` na `surface`, štítky z tokenů (níže). Štítek `menic` ve vybrané dlaždici dostane pozadí `surface`, jinak splyne s výplní. Vše přes tokeny, nic natvrdo.
- **Skříňka na 360 px:** slot má krátký název okruhu (do 9 znaků, delší se zalomí), plný název je v přístupném popisu a na kartě okruhu. Náčrt ověřen na 360 px: nic nepřetéká do strany.
- **Pohyb:** pruhy a skříňka 200 ms (`--cx-motion-base`), zvýraznění nové položky 200 ms, při omezeném pohybu nic.

## 11. Co je potřeba nového

### Komponenty `packages/ui` (export z `@caravanix/ui`, styl `cx-*`, texty jen props)

| Komponenta | Co umí |
| --- | --- |
| `OptionTiles` | skupina přepínačů jako dlaždice: ikona, název, štítek, hodnota, volitelný pruh poměru 0–1, druhý řádek; `fieldset` + `legend`, nativní rádia; 2 / 4 sloupce podle kontejneru |
| `TilePicker` | hledání + filtr čipů (rádia) + mřížka tlačítek „přidat“ s počtem přidaných a ohlášením počtu výsledků |
| `Stepper` | − číslo +, pole `inputmode="numeric"`, 48 px cíle, rozsah, přístupné názvy tlačítek z props |
| `Badge` | štítek: `menic`, `velky`, `pripojka` (barvy varování + ikona), `zdroj` (bez elektřiny / malý odběr 12 V), `tip`, `prevzato`; vždy text |
| `SegmentBar` | jeden celek rozdělený na nejvýš 6 částí (my 2): výška 28 px, 2 px mezery, částky uvnitř, legenda v pořadí, výplň `solid` / `hatch`, `role="img"` |
| `TextField` | textové a hledací pole s popiskem nad polem a nápovědou (dnes chybí; vlastní název, hledání, název okruhu) |
| `FuseBox` | mřížka slotů skříňky: obsazené (ikona, hodnota, název, odkaz na kotvu), volné; počítadlo |

### Komponenty webu `apps/web/src/components/vybava/`

`VybavaVozu.tsx` (kontejner, prop `kontext`), `Schemata.tsx`, `SeznamVybavy.tsx`, `RadekVybavy.tsx`, `PridatSpotrebic.tsx`, `SouhrnVybavy.tsx`, `Okruhy.tsx`, `stav.ts` (model, adresa, převod starých odkazů, výchozí řádky voleb a sestav).

### Tokeny

- `--cx-hatch`: šrafa pro „přes měnič“ (`repeating-linear-gradient(45deg, copper 0 6px, surface 6px 9px)`), oba režimy; kontrast `copper` vůči ploše už je v tabulce (3,94 a 6,61 : 1 na pozadí).
- Štítky: `badgeBg` = `surface2`, text `text`; `menic` = `copperSoft` + `text` (13,66 a 10,38 : 1, pár už existuje); `pripojka` = `warnBg` + `warnFg` (existuje). Nové páry jen pokud by šlo o novou barvu; tento návrh nové barvy nepotřebuje.

### Data katalogu (`packages/data/src/spotrebice.json` + typ `SpotrebicKatalogu`)

| Pole | Hodnoty | Proč |
| --- | --- | --- |
| `kategorie` | `kuchyne`, `chlazeni`, `topeni`, `prace`, `nabijeni`, `svetla`, `hygiena`, `zasuvky`, `stale` | filtr v panelu (jemnější než `skupina`) |
| `souhrn` | `kuchyne`, `chlazeni`, `topeni`, `elektronika`, `domacnost`, `zasuvky`, `stale` | skupina v seznamu a souhrnu (pevné pořadí) |
| `ikona` | klíč ikony (oddíl 12) | dlaždice, řádek, schéma |
| `pripojeni` | `pevne`, `zasuvka12`, `usb`, `zasuvka`, `230`, `pripojka` | okruhy, měnič, přípojka |
| `palivo` | `plyn`, `nafta`, `null` | štítek „teplo z plynu/nafty, z baterie jen ventilátor“ |
| `velky230` | `true` / `false` | výchozí „běží vždy jen jeden“ pro měnič |
| `ubytekProc` | 3 / 5 / 10 | dnes natvrdo v `NABIDKA` zapojení |
| `navrhOkruhu` | `svetla`, `usb`, `zasuvky12`, … | chytré sloučení okruhů |
| `navrh` | `{ forma, hodin?, hodinSezona?, pouziti?, minut?, strida?, ks? }` | předvyplněné použití jako **příklad k úpravě** (stejný status jako `priklady.json`); kde ho podloží karta, jde do `hodinDenne` / `hodinSezona` |
| `tip` | `true` | kategorie „Často zapomenuté“ |
| `oblast` | `{ va \| to \| vo \| ch: volba }` | které položky tvoří volbu schématu (nebo samostatný soubor `schemata.json`) |

Texty položek do `content/cs/vybava.json`: `pol.<id>.kratky` (krátký název do 22 znaků, bez značek: „Plynové topení, 12 V část“ místo „Truma Combi 4“), `pol.<id>.hledat` (synonyma), `pol.<id>.tip` (proč se zapomíná). Dlouhý `nazev` a `poznamka` z dat zůstávají pro katalog `/cs/spotrebice/`.

**Nové položky katalogu potřebují kartu** (`reserser`, K-SPOTR-0007 a dál), než dostanou číslo: naftový vařič, plynový bojler (12 V řízení), absorpční lednice na plyn (12 V řízení), monitor, router / mobilní internet, televize 230 V, satelitní přijímač, tablet, herní konzole, CPAP, odvlhčovač (peltier i kompresorový), ventilátor separačního WC, hlásič CO a plynu, alarm / GPS lokátor, měnič naprázdno (dnes jen trvalý odběr bez čísla), regulátor a monitor baterie v klidu, nabíjení dronu, nabíječka aku nářadí, kompresor na pneumatiky, elektrická deka, horkovzdušná fritéza, rychlovarný hrnec, LED pásek (na metr), lampička na čtení, zásuvky (12 V, USB-C 60 a 100 W, USB-A) s jmenovitým výkonem, délka žhavení naftového topení. Do té doby se dlaždice nezobrazí (žádné číslo bez zdroje).

### Engine (píše hlavní vlákno, testy tester)

1. `PolozkaSpotrebice.pocet` (1–50, výchozí 1): Wh = příkon × počet × hodiny. Bez něj by UI muselo násobit. **Rozšíření vstupu, ne změna vzorce;** jestli to je „změna výpočtu“ pro Radka, rozhodne hlavní vlákno.
2. `okruhyZVybavy(vybava)` → `SpotrebicZapojeni[]`: součet příkonů členů okruhu (všechno najednou), přísnější úbytek členů, typ ikony, sjednocené režimy, pravidlo „okruh moc silný“ (karta).
3. `MAX_SPOTREBICU` 8 → 16 okruhů a rozložení schématu pro 16 řádků.
4. Zbytek už existuje: sezóny, použití × minuty, střída, `trvale`, `navrhMenice` model `porad-jeden`, `spotrebaVybranych`.

## 12. Ikony

Ilustrátor kreslí souběžně (zadání): kávovar, bojler, naftové topení, plynové topení, plynový vařič, naftový vařič, indukce, čerpadlo, notebook, monitor / PC, televize, satelitní anténa, internet / Starlink, telefon, router, světla, ventilátor, mikrovlnka, konvice, fén, elektrokolo, WC, odvlhčovač, CPAP.

**Doplnit** (stejná čára 2,25 na mřížce 24, zaoblené konce, `aria-hidden`):

| Klíč | Co | Priorita |
| --- | --- | --- |
| `plyn-lahev` | plynová lahev (zdroj „plyn“ na dlaždicích schémat) | 1 |
| `nafta-kanystr` | kanystr nebo kapka nafty (zdroj „nafta“) | 1 |
| `sprcha` | teplá voda (oblast Teplá voda) | 1 |
| `motor` | výměník z motoru | 1 |
| `bez` | „bez“ volba (přeškrtnutý kruh, klidný) | 1 |
| `lednice-box` | chladicí box | 1 |
| `lampicka` | lampička na čtení | 1 |
| `bodovka` | LED bodovka (dnes `IconBulb`, odlišit od lampičky) | 1 |
| `led-pasek` | LED pásek | 2 |
| `usb-zasuvka` | USB-C zásuvka | 1 |
| `zasuvka-12v` | zásuvka 12 V (zapalovač) | 1 |
| `zasuvka-230v` | zásuvka 230 V (dnes `IconPlug` obecně) | 1 |
| `primotop` | elektrické topení | 2 |
| `vyhrivani` | vyhřívání nádrže a potrubí (nádrž s vlnkami) | 2 |
| `tablet` | tablet | 2 |
| `dron` | dron | 2 |
| `naradi` | aku nářadí (vrtačka s baterií) | 2 |
| `hlasic` | hlásič CO a plynu | 2 |
| `alarm` | alarm / GPS lokátor (štít) | 3 |
| `fritovaci-hrnec` | horkovzdušná fritéza | 3 |
| `kompresor` | kompresor na pneumatiky | 3 |
| `deka` | elektrická deka | 3 |
| `lide` | rodina (ikona sestavy) | 2 |
| `vlastni` | vlastní spotřebič (zásuvka s plusem) | 1 |
| `okruh` | okruh / pojistka ve skříňce (existuje `IconFuse`, jen ověřit čitelnost 16 px) | 2 |

Existující a použijeme: `IconFridge` (lednice), `IconSnow` (klimatizace, sestava zima), `IconFlame`, `IconPot`, `IconDrop`, `IconInverter` (měnič naprázdno), `IconMppt` (regulátor), `IconBattery` (monitor baterie), `IconSun`, `IconBolt`.

## 13. Pracovní texty (`content/cs/vybava.json`, ke kontrole)

| Klíč | Znění |
| --- | --- |
| `vy.h2` | Vybavení vozu |
| `vy.lead` | Začněte sestavou, pak si ji upravte. Čísla jsou typická, přepište je podle štítku. |
| `vy.schemata` | Čím vaříte, topíte a chladíte |
| `vy.schemataHint` | Plyn a nafta berou z baterie jen ventilátor a řízení. Indukce a bojler na 230 V berou hodně a jdou přes měnič. |
| `vy.oblast.va` / `to` / `vo` / `ch` | Vaření / Topení / Teplá voda / Chlazení |
| `vy.stitek.bez` | bez elektřiny |
| `vy.stitek.maly` | malý odběr 12 V |
| `vy.stitek.menic` | přes měnič 230 V |
| `vy.stitek.velky` | velký, běží sám |
| `vy.stitek.pripojka` | jen na přípojce |
| `vy.stitek.tip` | často zapomenuté |
| `vy.stitek.zVolby` | z volby {oblast} |
| `vy.vZime` | v zimě {wh} Wh |
| `vy.pridat` | Přidat spotřebič |
| `vy.hledat` | Hledat spotřebič |
| `vy.nalezeno` | Nalezeno: {n} |
| `vy.pridano` | Přidáno: {n}. Teď {wh} Wh za den. |
| `vy.vlastni` | Vlastní spotřebič |
| `vy.nezapomneli` | Nezapomněli jste? |
| `vy.odebrano` | Odebráno: {n}. |
| `vy.vratit` | Vrátit |
| `vy.prazdno` | Prázdná dodávka spotřebuje 0 Wh. Vydrží věčně, jen kafe nebude. |
| `vy.kudy` | Kudy energie teče |
| `vy.prime12` / `vy.presMenic` | Přímo z 12 V / Přes měnič 230 V |
| `vy.okruhy` | Okruhů: {n} z 16 |
| `vy.navrhSloucit` | {co} jsou v {n} okruzích. Stačí jeden. |
| `vy.sloucit` / `vy.rozdelit` | Sloučit do okruhu {n} / Rozdělit |
| `vy.promitnout` | Promítnout do soběstačnosti |
| `vy.doZapojeni` | Do zapojení |
| `vy.prevzatoZapojeni` | Převzato ze zapojení: {n} položek, baterie {ah} Ah, panely {wp} Wp. |
| `vy.elektrinaJenPripojka` | Z baterie topit nejde: přímotop by vzal {wh} Wh za den. Na přípojce v kempu ano. |

## 14. Hotovo, když

- Sestava „Práce z vozu“ jedním klepnutím, přepnutí Vaření plyn → indukce změní Wh na dlaždici, pruh „přes měnič“, žrouty a dny na displeji bez obnovení stránky.
- Kávovar se přidá ze 3 klepnutí (Přidat spotřebič → hledat „kafe“ → dlaždice), počet a příkon jdou změnit bez rozbalovacího seznamu.
- V zapojení „8× bodovka + 2× lampička“ v jednom okruhu dá jeden kabel s průřezem a pojistkou, skříňka ukáže obsazené sloty, 230V položky dají návrh měniče; „Promítnout do soběstačnosti“ přenese vše s hláškou „Převzato“.
- Staré odkazy všech tří stránek se otevřou se stejným výsledkem.
- Kontrola designéra (360 / 768 / 1280, světlý i tmavý, 360 při 200 %) bez nálezů; žádné číslo v UI, které nespočítal engine.

## Parkoviště (nestaví se teď)

- Řez dodávkou (`RezDodavkou`) rozsvítí zvolené vybavení podle schémat (podpisový prvek 4).
- Plyn: kolik vydrží lahev při zvolených plynových volbách (vlastní výpočet a karta).
- Hodinový průběh dne (kdy co běží) – engine dnes počítá jen denní součty.
