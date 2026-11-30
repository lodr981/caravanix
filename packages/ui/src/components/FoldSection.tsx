import { useEffect, useRef, type ReactNode } from "react";

export type FoldSectionProps = {
  /** Nadpis oddílu, např. „Technický průkaz“. */
  title: ReactNode;
  /** Souhrn hodnot, vidět i u zavřeného oddílu, např. „3 500 kg · rozvor 4 035 mm“. */
  summary?: ReactNode;
  /** Otevřený při prvním vykreslení (laik ho mění nejčastěji). */
  defaultOpen?: boolean;
  /** Na širokém okně (od 64 rem) otevřít po načtení vždy (desktop má všechna zadání otevřená). */
  openWide?: boolean;
  /** Úroveň nadpisu v osnově stránky. */
  level?: 2 | 3;
  /** Zavolá se po otevření nebo zavření (např. kvůli uložení stavu). */
  onToggle?: (open: boolean) => void;
  children: ReactNode;
};

/**
 * Sbalitelný oddíl zadání (docs/design/STAVBA.md, oddíl 2): nativní `details` a `summary`, takže funguje bez
 * JavaScriptu, klávesnicí i čtečkou (stav „sbaleno / rozbaleno“ hlásí prohlížeč). Celý řádek s nadpisem a souhrnem
 * je jeden cíl aspoň 48 px; šipka je jen kresba z CSS.
 */
export function FoldSection({ title, summary, defaultOpen, openWide, level = 3, onToggle, children }: FoldSectionProps) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (openWide && ref.current && window.matchMedia?.("(min-width: 64rem)").matches) ref.current.open = true;
  }, [openWide]);
  const H = level === 2 ? "h2" : "h3";
  return (
    <details ref={ref} className="cx-fold" open={defaultOpen} onToggle={(e) => onToggle?.((e.currentTarget as HTMLDetailsElement).open)}>
      <summary className="cx-fold__summary">
        <span className="cx-fold__text">
          <H className="cx-fold__title">{title}</H>
          {summary ? <span className="cx-fold__sum">{summary}</span> : null}
        </span>
        <span className="cx-fold__chevron" aria-hidden="true" />
      </summary>
      <div className="cx-fold__body">{children}</div>
    </details>
  );
}
