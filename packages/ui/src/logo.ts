// Logo Caravanixu, koncept „Bublina“ (docs/design/logo/LOGO.md): trubička vodováhy s měděnou bublinou
// a slovo „caravanix“ kreslené jednou linkou se zaoblenými konci; tečka nad „i“ je druhá měděná bublina.
// Vlastní kresba projektu, žádné písmo (nic k licencování). Geometrie je spočítaná jednou a tady zapsaná:
// trubička 52 × 24, tah 2,8; písmo x-výška 20, oblouky o poloměru 10; mezery v obrysu trubičky = rysky.
// Jediný zdroj pravdy pro React komponentu Logo, náhledy odkazů (shareImage.ts) a favicon (tools/design/logo.mjs).

export type LogoVariant = "mark" | "full" | "icon";

export const LOGO = {
  /** Tah trubičky i písma (v jednotkách viewBoxu značky a sestavy). */
  stroke: 2.8,
  /** Samotná značka: trubička s bublinou. Od 24 px výšky; menší velikosti mají variantu `icon`. */
  mark: {
    width: 54.8,
    height: 26.8,
    d: "M10.91 1.66A12 12 0 0 0 10.91 25.14M43.89 1.66A12 12 0 0 1 43.89 25.14M16.5 1.4H38.3M16.5 25.4H38.3",
    bubble: { cx: 27.4, cy: 11.4, rx: 7.3, ry: 4.6 },
  },
  /** Značka se slovem. Trubička je na středu x-výšky, účaří je y = 30,4. */
  full: {
    width: 263.6,
    height: 34,
    vialY: 7,
    word:
      "M84.89 12.97A10 10 0 1 0 84.89 27.83M100.39 10.4A10 10 0 1 0 100.39 30.4A10 10 0 1 0 100.39 10.4M110.39 10.4V30.4" +
      "M118.39 30.4V20.4A10 10 0 0 1 128.39 10.4M141.89 10.4A10 10 0 1 0 141.89 30.4A10 10 0 1 0 141.89 10.4M151.89 10.4V30.4" +
      "M157.89 10.4L167.39 30.4L176.89 10.4M191.89 10.4A10 10 0 1 0 191.89 30.4A10 10 0 1 0 191.89 10.4M201.89 10.4V30.4" +
      "M209.89 30.4V20.4A10 10 0 0 1 229.89 20.4V30.4M237.89 10.4V30.4M243.89 10.4L261.89 30.4M261.89 10.4L243.89 30.4",
    dot: { cx: 237.89, cy: 2.4, r: 2.3 },
  },
  /** Malá značka na mřížce 32 (favicon, 16–24 px): kratší trubička, silnější tah, větší bublina. */
  icon: {
    width: 32,
    height: 32,
    stroke: 3.2,
    d: "M7.78 9.11A7 7 0 0 0 7.78 22.89M24.22 9.11A7 7 0 0 1 24.22 22.89M12.26 9H19.74M12.26 23H19.74",
    bubble: { cx: 16, cy: 15, rx: 4.6, ry: 3 },
  },
} as const;

const line = (d: string, stroke: number, ink: string) =>
  `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ellipse = (b: { cx: number; cy: number; rx: number; ry: number }, fill: string) =>
  `<ellipse cx="${b.cx}" cy="${b.cy}" rx="${b.rx}" ry="${b.ry}" fill="${fill}"/>`;

/** Vnitřek SVG (bez kořenového prvku) v souřadnicích viewBoxu dané varianty. Barvy jako CSS hodnoty. */
export function logoShapes(variant: LogoVariant, ink: string, accent: string): string {
  if (variant === "icon") return line(LOGO.icon.d, LOGO.icon.stroke, ink) + ellipse(LOGO.icon.bubble, accent);
  const mark = line(LOGO.mark.d, LOGO.stroke, ink) + ellipse(LOGO.mark.bubble, accent);
  if (variant === "mark") return mark;
  const { word, dot, vialY } = LOGO.full;
  return `<g transform="translate(0 ${vialY})">${mark}</g>${line(word, LOGO.stroke, ink)}<circle cx="${dot.cx}" cy="${dot.cy}" r="${dot.r}" fill="${accent}"/>`;
}

export function logoViewBox(variant: LogoVariant): { width: number; height: number } {
  return { width: LOGO[variant].width, height: LOGO[variant].height };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Samostatné SVG loga (soubory, náhledy odkazů, PNG). `background` přidá podklad (dlaždice ikony),
 * `pad` okraj kolem značky v jednotkách viewBoxu, `radius` zaoblení podkladu.
 */
export function logoSvg(o: {
  variant?: LogoVariant;
  ink: string;
  accent: string;
  title?: string;
  background?: string;
  pad?: number;
  radius?: number;
  width?: number;
  height?: number;
}): string {
  const v = o.variant ?? "full";
  const { width, height } = logoViewBox(v);
  const p = o.pad ?? 0;
  const vb = `${-p} ${-p} ${width + 2 * p} ${height + 2 * p}`;
  const size = o.width || o.height ? ` width="${o.width ?? ""}" height="${o.height ?? ""}"`.replace(/ (width|height)=""/g, "") : "";
  const bg = o.background
    ? `<rect x="${-p}" y="${-p}" width="${width + 2 * p}" height="${height + 2 * p}" rx="${o.radius ?? 0}" fill="${o.background}"/>`
    : "";
  const title = o.title ? `<title>${esc(o.title)}</title>` : "";
  const a11y = o.title ? ` role="img"` : ` aria-hidden="true"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${size}${a11y}>${title}${bg}${logoShapes(v, o.ink, o.accent)}</svg>`;
}
