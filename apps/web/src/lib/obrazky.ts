// Rastrové obrázky z apps/web/public/obrazky/<nazev>/ (ilustrátor, tools/obrazek.mjs): vybraná varianta je v meta.json
// („vybrana“: "v1" | "v2" …), soubory <varianta>-1200.webp a <varianta>-600.webp. Jen při sestavení (Node).
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import komiksy from "../../../../content/cs/komiksy.json";

const KORENY = [resolve(process.cwd(), "public/obrazky"), resolve(process.cwd(), "apps/web/public/obrazky")];
const koren = () => KORENY.find((k) => existsSync(k)) ?? KORENY[0]!;

export interface Obrazek {
  /** 1200 × 800 a 600 × 400 (3 : 2). */
  src: string;
  srcSmall: string;
  width: number;
  height: number;
}

/** Vybraná varianta obrázku, nebo null, když složka nebo soubory chybí. */
export function obrazek(nazev: string): Obrazek | null {
  const slozka = join(koren(), nazev);
  try {
    const meta = JSON.parse(readFileSync(join(slozka, "meta.json"), "utf8")) as { vybrana?: string };
    const v = meta.vybrana ?? "v1";
    if (!existsSync(join(slozka, `${v}-1200.webp`))) return null;
    return { src: `/obrazky/${nazev}/${v}-1200.webp`, srcSmall: `/obrazky/${nazev}/${v}-600.webp`, width: 1200, height: 800 };
  } catch {
    return null;
  }
}

interface BublinaKomiksu {
  text: string;
  kind: "speech" | "caption";
}
export interface PolickoKomiksu {
  id: string;
  src: string;
  srcSmall: string;
  alt: string;
  bubbles: BublinaKomiksu[];
}

/** Komiks z content/cs/komiksy.json jen s políčky, jejichž obrázek existuje; null, když chybí všechny. */
export function komiks(klic: keyof typeof komiksy): { title: string; label: string; panels: PolickoKomiksu[] } | null {
  const k = komiksy[klic];
  if (!k) return null;
  const panels = k.policka
    .map((p) => {
      const o = obrazek(p.obrazek);
      return o ? { id: p.obrazek, src: o.src, srcSmall: o.srcSmall, alt: p.alt, bubbles: p.bubliny as BublinaKomiksu[] } : null;
    })
    .filter((p): p is PolickoKomiksu => p !== null);
  // Komiks bez některého políčka nedává smysl – ukáže se jen celý.
  return panels.length === k.policka.length ? { title: k.titulek, label: k.popisek, panels } : null;
}
