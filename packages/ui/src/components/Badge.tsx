import type { ReactNode } from "react";
import { IconWarn } from "../icons.tsx";

/**
 * Druh štítku. `menic` přes měnič 230 V, `velky` velký spotřebič (běží vždy jen jeden), `pripojka` jen na přípojce
 * (barvy varování a ikona), `zdroj` odkud bere energii (bez elektřiny, malý odběr 12 V), `tip` často zapomenuté,
 * `prevzato` převzatý řádek, `neutral` cokoli dalšího (např. „12 V“, „z volby Topení“).
 */
export type BadgeTone = "neutral" | "menic" | "velky" | "pripojka" | "zdroj" | "tip" | "prevzato";

export type BadgeProps = {
  tone: BadgeTone;
  /** Text štítku. Povinný: štítek nikdy nenese význam jen barvou nebo ikonou. */
  children: ReactNode;
  /** Ikona před textem (dekorativní). Štítek `pripojka` má bez ní ikonu varování. */
  icon?: ReactNode;
};

/** Štítek u položky nebo volby: malý text v zaoblené ploše, barvy jen z tokenů. */
export function Badge({ tone, children, icon }: BadgeProps) {
  const ic = icon ?? (tone === "pripojka" ? <IconWarn className="cx-icon" /> : null);
  return (
    <span className={`cx-badge cx-badge--${tone}`}>
      {ic ? (
        <span className="cx-badge__icon" aria-hidden="true">
          {ic}
        </span>
      ) : null}
      <span>{children}</span>
    </span>
  );
}
