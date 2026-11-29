import { useId, type ReactNode } from "react";
import { IconPlus } from "../icons.tsx";
import { TextField } from "./TextField.tsx";

export type PickerTile = {
  id: string;
  /** Krátký název, např. „Kávovar na kapsle“. */
  label: ReactNode;
  /** Řádek pod názvem, např. „1 260 W · přes měnič“. */
  detail?: ReactNode;
  /** Ikona nad názvem (dekorativní, ve velikosti asi 32 px). */
  icon?: ReactNode;
  /** Kolikrát už je přidaná, např. „Přidáno 2×“. Dlaždice se pak orámuje a čtečka text přečte jako popis. */
  countText?: string;
  /** Celý přístupný název tlačítka, např. „Přidat: Kávovar na kapsle, 1 260 W, 230 V přes měnič“. Má obsahovat viditelný název. */
  ariaLabel: string;
  onAdd: () => void;
  /** Nedostupné (např. nad limitem položek). Fokus na dlaždici zůstane, klepnutí nic neudělá. */
  disabled?: boolean;
  /** Dlaždice „Vlastní spotřebič“: přerušovaný okraj. */
  custom?: boolean;
};

export type PickerFilter = { value: string; label: string };

export type TilePickerProps = {
  /** Popisek hledacího pole, např. „Hledat spotřebič“. */
  searchLabel: string;
  search: string;
  onSearch: (search: string) => void;
  /** Popisek filtru skupin, např. „Skupina“. */
  filterLegend: string;
  /** Čipy filtru (nativní rádia, zalamují se, nikdy se neposouvají do strany). */
  filters: PickerFilter[];
  filter: string;
  onFilter: (value: string) => void;
  /** Počet výsledků větou, např. „Nalezeno: 3“. Ohlásí se čtečce (aria-live). */
  resultsText: string;
  tiles: PickerTile[];
  /** Věta do aria-live po přidání, např. „Přidáno: Kávovar. Teď 280 Wh za den.“ (není vidět). */
  announce?: string;
  /** Id panelu (pro aria-controls tlačítka, které panel otevírá). */
  id?: string;
  /** Ukázka v prázdném hledacím poli. */
  searchPlaceholder?: string;
};

const safeId = (s: string) => s.replace(/[^\w-]/g, "_");

/**
 * Vložený panel pro přidávání: hledání, filtr skupin jako čipy a mřížka dlaždic „přidat“.
 * Dlaždice je jedno tlačítko; po přidání na něm fokus zůstává a výsledek se ohlásí větou `announce`.
 * Mřížka podle šířky panelu: 2 sloupce, od 30 rem 3, od 42 rem 4, ve velmi úzkém panelu 1.
 */
export function TilePicker({
  searchLabel,
  search,
  onSearch,
  filterLegend,
  filters,
  filter,
  onFilter,
  resultsText,
  tiles,
  announce,
  id,
  searchPlaceholder,
}: TilePickerProps) {
  const uid = `cx-tp${useId().replace(/:/g, "")}`;
  return (
    <div className="cx-picker" id={id}>
      <div className="cx-picker__search">
        <TextField label={searchLabel} type="search" value={search} onChange={onSearch} describedBy={`${uid}-n`} placeholder={searchPlaceholder} />
        <p className="cx-hint cx-picker__results" id={`${uid}-n`} aria-live="polite">
          {resultsText}
        </p>
      </div>
      {filters.length ? (
        <fieldset className="cx-chips">
          <legend className="cx-label">{filterLegend}</legend>
          <div className="cx-chips__list">
            {filters.map((f) => (
              <label key={f.value} className="cx-chip">
                <input type="radio" name={`${uid}-f`} value={f.value} checked={f.value === filter} onChange={() => onFilter(f.value)} />
                <span className="cx-chip__face">{f.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
      {tiles.length ? (
        <ul className="cx-picker__grid" role="list">
          {tiles.map((t) => {
            const countId = t.countText ? `${uid}-${safeId(t.id)}-c` : undefined;
            const cls = ["cx-pick", t.countText ? "cx-pick--added" : "", t.custom ? "cx-pick--custom" : ""].filter(Boolean).join(" ");
            return (
              <li key={t.id}>
                <button
                  type="button"
                  className={cls}
                  aria-label={t.ariaLabel}
                  aria-describedby={countId}
                  aria-disabled={t.disabled || undefined}
                  onClick={() => {
                    if (!t.disabled) t.onAdd();
                  }}
                >
                  <IconPlus className="cx-pick__plus" />
                  {t.icon ? (
                    <span className="cx-pick__icon" aria-hidden="true">
                      {t.icon}
                    </span>
                  ) : null}
                  <span className={`cx-pick__label${t.icon ? "" : " cx-pick__label--top"}`}>{t.label}</span>
                  {t.countText ? (
                    <span className="cx-pick__count" id={countId}>
                      {t.countText}
                    </span>
                  ) : null}
                  {t.detail != null ? <span className="cx-pick__detail">{t.detail}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
      <p className="cx-visually-hidden" role="status">
        {announce ?? ""}
      </p>
    </div>
  );
}
