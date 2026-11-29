import { useId, type CSSProperties, type ReactNode } from "react";
import { IconOk } from "../icons.tsx";

export type OptionTile<T extends string> = {
  value: T;
  /** Název volby, např. „Indukce“. */
  label: ReactNode;
  /** Ikona nad názvem (dekorativní). */
  icon?: ReactNode;
  /** Štítek nebo štítky (`Badge`), např. „přes měnič 230 V“. */
  badge?: ReactNode;
  /** Hodnota volby už naformátovaná, např. „1 111 Wh“ (číslo z enginu). */
  detail?: ReactNode;
  /** Pruh poměru 0–1 k nejnáročnější volbě (převedený výstup výpočtu). Bez hodnoty se pruh nekreslí. */
  share?: number;
  /** Druhý řádek pod hodnotou, např. „v zimě 200 Wh“ nebo krátké vysvětlení. */
  sub?: ReactNode;
};

export type OptionTilesProps<T extends string> = {
  /** Popisek skupiny (legend), např. „Vaření“. Vždy viditelný. */
  legend: ReactNode;
  /** Věta pod dlaždicemi. */
  hint?: ReactNode;
  /** Název skupiny přepínačů (jedinečný na stránce). */
  name: string;
  /** Vybraná volba; null = zatím nevybráno. */
  value: T | null;
  onChange: (value: T) => void;
  options: OptionTile<T>[];
};

const clamp01 = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

/**
 * Skupina přepínačů ve tvaru dlaždic: ikona, název, štítek, hodnota, pruh poměru a druhý řádek.
 * `fieldset` + `legend` a nativní rádia (šipky). Vybraná dlaždice má výplň měkkou mědí, silnější okraj
 * a fajfku; stav nese rádio, fajfka je jen obrázek. Dvě dlaždice vedle sebe, od 40 rem kontejneru čtyři.
 */
export function OptionTiles<T extends string>({ legend, hint, name, value, onChange, options }: OptionTilesProps<T>) {
  const auto = useId();
  const hintId = hint ? `cx-ot${auto.replace(/:/g, "")}-hint` : undefined;
  return (
    <fieldset className="cx-tiles" aria-describedby={hintId}>
      <legend className="cx-label">
        <span className="cx-tiles__legend">{legend}</span>
      </legend>
      <div className="cx-tiles__grid">
        {options.map((o) => {
          const bottom = o.detail != null || o.sub != null || o.share !== undefined;
          return (
            <label key={o.value} className="cx-tile">
              <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} />
              <span className="cx-tile__face">
                <IconOk className="cx-tile__check" />
                {o.icon ? (
                  <span className="cx-tile__icon" aria-hidden="true">
                    {o.icon}
                  </span>
                ) : null}
                <span className={`cx-tile__label${o.icon ? "" : " cx-tile__label--top"}`}>{o.label}</span>
                {o.badge ? <span className="cx-tile__badges">{o.badge}</span> : null}
                {bottom ? (
                  <span className="cx-tile__bottom">
                    {o.detail != null ? <span className="cx-tile__detail cx-num">{o.detail}</span> : null}
                    {o.sub != null ? <span className="cx-tile__sub">{o.sub}</span> : null}
                    {o.share !== undefined ? (
                      <span className="cx-tile__bar" aria-hidden="true">
                        <i style={{ "--cx-share": `${clamp01(o.share) * 100}%` } as CSSProperties} />
                      </span>
                    ) : null}
                  </span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
      {hint ? (
        <p className="cx-hint" id={hintId}>
          {hint}
        </p>
      ) : null}
    </fieldset>
  );
}
