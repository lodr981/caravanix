import type { CSSProperties, SVGProps } from "react";
import { LOGO, type LogoVariant } from "../logo.ts";

export type LogoProps = Omit<SVGProps<SVGSVGElement>, "children" | "title"> & {
  /**
   * `full` = značka se slovem (hlavička, karta ke sdílení), `mark` = jen trubička s bublinou (od 24 px),
   * `icon` = malá značka pro 16–24 px (favicon, drobné odkazy). Výchozí `full`.
   */
  variant?: LogoVariant;
  /** Výška loga: číslo v px, nebo CSS délka („1.25rem“). Šířka se dopočítá. Bez ní rozhoduje CSS třída. */
  size?: number | string;
  /**
   * Přístupný název, např. „Caravanix“. Bez něj je logo dekorativní (aria-hidden), protože název
   * nese okolní odkaz nebo text.
   */
  title?: string;
};

/**
 * Logo Caravanixu (koncept „Bublina“, docs/design/logo/LOGO.md). Obrys bere barvu textu (currentColor),
 * bublina a tečka nad „i“ jsou jasná měď (`--cx-copper`); na tmavém displeji ji přepne
 * `--cx-logo-accent: var(--cx-display-accent)`. Tak funguje ve světlém i tmavém režimu bez další varianty.
 */
export function Logo({ variant = "full", size, title, className, style, ...rest }: LogoProps) {
  const v = LOGO[variant];
  const accent = "var(--cx-logo-accent, var(--cx-copper))";
  const css: CSSProperties = { aspectRatio: `${v.width} / ${v.height}`, ...(size !== undefined ? { height: size, width: "auto" } : null), ...style };
  const line = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const mark = (
    <>
      <path d={LOGO.mark.d} strokeWidth={LOGO.stroke} {...line} />
      <ellipse {...LOGO.mark.bubble} fill={accent} />
    </>
  );
  return (
    <svg
      viewBox={`0 0 ${v.width} ${v.height}`}
      className={className ? `cx-logo ${className}` : "cx-logo"}
      style={css}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...rest}
    >
      {variant === "icon" ? (
        <>
          <path d={LOGO.icon.d} strokeWidth={LOGO.icon.stroke} {...line} />
          <ellipse {...LOGO.icon.bubble} fill={accent} />
        </>
      ) : variant === "mark" ? (
        mark
      ) : (
        <>
          <g transform={`translate(0 ${LOGO.full.vialY})`}>{mark}</g>
          <path d={LOGO.full.word} strokeWidth={LOGO.stroke} {...line} />
          <circle {...LOGO.full.dot} fill={accent} />
        </>
      )}
    </svg>
  );
}
