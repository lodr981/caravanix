import type { CSSProperties, ReactNode } from "react";

export type ComicBubble = {
  /** Text bubliny ze souboru jazyka (v obrázku nikdy text). */
  text: ReactNode;
  /** Kdo mluví (malý popisek nad textem), např. „Maskot“. */
  who?: ReactNode;
  /** Řeč (bublina s ocáskem k obrázku), nebo popisek vypravěče (obdélník bez ocásku). */
  kind?: "speech" | "caption";
};

export type ComicPanel = {
  id: string;
  /** Obrázek políčka bez textu (3 : 2). Místo něj může být `art` (SVG kreslené kódem). */
  src?: string;
  /** Menší varianta pro úzké displeje (např. 600 px). */
  srcSmall?: string;
  /** Rozměr obrázku v px (kvůli rezervaci místa). */
  width?: number;
  height?: number;
  art?: ReactNode;
  /** Popis obrázku pro čtečku (co se v políčku děje), ze souboru jazyka. */
  alt: string;
  bubbles: ComicBubble[];
};

export type ComicProps = {
  /** Nadpis komiksu, např. „Proč se přetížila zadní náprava?“. */
  title?: ReactNode;
  /** Přístupný název seznamu políček, např. „Komiks o 4 políčkách“. */
  label: string;
  panels: ComicPanel[];
};

/**
 * Krátký komiks (3–4 políčka, docs/design/STAVBA.md, oddíl 5): obrázek políčka a pod ním bublina jako text.
 * Bublina neleží přes obrázek, takže písmo je vždy čitelné (i na 360 px a při 200 %), přeložitelné a hledatelné.
 * Na úzkém kontejneru políčka pod sebou, od 40 rem 2 × 2, od 64 rem všechna v řadě. Žádný pohyb ani listování gestem.
 */
export function Comic({ title, label, panels }: ComicProps) {
  if (!panels.length) return null;
  return (
    <figure className="cx-comic" style={{ "--cx-comic-n": panels.length } as CSSProperties}>
      {title ? <figcaption className="cx-comic__title">{title}</figcaption> : null}
      <ol className="cx-comic__panels" aria-label={label}>
        {panels.map((p, i) => (
          <li key={p.id} className="cx-comic__panel">
            <div className="cx-comic__art">
              {p.art ? (
                <div role="img" aria-label={p.alt}>
                  {p.art}
                </div>
              ) : p.src ? (
                <img
                  src={p.src}
                  srcSet={p.srcSmall ? `${p.srcSmall} 600w, ${p.src} 1200w` : undefined}
                  sizes={p.srcSmall ? "(min-width: 64rem) 25vw, (min-width: 40rem) 50vw, 100vw" : undefined}
                  width={p.width}
                  height={p.height}
                  alt={p.alt}
                  loading="lazy"
                  decoding="async"
                />
              ) : null}
              <span className="cx-comic__num cx-num" aria-hidden="true">
                {i + 1}
              </span>
            </div>
            {p.bubbles.map((b, j) => (
              <p key={j} className={`cx-comic__bubble cx-comic__bubble--${b.kind ?? "speech"}`}>
                {b.who ? <span className="cx-comic__who">{b.who}</span> : null}
                <span>{b.text}</span>
              </p>
            ))}
          </li>
        ))}
      </ol>
    </figure>
  );
}
