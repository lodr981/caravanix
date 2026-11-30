// Katalogy spotřebičů a komponent, pravidla, karty tvrzení a jejich schémata.
// Každá hodnota v datových tabulkách nese ID karty tvrzení (docs/karty/).

import odporVodicuJson from "./odpor-vodicu.json" with { type: "json" };
import pojistkyJson from "./pojistky.json" with { type: "json" };
import solarMestaJson from "./solar-mesta.json" with { type: "json" };
import doporuceniJson from "./doporuceni-vyrobcu.json" with { type: "json" };

export interface OdporVodice {
  /** Průřez [mm²]. */
  prurez: number;
  /** Max. odpor vodiče ze zdroje [Ω/km]. */
  odporOhmKm: number;
  /** Měrný odpor [Ω·mm²/m] = odporOhmKm × prurez / 1000, zaokrouhleno na 4 desetinná místa. */
  rho: number;
  karta: string;
}

export type RodinaPojistky = "ATOF" | "MIDI" | "MEGA";

export interface Pojistka {
  rodina: RodinaPojistky;
  /** Jmenovitý proud [A]. */
  jmenovita: number;
  /** Dovolený trvalý proud při 20 °C podle tabulky výrobce [A]. */
  trvaly20: number;
  /** Dovolený trvalý proud při 65 °C podle tabulky výrobce [A]. */
  trvaly65: number;
  karta: string;
}

export interface Tabulka<T> {
  verze: string;
  polozky: readonly T[];
}

export const odporVodicu: Tabulka<OdporVodice> = odporVodicuJson as Tabulka<OdporVodice>;
export const pojistky: Tabulka<Pojistka> = pojistkyJson as Tabulka<Pojistka>;

export interface MestoSolar {
  id: string;
  nazev: string;
  zeme: string;
  /** Průměrný denní výnos panelu vodorovně [kWh na 1 kWp za den], leden–prosinec, bez ztrát systému. */
  kWhNaKWpDen: number[];
  karta: string;
}

export interface DataSolarMesta {
  verze: string;
  vychoziZtraty: number;
  kartaZtraty: string;
  mesta: MestoSolar[];
}

/** Měsíční průměry výnosu soláru podle měst (K-SOLAR-0001) a výchozí ztráty systému (K-SOLAR-0002). */
export const solarMesta: DataSolarMesta = solarMestaJson as DataSolarMesta;

import spotrebiceJson from "./spotrebice.json" with { type: "json" };

export type SkupinaSpotrebice = "chlazeni" | "klimatizace" | "topeni" | "vareni" | "voda" | "elektronika" | "hygiena" | "komfort" | "staly-odber";

/**
 * Výběr vybavení vozu (docs/design/VYBAVENI.md, docs/KALKULACKY_ALFA.md kap. O). `navrh` je příklad použití
 * k úpravě (stejný status jako příklady kalkulaček), ne číslo z karty; příkon a rozsah jsou z karty položky.
 */
export interface VybavaKatalogu {
  /** Filtr v panelu přidávání: kuchyně, chlazení a klima, topení a voda, práce a zábava, nabíjení, světla a větrání, hygiena a zdraví, zásuvky, běží pořád. */
  kategorie: "kuchyne" | "chlazeni" | "topeni" | "prace" | "nabijeni" | "svetla" | "hygiena" | "zasuvky" | "stale";
  /** Klíč ikony z @caravanix/ui (Icon + klíč), chybějící = obecná zásuvka. */
  ikona: string;
  /** pevne = okruh ve skříňce, zasuvka12/usb = ze zásuvky, zasuvka = sama zásuvka, 230 = přes měnič, pripojka = jen z přípojky, primo = bez okruhu (měnič, monitor). */
  pripojeni: "pevne" | "zasuvka12" | "usb" | "zasuvka" | "230" | "pripojka" | "primo";
  palivo?: "plyn" | "nafta";
  velky230?: boolean;
  ubytekProc?: 3 | 5 | 10;
  /** Id doporučení výrobce pro průřez (doporuceni-vyrobcu.json). */
  vyrobce?: string;
  /** Položky se stejným návrhem okruhu nabídne web sloučit do jednoho okruhu. */
  navrhOkruhu?: string;
  tip?: boolean;
  navrh: {
    hodin?: number;
    hodinSezona?: Partial<Record<"leto" | "jaroPodzim" | "zima", number>>;
    pouziti?: number;
    minut?: number;
    trvale?: boolean;
    ks?: number;
  };
}

export interface SpotrebicKatalogu {
  id: string;
  skupina: SkupinaSpotrebice;
  nazev: string;
  napajeni: "12V" | "12/24V" | "230V";
  /** Typický příkon v běhu [W]. */
  prikonW: number;
  /** Rozsah příkonu typických modelů [W]. */
  rozsahW: [number, number];
  /** Typická doba chodu za den [h], je-li podložená; jinak null. */
  hodinDenne: number | null;
  /** Doba chodu za den [h] podle sezóny, jen když ji podloží karta; chybějící sezóna použije hodinDenne. */
  hodinSezona?: Partial<Record<"leto" | "jaroPodzim" | "zima", number>>;
  /** Rozběh nebo start [W], je-li v datasheetu; jinak null. */
  spickaW: number | null;
  /** Odběr v pohotovosti [W], je-li v datasheetu. */
  pohotovostW?: number;
  poznamka: string;
  karta: string;
  /** Údaje pro výběr vybavení; bez nich se položka ve výběru nenabízí. */
  vybava?: VybavaKatalogu;
}

/** Přehledový katalog spotřebičů s typickými příkony (karty K-SPOTR-0001 až 0010 a 0040 až 0052). */
export const spotrebice: Tabulka<SpotrebicKatalogu> = spotrebiceJson as unknown as Tabulka<SpotrebicKatalogu>;

import r1Json from "./projekty/r1.json" with { type: "json" };

export type RezimSchematu = "den" | "noc" | "jizda" | "kemp";

export interface KomponentaProjektu {
  id: string;
  typ: string;
  nazev: string;
  /** Logická poloha pro rozložení schématu (sloupec zleva, řádek shora). */
  sloupec: number;
  radek: number;
}

export interface KabelProjektu {
  id: string;
  od: string;
  do: string;
  /** solar = kabel od panelů (dimenzuje se podle návodu regulátoru, kalkulačka průřezu ho nepočítá). */
  /** solar = kabel od panelů, ac = přívod 230 V k nabíječce; oba se volí podle návodu výrobce, kalkulačka průřezu je nepočítá. */
  druh?: "solar" | "ac";
  proudA?: number;
  prikonW?: number;
  delkaM?: number;
  ubytekProc?: 3 | 5 | 10;
  rezimy: RezimSchematu[];
  popis?: string;
  /** Typický spotřebič s doporučením výrobce (id z doporuceni-vyrobcu.json); průřez = větší z výpočtu a výrobce. */
  vyrobce?: string;
  /** Kde je pojistka kabelu: u začátku (od), u konce (do), na obou koncích, nebo žádná (jistí prvek v cestě). Výchozí „od“. */
  pojistkaU?: "od" | "do" | "obe" | "zadna";
  /** Prvky v cestě kabelu (kreslí se na čáře): hlavní pojistka, vypínač, bočník, odpojovač FV, chránič s jističem, přepínač. */
  prvky?: PrvekKabelu[];
}

export interface PrvekKabelu {
  typ: "hlavni-pojistka" | "vypinac" | "bocnik" | "odpojovac-fv" | "chranic-jistic" | "prepinac";
  /** Hodnota prvku (např. hlavní pojistka v A), je-li spočítaná. */
  hodnotaA?: number;
}

export interface Projekt {
  id: string;
  nazev: string;
  poznamka: string;
  napeti: 12 | 24;
  komponenty: KomponentaProjektu[];
  kabely: KabelProjektu[];
}

/** Referenční projekt R1 (malá dodávka) pro živé schéma. */
export const projektR1: Projekt = r1Json as unknown as Projekt;

// ---------------------------------------------------------------------------
// Doporučení výrobců k průřezu napájecího kabelu (karty K-VYROBCE, Radek 18. 11. 2026).
// ---------------------------------------------------------------------------

export interface RadekTabulkyVyrobce {
  /** Průřez [mm²] z řady kalkulačky (AWG a jiné hodnoty výrobce zaokrouhlené nahoru). */
  prurez: number;
  /** Nejdelší délka kabelu pro tento průřez [m]. */
  maxDelkaM: number;
}

export interface DoporuceniVyrobce {
  id: string;
  skupina: "lednice" | "cerpadlo" | "menic" | "topeni" | "booster";
  nazev: string;
  /** Karta s tabulkou výrobce (docs/karty). */
  karta: string;
  /** Tabulky podle napětí soustavy; chybí-li napětí, výrobce pro něj nic neuvádí. */
  tabulky: Partial<Record<"12" | "24", RadekTabulkyVyrobce[]>>;
  /** jedna = délka baterie → zařízení; celkova = součet délek všech vodičů okruhu (tam i zpět). */
  delka: "jedna" | "celkova";
  /** Pojistka předepsaná výrobcem [A] podle napětí; null = podle štítku / návodu. */
  pojistkaA: Partial<Record<"12" | "24", number>> | null;
  /** Nejmenší průřez, který výrobce připouští bez ohledu na délku [mm²]. */
  minPrurez?: number;
  /** Proč výrobce chce víc: rozběhový proud, proud jištění, nebo jmenovitý výkon zařízení. */
  duvod: "rozbeh" | "jisteni" | "jmenovity" | "booster";
  /** Hodnota, kterou kalkulačka předvyplní po výběru zařízení (měnič: jeho trvalý výkon, ne zátěž). */
  navrh: { rezim: "P" | "I"; hodnota: number; ubytekProc: 3 | 5 | 10; karta: string; popis: string };
}

export const doporuceniVyrobcu: Tabulka<DoporuceniVyrobce> = doporuceniJson as unknown as Tabulka<DoporuceniVyrobce>;

// ---------------------------------------------------------------------------
// Katalog dodávek 2006–2026 (Radek 30. 11. 2026): motory, rozvody, oleje, slabá místa, mýty.
// Podklad: docs/obsah/dodavky/*.json (rešerše + ověření), sloučeno skriptem tools/dodavky.mjs.
// ---------------------------------------------------------------------------

import dodavkyJson from "./dodavky.json" with { type: "json" };

export interface ZdrojDodavky {
  nazev: string;
  url: string;
  misto?: string;
  /** O = otevřeno, S = úryvek nebo sekundární zdroj, N = neotevřeno. */
  stav: "O" | "S" | "N";
}
export interface ModelDodavky {
  id: string;
  skupina: string;
  znacka: string;
  model: string;
  generace: string;
  od: number;
  do: number | null;
  dvojcata: string[];
  motory: string[];
  poznamka?: string;
  zdroje: ZdrojDodavky[];
}
export interface MotorDodavky {
  id: string;
  skupina: string;
  nazev: string;
  kod: string;
  palivo: string;
  objemCm3: number;
  vykonyKw: number[];
  euro: string[];
  od: number;
  do: number | null;
  rozvod: { typ: string; vymenaKm: number; vymenaLet: number; poznamka?: string; zdroje: ZdrojDodavky[] };
  olej: { specifikace: string[]; viskozita: string; objemL: number; intervalKm: number; intervalMesicu: number; poznamka?: string; zdroje: ZdrojDodavky[] };
  pozor: { text: string; sila: "dolozeno" | "caste-potize" | "nedolozeno"; zdroje: ZdrojDodavky[] }[];
  nedoporucit?: { text: string; zdroje: ZdrojDodavky[] };
  myty: { tvrzeni: string; pravda: string; zdroje: ZdrojDodavky[] }[];
}
export interface KatalogDodavek {
  datum: string;
  modely: ModelDodavky[];
  motory: MotorDodavky[];
}
export const dodavky: KatalogDodavek = dodavkyJson as unknown as KatalogDodavek;
