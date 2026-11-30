import type { ReactNode } from "react";
import { IconMoon, IconSearch, IconSun } from "../icons.tsx";
import { THEME_TOGGLE_ATTR } from "../theme.ts";
import { Logo } from "./Logo.tsx";

export type ThemeToggleProps = {
  /** Text tlačítka ve světlém režimu (přepne na tmavý), např. „Tmavý režim“. */
  toDark: ReactNode;
  /** Text tlačítka v tmavém režimu (přepne na světlý), např. „Světlý režim“. */
  toLight: ReactNode;
  /** Krátký text pod ikonou na telefonu (do 30 rem), např. „Tmavý“. Bez něj platí dlouhý. */
  toDarkShort?: ReactNode;
  /** Krátký text pod ikonou na telefonu, např. „Světlý“. */
  toLightShort?: ReactNode;
};

/** Text nástroje v hlavičce: na telefonu krátký (pod ikonou), jinak dlouhý (vedle ikony). Ikona nikdy bez slova. */
function ToolText({ long, short }: { long: ReactNode; short?: ReactNode }) {
  if (!short) return <span>{long}</span>;
  return (
    <>
      <span className="cx-tool__long">{long}</span>
      <span className="cx-tool__short">{short}</span>
    </>
  );
}

/**
 * Přepínač režimu. Obsluhu kliknutí dělá inline skript z `themeInitScript` (delegovaný posluchač),
 * takže tlačítko funguje bez hydratace. Viditelný text vždy říká, na co se přepne; který text je vidět,
 * určuje CSS podle <html data-theme>. Bez JavaScriptu je tlačítko skryté a platí nastavení zařízení.
 */
export function ThemeToggle({ toDark, toLight, toDarkShort, toLightShort }: ThemeToggleProps) {
  return (
    <button type="button" className="cx-btn cx-btn--secondary cx-tool cx-theme-toggle" {...{ [THEME_TOGGLE_ATTR]: "" }}>
      <span className="cx-theme-toggle__to-dark">
        <IconMoon className="cx-icon" />
        <ToolText long={toDark} short={toDarkShort} />
      </span>
      <span className="cx-theme-toggle__to-light">
        <IconSun className="cx-icon" />
        <ToolText long={toLight} short={toLightShort} />
      </span>
    </button>
  );
}

export type NavItem = { href: string; label: ReactNode; current?: boolean };

export type HeaderSearchProps = {
  /** Text tlačítka, např. „Hledat“. */
  label: ReactNode;
  /** id panelu s polem hledání (pod hlavičkou), který tlačítko na telefonu a tabletu rozbalí. */
  controls: string;
};

export type SiteHeaderProps = {
  /** Název webu. Viditelně ho nese logo (značka se slovem), text zůstává pro čtečky, když chybí `brandLabel`. */
  brand: ReactNode;
  brandHref: string;
  /** Přístupný název odkazu na úvod, např. „Caravanix, úvodní stránka“. */
  brandLabel?: string;
  /** Odkazy hlavní navigace. Na mobilu se zalomí pod značku, nic se neschovává do menu. */
  nav?: NavItem[];
  /** Přístupný název navigace, např. „Hlavní navigace“. */
  navLabel?: string;
  /** Texty přepínače režimu. */
  theme: ThemeToggleProps;
  /**
   * Tlačítko „Hledat“ (pod 64 rem): rozbalí panel s polem hledání. Obsluhu dělá inline skript stránky
   * (atribut `data-cx-search-toggle`); bez JavaScriptu je tlačítko skryté a pole je vidět vždy.
   */
  search?: HeaderSearchProps;
  /** Odkaz „Přeskočit na obsah“ (cíl a text). */
  skip?: { href: string; label: ReactNode };
};

export function SiteHeader({ brand, brandHref, brandLabel, nav, navLabel, theme, search, skip }: SiteHeaderProps) {
  return (
    <header className="cx-header">
      {skip ? (
        <a className="cx-skip" href={skip.href}>
          {skip.label}
        </a>
      ) : null}
      <div className="cx-wrap cx-header__inner">
        <a className="cx-brand" href={brandHref} aria-label={brandLabel}>
          <Logo variant="full" className="cx-brand__logo" />
          <span className="cx-visually-hidden">{brand}</span>
        </a>
        {nav?.length ? (
          <nav className="cx-nav" aria-label={navLabel}>
            <ul>
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} aria-current={n.current ? "page" : undefined}>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        <div className="cx-header__tools">
          {search ? (
            <button
              type="button"
              className="cx-btn cx-btn--secondary cx-tool cx-search-toggle"
              aria-expanded="false"
              aria-controls={search.controls}
              data-cx-search-toggle=""
            >
              <span>
                <IconSearch className="cx-icon" />
                <span>{search.label}</span>
              </span>
            </button>
          ) : null}
          <ThemeToggle {...theme} />
        </div>
      </div>
    </header>
  );
}
