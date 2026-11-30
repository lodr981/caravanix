import { useEffect, useRef, type ReactNode } from "react";

export type UndoNoticeProps = {
  /** Co se stalo, např. „Odebráno: Voda.“ */
  text: ReactNode;
  /** Text tlačítka, např. „Vrátit“. */
  actionLabel: string;
  /** Přístupný název tlačítka s viditelným textem na začátku, např. „Vrátit: Voda“. */
  actionAria?: string;
  onAction: () => void;
  /** Po zobrazení dát fokus tlačítku (po odebrání řádku, ať fokus nespadne na začátek stránky). */
  autoFocus?: boolean;
};

/**
 * Věta o provedené akci s tlačítkem „Vrátit“ na místě odebraného řádku. Nezmizí sama (žádné časové limity),
 * nahradí ji až další akce. Ohlásí se čtečce (`role="status"`).
 */
export function UndoNotice({ text, actionLabel, actionAria, onAction, autoFocus }: UndoNoticeProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);
  return (
    <div className="cx-undo" role="status">
      <p className="cx-undo__text">{text}</p>
      <button ref={ref} type="button" className="cx-btn cx-btn--secondary cx-undo__btn" aria-label={actionAria} onClick={onAction}>
        <span>{actionLabel}</span>
      </button>
    </div>
  );
}
