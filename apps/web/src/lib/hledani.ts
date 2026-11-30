// Chytré hledání nad obsahem webu (Radek 30. 11. 2026: „vyhledávač s našeptávačem nad obsahem, hodně chytře“).
// Čistý TypeScript bez závislostí: česká normalizace (bez diakritiky, malá písmena), lehké odstranění koncovek,
// synonyma z content/cs/hledani.json, tolerance překlepů (Damerau–Levenshtein), prefix pro našeptávání,
// váhy polí (název > klíčová slova > nadpisy > popis > text). Index se staví v prohlížeči z /cs/hledani.json.

export type TypDokumentu = "nastroj" | "lekce" | "otazka" | "spotrebic" | "stranka" | "dodavka";

export interface DokumentHledani {
  id: string;
  typ: TypDokumentu;
  /** Název, popis, klíčová slova, nadpisy, text. */
  t: string;
  d: string;
  k?: string;
  h?: string;
  b?: string;
  /** Adresa (s kotvou). */
  u: string;
}

export interface DataHledani {
  docs: DokumentHledani[];
  synonyma: string[][];
}

const VAHY = { t: 8, k: 5, h: 3, d: 2, b: 1 } as const;
type Pole = keyof typeof VAHY;
const BONUS_TYPU: Record<TypDokumentu, number> = { nastroj: 1.25, lekce: 1.1, otazka: 1, stranka: 1, dodavka: 1, spotrebic: 0.9 };

/** Jeden znak bez diakritiky a malým písmenem (délka textu se zachová kvůli zvýraznění). */
function znak(c: string): string {
  const n = c.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
  if (n.length === 1 && /[\p{L}\p{N}]/u.test(n)) return n;
  if (n === "2" || n === "3") return n; // ² ³ po NFKD
  return " ";
}

/** Text bez diakritiky, malými písmeny, oddělovače jako mezera; stejná délka jako vstup. */
export function normalizuj(text: string): string {
  let out = "";
  for (const c of text) out += znak(c).charAt(0) || " ";
  return out;
}

// Koncovky od nejdelší; ponechá kmen aspoň 3 znaky. Záměrně hrubé: stačí, aby „kabelu“, „kabely“ a „kabel“ splynuly.
const KONCOVKY = [
  "ovanim", "ovani", "ovych", "ovymi", "ovemu", "ejsich", "ejsi",
  "ami", "emi", "ach", "ich", "ych", "ymi", "imi", "eho", "emu", "ovi", "ove", "ova", "ovy", "ani", "eni",
  "kami", "kach", "kou", "ou", "em", "im", "ym", "um", "es", "ka", "ky", "ku", "ek", "ce", "ci",
  "a", "e", "i", "o", "u", "y",
];

export function kmen(slovo: string): string {
  if (slovo.length < 4 || /^\d/.test(slovo)) return slovo;
  for (const k of KONCOVKY) {
    if (slovo.endsWith(k) && slovo.length - k.length >= 3) return slovo.slice(0, -k.length);
  }
  return slovo;
}

export function slova(text: string): string[] {
  return normalizuj(text).split(" ").filter((s) => s.length >= 2 || /\d/.test(s));
}

/** Damerau–Levenshtein (optimal string alignment), s předčasným ukončením nad mezí. */
export function vzdalenost(a: string, b: string, mez = 2): number {
  if (Math.abs(a.length - b.length) > mez) return mez + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    let radekMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + 1);
      d[i]![j] = v;
      radekMin = Math.min(radekMin, v);
    }
    if (radekMin > mez) return mez + 1;
  }
  return d[a.length]![b.length]!;
}

interface Vyskyt {
  doc: number;
  vaha: number;
}

export interface Index {
  docs: DokumentHledani[];
  /** kmen → výskyty s váhou pole */
  postings: Map<string, Vyskyt[]>;
  /** kmeny podle prvních dvou písmen (pro prefix a překlepy) */
  slovnik: string[];
  /** kmen → skupiny synonym (jako seznamy kmenů slov) */
  synonyma: Map<string, string[][]>;
  idf: Map<string, number>;
}

export function postavIndex(data: DataHledani): Index {
  const postings = new Map<string, Vyskyt[]>();
  data.docs.forEach((doc, i) => {
    const vahy = new Map<string, number>();
    for (const pole of Object.keys(VAHY) as Pole[]) {
      const text = doc[pole];
      if (!text) continue;
      const pocty = new Map<string, number>();
      for (const s of slova(text)) {
        const k = kmen(s);
        pocty.set(k, (pocty.get(k) ?? 0) + 1);
      }
      // Pole: váha × (1 + log četnosti), aby dlouhý text nepřebil název.
      for (const [k, n] of pocty) vahy.set(k, Math.max(vahy.get(k) ?? 0, VAHY[pole] * (1 + Math.log(n))));
    }
    for (const [k, vaha] of vahy) {
      let p = postings.get(k);
      if (!p) postings.set(k, (p = []));
      p.push({ doc: i, vaha });
    }
  });
  const idf = new Map<string, number>();
  const N = data.docs.length;
  for (const [k, p] of postings) idf.set(k, Math.log(1 + N / p.length));
  const synonyma = new Map<string, string[][]>();
  for (const skupina of data.synonyma) {
    const frazy = skupina.map((f) => slova(f).map(kmen)).filter((f) => f.length > 0);
    for (const f of frazy) {
      for (const k of f) {
        const s = synonyma.get(k) ?? [];
        s.push(...frazy.filter((x) => x !== f));
        synonyma.set(k, s);
      }
    }
  }
  return { docs: data.docs, postings, slovnik: [...postings.keys()].sort(), synonyma, idf };
}

export interface Vysledek {
  doc: DokumentHledani;
  skore: number;
  /** Úryvek s rozsahy ke zvýraznění [od, do) v řetězci `uryvek`. */
  uryvek: string;
  zvyrazneni: [number, number][];
  /** Kmeny, které dokument opravdu obsahuje (pro zvýraznění). */
  shody: string[];
}

interface Alternativa {
  kmen: string;
  vaha: number;
}

/** Varianty jednoho slova dotazu: přesný kmen, synonyma, prefix (poslední slovo při psaní), překlepy. */
function varianty(ix: Index, s: string, posledni: boolean, synonymaKmenu: Set<string>): Alternativa[] {
  const k = kmen(s);
  const alt = new Map<string, number>();
  const pridej = (x: string, v: number) => {
    if (ix.postings.has(x) && v > (alt.get(x) ?? 0)) alt.set(x, v);
  };
  pridej(k, 1);
  pridej(s, 1);
  for (const x of synonymaKmenu) pridej(x, 0.85);
  if (posledni && s.length >= 2) {
    for (const x of ix.slovnik) if (x.startsWith(s) || x.startsWith(k)) pridej(x, x === k ? 1 : 0.7);
  }
  // Překlepy jen u delších slov a jen když slovo nemá přesnou ani předponovou shodu (nález revize S19: příliš volné).
  if (s.length >= 5 && alt.size === 0) {
    const mez = s.length >= 8 ? 2 : 1;
    for (const x of ix.slovnik) {
      if (x[0] !== k[0] && x[0] !== s[0]) continue;
      const d = Math.min(vzdalenost(k, x, mez), vzdalenost(s, x, mez));
      if (d <= mez) pridej(x, d === 1 ? 0.6 : 0.4);
    }
  }
  return [...alt].map(([kmen, vaha]) => ({ kmen, vaha }));
}

/** Kmeny synonym, jejichž fráze celá sedí ve slovech dotazu (i víceslovná, např. „šedá voda“). */
function synonymaDotazu(ix: Index, kmeny: string[]): Map<number, Set<string>> {
  const out = new Map<number, Set<string>>();
  kmeny.forEach((k, i) => {
    for (const fraze of ix.synonyma.get(k) ?? []) {
      const set = out.get(i) ?? new Set<string>();
      for (const x of fraze) set.add(x);
      out.set(i, set);
    }
  });
  return out;
}

// Slova bez obsahu (normalizovaná); z dotazu se vynechají, pokud v něm zbude něco jiného.
const BEZ_OBSAHU = new Set(
  "a i v ve na do se si je jsou k ke s z ze o u pro jak jaky jaka jake jakou co kde kdy proc to ten ta mi me muj moje nebo ale by bych kdyz ktery ktera ktere od po pri za nez mam mate muzu lze kolik".split(" "),
);

export function hledej(ix: Index, dotaz: string, limit = 20): Vysledek[] {
  const vse = slova(dotaz);
  // Bez slov bez obsahu a bez krátkých čísel („3“ a „5“ z „3,5 t“), pokud zbude něco jiného.
  const obsah = vse.filter((x) => !BEZ_OBSAHU.has(x) && !/^\d{1,2}$/.test(x));
  const s = obsah.length ? obsah : vse;
  if (s.length === 0) return [];
  const kmeny = s.map(kmen);
  const syn = synonymaDotazu(ix, kmeny);
  const skore = new Map<number, number>();
  const pokryti = new Map<number, number>();
  const shody = new Map<number, Set<string>>();
  let neznameSlovo = false;
  s.forEach((slovo, i) => {
    const alt = varianty(ix, slovo, i === s.length - 1, syn.get(i) ?? new Set());
    // Slovo, které na webu nemá žádnou shodu (např. značka, kterou nemáme): poctivě nic, ne náhodné výsledky.
    if (alt.length === 0 && slovo.length >= 4 && !/^\d+$/.test(slovo)) neznameSlovo = true;
    const nejlepsi = new Map<number, number>();
    for (const a of alt) {
      const idf = ix.idf.get(a.kmen) ?? 0;
      for (const p of ix.postings.get(a.kmen) ?? []) {
        const v = p.vaha * idf * a.vaha;
        if (v > (nejlepsi.get(p.doc) ?? 0)) nejlepsi.set(p.doc, v);
        const sh = shody.get(p.doc) ?? new Set<string>();
        sh.add(a.kmen);
        shody.set(p.doc, sh);
      }
    }
    for (const [doc, v] of nejlepsi) {
      skore.set(doc, (skore.get(doc) ?? 0) + v);
      pokryti.set(doc, (pokryti.get(doc) ?? 0) + 1);
    }
  });
  if (neznameSlovo) return [];
  // Dokumenty se všemi slovy dotazu dostanou velký bonus (AND), ostatní zůstanou jako záloha (OR).
  const vysledky = [...skore].map(([doc, sk]) => {
    const vse = pokryti.get(doc) === s.length;
    const d = ix.docs[doc]!;
    return { doc, skore: sk * BONUS_TYPU[d.typ] * (vse ? 3 : (pokryti.get(doc)! / s.length)) };
  });
  vysledky.sort((a, b) => b.skore - a.skore);
  // Slabé výsledky ořízneme: méně než pětina nejlepšího skóre laika jen mate (revize S19).
  const nejlepsi = vysledky[0]?.skore ?? 0;
  const silne = vysledky.filter((v) => v.skore >= nejlepsi * 0.3);
  return silne.slice(0, limit).map(({ doc, skore: sk }) => {
    const d = ix.docs[doc]!;
    const u = uryvek(d, [...(shody.get(doc) ?? [])]);
    return { doc: d, skore: sk, uryvek: u.text, zvyrazneni: u.rozsahy, shody: [...(shody.get(doc) ?? [])] };
  });
}

/** Úryvek kolem první shody v popisu nebo textu (nejvýš ~180 znaků) a rozsahy ke zvýraznění. */
export function uryvek(d: DokumentHledani, kmeny: string[], delka = 180): { text: string; rozsahy: [number, number][] } {
  const zdroje = [d.d, d.b ?? "", d.h ?? ""].filter(Boolean);
  for (const z of zdroje) {
    if (!kmeny.length) break;
    const n = normalizuj(z);
    let pozice = -1;
    for (const k of kmeny) {
      const re = new RegExp(`(^|\\s)${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "u");
      const m = re.exec(n);
      if (m && (pozice < 0 || m.index < pozice)) pozice = m.index + m[1]!.length;
    }
    if (pozice < 0) continue;
    const start = pozice < 0 ? 0 : Math.max(0, z.lastIndexOf(" ", Math.max(0, pozice - 60)) + 1);
    let konec = Math.min(z.length, start + delka);
    if (konec < z.length) konec = Math.max(start + 40, z.lastIndexOf(" ", konec));
    const text = (start > 0 ? "… " : "") + z.slice(start, konec).trim() + (konec < z.length ? " …" : "");
    return { text, rozsahy: zvyrazni(text, kmeny) };
  }
  return { text: d.d, rozsahy: zvyrazni(d.d, kmeny) };
}

/** Rozsahy slov v textu, jejichž normalizovaný tvar začíná některým kmenem. */
export function zvyrazni(text: string, kmeny: string[]): [number, number][] {
  const n = normalizuj(text);
  const out: [number, number][] = [];
  const re = /[\p{L}\p{N}]+/gu;
  let m: RegExpExecArray | null;
  while ((m = re.exec(n))) {
    if (kmeny.some((k) => k.length >= 2 && m![0].startsWith(k))) out.push([m.index, m.index + m[0].length]);
  }
  return out;
}

/** Návrhy dokončení posledního slova (pro našeptávač bez výsledků). */
export function doplneni(ix: Index, dotaz: string, limit = 5): string[] {
  const s = slova(dotaz);
  const posl = s[s.length - 1];
  if (!posl || posl.length < 2) return [];
  return ix.slovnik.filter((x) => x.startsWith(posl) && x !== posl).slice(0, limit);
}
