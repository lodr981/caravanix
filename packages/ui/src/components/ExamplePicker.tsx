import { useId, type ReactNode } from "react";

export type ExampleItem = {
  id: string;
  /** Krátký název, např. „Víkend v létě“. */
  label: string;
  /** Jedna věta, co příklad nastaví. */
  description?: string;
  /** Volitelná ikona (vždy jen vedle textu). */
  icon?: ReactNode;
};

export type ExamplePickerProps = {
  /** Nadpis řady, např. „Typické příklady“. */
  title: ReactNode;
  /** Věta pod nadpisem, např. „Klepnutím nastavíte celé zadání.“ */
  hint?: ReactNode;
  items: ExampleItem[];
  /** Příklad, kterému odpovídá aktuální zadání (zvýrazní se a má aria-pressed). */
  activeId?: string | null;
  onSelect: (id: string) => void;
  /**
   * Kompaktní řada pro mobil (docs/design/STAVBA.md, oddíl 2): čipy jen s názvem, které se zalamují (nikdy se
   * neposouvají do strany); popis vybraného příkladu je jednou pod řadou.
   */
  compact?: boolean;
};

/**
 * Typické příklady: řada velkých tlačítek nad formulářem. Jedno klepnutí nastaví celé zadání kalkulačky.
 * Když žádné příklady nejsou, nevykreslí nic.
 */
export function ExamplePicker({ title, hint, items, activeId, onSelect, compact }: ExamplePickerProps) {
  const id = `cx-ex${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  if (!items.length) return null;
  const active = items.find((it) => it.id === activeId);
  return (
    <section className={`cx-examples${compact ? " cx-examples--compact" : ""}`} aria-labelledby={`${id}-t`}>
      <div className="cx-examples__head">
        <h2 className="cx-examples__title" id={`${id}-t`}>
          {title}
        </h2>
        {hint ? <p className="cx-hint">{hint}</p> : null}
      </div>
      <ul className="cx-examples__list">
        {items.map((it) => {
          const on = it.id === activeId;
          return (
            <li key={it.id}>
              <button
                type="button"
                className={`cx-example${on ? " cx-example--active" : ""}`}
                aria-pressed={on}
                aria-describedby={compact && on && active?.description ? `${id}-d` : undefined}
                onClick={() => onSelect(it.id)}
              >
                {it.icon ? <span className="cx-example__icon">{it.icon}</span> : null}
                <span className="cx-example__text">
                  <span className="cx-example__label">{it.label}</span>
                  {!compact && it.description ? <span className="cx-example__desc">{it.description}</span> : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {compact && active?.description ? (
        <p className="cx-examples__desc" id={`${id}-d`}>
          {active.description}
        </p>
      ) : null}
    </section>
  );
}
