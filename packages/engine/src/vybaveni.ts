// Společné vybavení vozu (docs/KALKULACKY_ALFA.md, kapitola O; Radek 29. 11. 2026).
// Jeden seznam vybavení pro průvodce zapojením, kalkulačku spotřebičů a soběstačnost: z kusů, příkonů a hodin
// spočítá spotřebu po sezónách (bilanceSpotrebicu), okruhy 12 V pro zapojení a výkon měniče pro 230 V (navrhMenice).

import { doporuceniVyrobcu, type RezimSchematu } from "@caravanix/data";
import { SEZONY, bilanceSpotrebicu, jmenoviteNapeti, navrhMenice, type Chyba, type Sezona, type Soustava } from "./alfa.ts";

export const MAX_POLOZEK_VYBAVENI = 60;
export const MAX_KUSU = 50;

export interface PolozkaVybaveni {
  id: string;
  nazev: string;
  /** Typ pro ikonu a značku ve schématu (např. „svetla“, „usb“, „bojler“). */
  typ: string;
  /** Počet kusů, celé 1–50. */
  ks: number;
  /** Příkon jednoho kusu [W]. */
  prikonW: number;
  na230V: boolean;
  /** Kolik kusů běží naráz (proud okruhu, výkon měniče), celé 1–ks; výchozí ks. */
  soucasneKs?: number;
  /** Hodiny na jeden kus (jako bilanceSpotrebicu). */
  hodinDenne?: number;
  hodinSezona?: Partial<Record<Sezona, number>>;
  stridaProc?: number;
  pouzitiDenne?: number;
  minutNaPouziti?: number;
  trvale?: boolean;
  /** Jen 12 V: povolený úbytek [%], výchozí 5. */
  ubytekProc?: 3 | 5 | 10;
  /** Jen 12 V: id okruhu ve skříňce; bez něj vlastní okruh s id položky. */
  okruh?: string;
  /** Jen 12 V: odběr bez okruhu ve skříňce (měnič naprázdno, monitor baterie) – jen do spotřeby. */
  bezOkruhu?: boolean;
  /** Jen 12 V: id doporučení výrobce (tabulka průřezu). */
  vyrobce?: string;
  /** Jen 230 V: velký spotřebič, z velkých běží vždy jen jeden. */
  velky?: boolean;
  rezimy?: RezimSchematu[];
}

export interface VysledekPolozkyVybaveni {
  id: string;
  WhSezony: Record<Sezona, number>;
  WhDenne: number;
  proudA: number;
  okruh: string | null;
}

export interface OkruhVybaveni {
  id: string;
  polozky: string[];
  prikonW: number;
  ubytekProc: 3 | 5 | 10;
  typ: string;
  rezimy: RezimSchematu[];
  vyrobce?: string;
}

export interface Vybaveni {
  stav: "ok";
  polozky: VysledekPolozkyVybaveni[];
  sezony: Record<Sezona, number>;
  WhDenne: number;
  okruhy: OkruhVybaveni[];
  menic230: { trvalyVykonW: number; spickaW: number; proudZBaterie: number } | null;
}

const VSECHNY_REZIMY: readonly RezimSchematu[] = ["den", "noc", "jizda", "kemp"];
const chyba = (pole: string): Chyba => ({ stav: "chyba", hlasky: ["NEPLATNY_VSTUP"], pole });
const cislo = (v: unknown, min: number, max: number) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const celeCislo = (v: unknown, min: number, max: number) => cislo(v, min, max) && Number.isInteger(v);

export function vybaveni(vstup: { napeti: Soustava; polozky: PolozkaVybaveni[]; ucinnostMenice?: number; sezona?: Sezona }): Vybaveni | Chyba {
  const { napeti, polozky, ucinnostMenice = 0.9, sezona } = (vstup ?? {}) as typeof vstup;
  if (napeti !== 12 && napeti !== 24) return chyba("napeti");
  if (!cislo(ucinnostMenice, 0.5, 1)) return chyba("ucinnostMenice");
  if (sezona !== undefined && !SEZONY.includes(sezona)) return chyba("sezona");
  if (!Array.isArray(polozky) || polozky.length > MAX_POLOZEK_VYBAVENI) return chyba("polozky");

  const idcka = new Set<string>();
  for (let i = 0; i < polozky.length; i++) {
    const p = polozky[i];
    const pole = (x: string) => `polozky[${i}].${x}`;
    if (!p || typeof p !== "object") return chyba(pole("id"));
    if (typeof p.id !== "string" || p.id === "" || idcka.has(p.id)) return chyba(pole("id"));
    idcka.add(p.id);
    if (typeof p.nazev !== "string") return chyba(pole("nazev"));
    if (typeof p.typ !== "string" || p.typ === "") return chyba(pole("typ"));
    if (typeof p.na230V !== "boolean") return chyba(pole("na230V"));
    if (!celeCislo(p.ks, 1, MAX_KUSU)) return chyba(pole("ks"));
    if (!cislo(p.prikonW, 0.1, p.na230V ? 5000 : 3000)) return chyba(pole("prikonW"));
    if (p.soucasneKs !== undefined && !celeCislo(p.soucasneKs, 1, p.ks)) return chyba(pole("soucasneKs"));
    if (p.na230V) {
      if (p.velky !== undefined && typeof p.velky !== "boolean") return chyba(pole("velky"));
    } else {
      if (p.ubytekProc !== undefined && p.ubytekProc !== 3 && p.ubytekProc !== 5 && p.ubytekProc !== 10) return chyba(pole("ubytekProc"));
      if (p.okruh !== undefined && (typeof p.okruh !== "string" || p.okruh === "")) return chyba(pole("okruh"));
      if (p.bezOkruhu !== undefined && typeof p.bezOkruhu !== "boolean") return chyba(pole("bezOkruhu"));
      if (p.vyrobce !== undefined && !doporuceniVyrobcu.polozky.some((x) => x.id === p.vyrobce)) return chyba(pole("vyrobce"));
    }
    if (p.rezimy !== undefined && (!Array.isArray(p.rezimy) || p.rezimy.some((r) => !VSECHNY_REZIMY.includes(r)))) return chyba(pole("rezimy"));
  }

  const nula = (): Record<Sezona, number> => ({ leto: 0, jaroPodzim: 0, zima: 0 });
  if (polozky.length === 0) return { stav: "ok", polozky: [], sezony: nula(), WhDenne: 0, okruhy: [], menic230: null };

  // Spotřeba: bilance jednoho kusu (stejná pravidla hodin a měniče), pak × ks.
  const bil = bilanceSpotrebicu({
    napeti,
    ucinnostMenice,
    ...(sezona ? { sezona } : {}),
    polozky: polozky.map((p) => ({
      prikonW: p.prikonW,
      na230V: p.na230V,
      ...(p.hodinDenne !== undefined ? { hodinDenne: p.hodinDenne } : {}),
      ...(p.hodinSezona !== undefined ? { hodinSezona: p.hodinSezona } : {}),
      ...(p.stridaProc !== undefined ? { stridaProc: p.stridaProc } : {}),
      ...(p.pouzitiDenne !== undefined ? { pouzitiDenne: p.pouzitiDenne } : {}),
      ...(p.minutNaPouziti !== undefined ? { minutNaPouziti: p.minutNaPouziti } : {}),
      ...(p.trvale !== undefined ? { trvale: p.trvale } : {}),
    })),
  });
  if (bil.stav !== "ok") return bil;

  const U = jmenoviteNapeti(napeti);
  const naraz = (p: PolozkaVybaveni) => (p.soucasneKs ?? p.ks) * p.prikonW;
  const okruhId = (p: PolozkaVybaveni) => (p.na230V || p.bezOkruhu ? null : (p.okruh ?? p.id));
  const vysl: VysledekPolozkyVybaveni[] = polozky.map((p, i) => {
    const b = bil.polozky[i]!;
    const WhSezony = Object.fromEntries(SEZONY.map((z) => [z, b.WhSezony[z] * p.ks])) as Record<Sezona, number>;
    return {
      id: p.id,
      WhSezony,
      WhDenne: b.WhZBaterie * p.ks,
      proudA: (p.na230V ? naraz(p) / ucinnostMenice : naraz(p)) / U,
      okruh: okruhId(p),
    };
  });
  const sezony = nula();
  for (const v of vysl) for (const z of SEZONY) sezony[z] += v.WhSezony[z];

  // Okruhy 12 V v pořadí prvního výskytu.
  const okruhy: OkruhVybaveni[] = [];
  for (const p of polozky) {
    const id = okruhId(p);
    if (id === null) continue;
    let o = okruhy.find((x) => x.id === id);
    if (!o) {
      o = { id, polozky: [], prikonW: 0, ubytekProc: 10, typ: p.typ, rezimy: [] };
      okruhy.push(o);
    }
    o.polozky.push(p.id);
    o.prikonW += naraz(p);
    o.ubytekProc = Math.min(o.ubytekProc, p.ubytekProc ?? 5) as 3 | 5 | 10;
    if (o.typ !== p.typ) o.typ = "okruh";
    const r = new Set([...o.rezimy, ...(p.rezimy ?? VSECHNY_REZIMY)]);
    o.rezimy = VSECHNY_REZIMY.filter((x) => r.has(x));
  }
  for (const o of okruhy) {
    const jedina = o.polozky.length === 1 ? polozky.find((p) => p.id === o.polozky[0]) : undefined;
    if (jedina && jedina.ks === 1 && jedina.vyrobce) o.vyrobce = jedina.vyrobce;
  }

  // Měnič pro 230 V: pořád + z velkých jen jeden.
  const ac = polozky.filter((p) => p.na230V);
  let menic230: Vybaveni["menic230"] = null;
  if (ac.length > 0) {
    const m = navrhMenice({ napeti, ucinnostMenice, model: "porad-jeden", spotrebice: ac.map((p) => ({ prikonW: naraz(p), porad: !p.velky })) });
    if (m.stav !== "ok") return chyba("polozky");
    menic230 = { trvalyVykonW: m.trvalyVykonW, spickaW: m.spickaW, proudZBaterie: m.proudZBaterie };
  }

  return { stav: "ok", polozky: vysl, sezony, WhDenne: vysl.reduce((a, v) => a + v.WhDenne, 0), okruhy, menic230 };
}
