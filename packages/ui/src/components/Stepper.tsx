import { useEffect, useId, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { parseDecimal } from "../number.ts";
import { IconMinus, IconPlus } from "../icons.tsx";

export type StepperProps = {
  /** Popisek nad polem. Vždy viditelný. */
  label: ReactNode;
  /** Celé číslo v rozsahu min–max (řízená komponenta). */
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  /** Přístupné názvy tlačítek − a +, např. „Ubrat kus“ a „Přidat kus“. */
  decLabel: string;
  incLabel: string;
  /** Jednotka za číslem, např. „ks“. Čtečka ji přečte s hodnotou. */
  unit?: string;
  id?: string;
  /** Nápověda pod polem. */
  hint?: ReactNode;
  name?: string;
};

/**
 * Počítadlo − číslo +: celé číslo s tlačítky po jedné, pole jde i přepsat (inputmode="numeric"),
 * šipky nahoru a dolů mění o jednu, Home a End skočí na kraj rozsahu. Tlačítko na kraji rozsahu je
 * nedostupné jen přes aria-disabled, aby fokus nespadl na začátek stránky.
 */
export function Stepper({ label, value, onChange, min, max, decLabel, incLabel, unit, id, hint, name }: StepperProps) {
  const auto = useId();
  const inputId = id ?? `cx-st${auto.replace(/:/g, "")}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  // Rozepsaný text v poli (např. prázdné pole při přepisování). Hodnota se předá, jakmile je platná.
  const [draft, setDraft] = useState<string | null>(null);
  useEffect(() => {
    setDraft((d) => (d !== null && parseDecimal(d) === value ? d : null));
  }, [value]);

  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n)));
  const commit = (n: number) => {
    setDraft(null);
    const c = clamp(n);
    if (c !== value) onChange(c);
  };
  const atMin = value <= min;
  const atMax = value >= max;
  const parsed = draft === null ? value : parseDecimal(draft);
  const invalid = draft !== null && (parsed === null || !Number.isInteger(parsed) || parsed < min || parsed > max);

  const onInput = (raw: string) => {
    setDraft(raw);
    const n = parseDecimal(raw);
    if (n !== null && Number.isInteger(n) && n >= min && n <= max && n !== value) onChange(n);
  };
  const onBlur = () => {
    if (draft === null) return;
    const n = parseDecimal(draft);
    if (n === null) setDraft(null);
    else commit(n);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const keys: Record<string, number> = { ArrowUp: value + 1, ArrowDown: value - 1, Home: min, End: max };
    const to = keys[e.key];
    if (to === undefined) return;
    e.preventDefault();
    commit(to);
  };

  const digits = Math.max(String(min).length, String(max).length);
  return (
    <div className="cx-field cx-stepper">
      <label className="cx-label" htmlFor={inputId}>
        {label}
      </label>
      <div className="cx-stepper__row">
        <button
          type="button"
          className="cx-btn cx-btn--secondary cx-stepper__btn"
          aria-label={decLabel}
          aria-controls={inputId}
          aria-disabled={atMin || undefined}
          onClick={() => {
            if (!atMin) commit(value - 1);
          }}
        >
          <IconMinus className="cx-icon" />
        </button>
        <div className="cx-input" style={{ "--cx-input-ch": `calc(${digits + 0.5}ch + 1rem)` } as CSSProperties}>
          <input
            id={inputId}
            name={name}
            type="text"
            inputMode="numeric"
            role="spinbutton"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="done"
            aria-valuenow={value}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuetext={unit ? `${value} ${unit}` : undefined}
            aria-invalid={invalid || undefined}
            aria-describedby={hintId}
            value={draft ?? String(value)}
            onChange={(e) => onInput(e.target.value)}
            onBlur={onBlur}
            onKeyDown={onKeyDown}
          />
          {unit ? (
            <span className="cx-input__unit" aria-hidden="true">
              {unit}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          className="cx-btn cx-btn--secondary cx-stepper__btn"
          aria-label={incLabel}
          aria-controls={inputId}
          aria-disabled={atMax || undefined}
          onClick={() => {
            if (!atMax) commit(value + 1);
          }}
        >
          <IconPlus className="cx-icon" />
        </button>
      </div>
      {hint ? (
        <p className="cx-hint" id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
