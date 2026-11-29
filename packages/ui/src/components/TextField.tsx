import { useId, type ReactNode } from "react";

export type TextFieldProps = {
  /** Popisek nad polem. Vždy viditelný (placeholder ho nikdy nenahrazuje). */
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  /** `search` pro hledání (čtečka ho ohlásí jako hledací pole, klávesnice mobilu ukáže „Hledat“). */
  type?: "text" | "search";
  /** Nápověda pod polem. */
  hint?: ReactNode;
  /** Ukázka obsahu uvnitř prázdného pole (jen doplněk popisku). */
  placeholder?: string;
  id?: string;
  name?: string;
  /** Id dalších prvků, které pole popisují (např. počet výsledků hledání). */
  describedBy?: string;
  maxLength?: number;
};

/** Textové nebo hledací pole: popisek nad polem, nápověda pod ním. */
export function TextField({ label, value, onChange, type = "text", hint, placeholder, id, name, describedBy, maxLength }: TextFieldProps) {
  const auto = useId();
  const inputId = id ?? `cx-tf${auto.replace(/:/g, "")}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const described = [hintId, describedBy].filter(Boolean).join(" ") || undefined;
  const search = type === "search";
  return (
    <div className="cx-field cx-textfield">
      <label className="cx-label" htmlFor={inputId}>
        {label}
      </label>
      <div className="cx-input cx-input--text">
        <input
          id={inputId}
          name={name}
          type={type}
          autoComplete="off"
          spellCheck={search ? false : undefined}
          enterKeyHint={search ? "search" : "done"}
          placeholder={placeholder}
          maxLength={maxLength}
          aria-describedby={described}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {hint ? (
        <p className="cx-hint" id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
